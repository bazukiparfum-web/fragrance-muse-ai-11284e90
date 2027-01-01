import { useCallback, useEffect, useRef, useState } from "react";
import { useCartStore } from "@/stores/cartStore";
import { trackInitiateCheckout, trackPurchase, type TrackedLine } from "@/lib/metaPixel";
import { nextStepAfterFailure, shouldUseMagic, type MagicConfig } from "@/lib/magicCheckoutRules";
import {
  clearCheckoutLines,
  clearPendingPayment,
  completeMagicOrder,
  createMagicOrder,
  fetchMagicConfig,
  isMagicTest,
  loadMagicScript,
  readCheckoutLines,
  readPendingPayment,
  rememberLandingParams,
  saveCheckoutLines,
  savePendingPayment,
  type MagicPayment,
} from "@/lib/magicCheckout";

/** idle → creating → open → confirming → done, or pending when a paid order could not be confirmed yet. */
export type MagicStatus = "idle" | "creating" | "open" | "confirming" | "pending" | "done";

interface StartOptions {
  cartId: string | null;
  checkoutUrl: string | null;
  lines: TrackedLine[];
  couponCode?: string | null;
  /** Called right before the Razorpay window opens. */
  onOpen?: () => void;
  /** Called when the customer closes the Razorpay window without paying. */
  onDismiss?: () => void;
}

/** Longest the move to the order page waits for the purchase report to leave the browser. */
const PURCHASE_REPORT_WAIT_MS = 1500;

function inFrame() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function useMagicCheckout() {
  const [config, setConfig] = useState<MagicConfig | null>(null);
  const [payment, setPayment] = useState<MagicPayment | null>(() => readPendingPayment());
  const [status, setStatus] = useState<MagicStatus>(() => (readPendingPayment() ? "pending" : "idle"));
  const [orderStatusUrl, setOrderStatusUrl] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const paid = useRef(!!readPendingPayment());
  const busy = useRef(false);
  const confirming = useRef(false);

  useEffect(() => {
    rememberLandingParams();
    let active = true;
    fetchMagicConfig()
      .then((value) => active && setConfig(value))
      .catch(() => undefined); // Unknown switch: the cart keeps using Shopify checkout.
    return () => {
      active = false;
    };
  }, []);

  /** The only step allowed once money has been taken. */
  const confirm = useCallback(async (details: MagicPayment) => {
    if (confirming.current) return;
    confirming.current = true;
    setStatus("confirming");
    try {
      const result = await completeMagicOrder(details);
      clearPendingPayment();
      const lines = readCheckoutLines();
      clearCheckoutLines();
      useCartStore.getState().clearCart();
      setOrderStatusUrl(result.orderStatusUrl);
      setStatus("done");
      // The order is confirmed: report it once, and never let reporting hold the customer back.
      await Promise.race([
        trackPurchase(details.razorpay_payment_id, lines, result.paid),
        new Promise<void>((resolve) => setTimeout(resolve, PURCHASE_REPORT_WAIT_MS)),
      ]);
      if (result.orderStatusUrl) window.location.assign(result.orderStatusUrl);
    } catch {
      setStatus("pending");
    } finally {
      confirming.current = false;
    }
  }, []);

  // A paid order left unconfirmed by a refresh: try again straight away.
  useEffect(() => {
    const waiting = readPendingPayment();
    if (waiting) void confirm(waiting);
  }, [confirm]);

  const fallBackToShopify = useCallback((checkoutUrl: string | null) => {
    busy.current = false;
    setStatus("idle");
    if (nextStepAfterFailure(paid.current) !== "shopify") return;
    if (!checkoutUrl) {
      setError("Checkout is unavailable right now. Please try again.");
      return;
    }
    // The editor preview blocks redirects, so the customer gets a link to press instead.
    if (inFrame()) setManualUrl(checkoutUrl);
    else window.location.assign(checkoutUrl);
  }, []);

  const start = useCallback(
    async ({ cartId, checkoutUrl, lines, couponCode, onOpen, onDismiss }: StartOptions) => {
      if (busy.current || paid.current) return;
      busy.current = true;
      setManualUrl(null);
      setError(null);
      setStatus("creating");
      trackInitiateCheckout(lines);
      saveCheckoutLines(lines);
      try {
        if (!cartId) throw new Error("No cart");
        const [order] = await Promise.all([createMagicOrder(cartId), loadMagicScript()]);
        if (!window.Razorpay) throw new Error("Magic Checkout did not load");
        const checkout = new window.Razorpay({
          key: order.keyId,
          name: "Bazuki Perfumes",
          order_id: order.orderId,
          show_coupons: true,
          ...(couponCode ? { prefill: { coupon_code: couponCode } } : {}),
          theme: { color: "#C9A84C" },
          handler: (response: MagicPayment) => {
            paid.current = true;
            const details: MagicPayment = {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            };
            savePendingPayment(details);
            setPayment(details);
            void confirm(details);
          },
          modal: {
            ondismiss: () => {
              if (paid.current) return;
              busy.current = false;
              setStatus("idle");
              onDismiss?.();
            },
          },
        });
        onOpen?.();
        checkout.open();
        setStatus("open");
      } catch (e) {
        console.error("Magic Checkout could not start", e instanceof Error ? e.message : "unknown");
        fallBackToShopify(checkoutUrl);
      }
    },
    [confirm, fallBackToShopify],
  );

  return {
    /** True when the Checkout button should open Magic Checkout instead of Shopify checkout. */
    ready: shouldUseMagic(config, isMagicTest()),
    start,
    retryConfirm: () => payment && void confirm(payment),
    status,
    isBusy: status === "creating" || status === "open",
    payment,
    orderStatusUrl,
    manualUrl,
    error,
    clearManualUrl: () => setManualUrl(null),
  };
}
