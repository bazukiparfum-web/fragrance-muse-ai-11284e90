import { Loader2 } from "lucide-react";
import type { MagicStatus } from "@/hooks/useMagicCheckout";

interface Props {
  status: MagicStatus;
  paymentId?: string;
  orderStatusUrl: string | null;
  onRetry: () => void;
}

/**
 * Shown once a payment has been taken. It never offers Shopify checkout:
 * the only action is confirming the order that was already paid for.
 */
export default function MagicPaymentPending({ status, paymentId, orderStatusUrl, onRetry }: Props) {
  if (status !== "confirming" && status !== "pending" && status !== "done") return null;
  const done = status === "done";
  const working = status === "confirming";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-6"
      style={{ backgroundColor: "rgba(0,0,0,0.92)" }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="magic-payment-title"
      aria-live="polite"
    >
      <div
        className="w-full max-w-[420px] rounded-2xl px-6 py-8 text-center"
        style={{ backgroundColor: "#0D0D0D", border: "1px solid rgba(201,168,76,0.3)" }}
      >
        <h2 id="magic-payment-title" className="font-cormorant text-[26px] leading-tight text-cream">
          {done ? "Order confirmed" : "Payment received, we are confirming your order"}
        </h2>

        {paymentId && (
          <p className="mt-4 text-[12px] text-cream-muted">
            Payment ID
            <span className="mt-1 block break-all font-mono text-[13px] text-cream">{paymentId}</span>
          </p>
        )}

        {working && (
          <p className="mt-6 flex items-center justify-center gap-2 text-[13px] text-cream-muted">
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> Confirming…
          </p>
        )}

        {status === "pending" && (
          <>
            <p className="mt-5 text-[13px] leading-relaxed text-cream-muted">
              Your payment went through. Please do not pay again. Press retry to finish confirming your order, and
              keep this payment ID if you need to contact us.
            </p>
            <button
              onClick={onRetry}
              className="mt-6 h-[48px] w-full rounded-full text-[12px] font-medium uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#C9A84C", color: "#000000" }}
            >
              Retry
            </button>
          </>
        )}

        {done && (
          <>
            <p className="mt-5 text-[13px] leading-relaxed text-cream-muted">
              Thank you. Your order has been placed.
            </p>
            {orderStatusUrl && (
              <a
                href={orderStatusUrl}
                className="mt-6 flex h-[48px] w-full items-center justify-center rounded-full text-[12px] font-medium uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#C9A84C", color: "#000000" }}
              >
                View your order
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
