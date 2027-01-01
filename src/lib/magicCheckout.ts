// Browser side of Razorpay Magic Checkout: switch, script loader and backend calls.
import { supabase } from "@/integrations/supabase/client";
import type { PaidTotal, TrackedLine } from "@/lib/metaPixel";
import { hasMagicTestFlag, readUtm, shouldUseMagic, type MagicConfig } from "@/lib/magicCheckoutRules";

const SCRIPT_URL = "https://checkout.razorpay.com/v1/magic-checkout.js";
const TEST_KEY = "bz_magic_test";
const UTM_KEY = "bz_magic_utm";
const PENDING_KEY = "bz_magic_pending_payment";
const LINES_KEY = "bz_magic_checkout_lines";

export interface MagicPayment {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function session(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Remembers ?magic_test=1 and any UTM values of the landing URL for this browser session. */
export function rememberLandingParams() {
  const store = session();
  if (!store) return;
  if (hasMagicTestFlag(window.location.search)) store.setItem(TEST_KEY, "1");
  const utm = readUtm(window.location.search);
  if (Object.keys(utm).length) store.setItem(UTM_KEY, JSON.stringify(utm));
}

export function isMagicTest(): boolean {
  return hasMagicTestFlag(window.location.search) || session()?.getItem(TEST_KEY) === "1";
}

function storedUtm(): Record<string, string> {
  const now = readUtm(window.location.search);
  if (Object.keys(now).length) return now;
  try {
    return JSON.parse(session()?.getItem(UTM_KEY) ?? "{}");
  } catch {
    return {};
  }
}

let configPromise: Promise<MagicConfig> | null = null;
export function fetchMagicConfig(): Promise<MagicConfig> {
  if (!configPromise) {
    configPromise = supabase.functions.invoke("magic-config", { body: {} }).then(({ data, error }) => {
      if (error || !data) throw error ?? new Error("No answer");
      return { enabled: data.enabled === true, keyId: typeof data.keyId === "string" ? data.keyId : null };
    });
    // A failed lookup is not remembered, so the next cart open asks again.
    configPromise.catch(() => { configPromise = null; });
  }
  return configPromise;
}

/** True when checkout should run through Magic Checkout; false whenever that cannot be confirmed. */
export function isMagicCheckoutActive(): Promise<boolean> {
  return fetchMagicConfig().then((config) => shouldUseMagic(config, isMagicTest())).catch(() => false);
}

let scriptPromise: Promise<void> | null = null;
/** Loads Razorpay's Magic Checkout script once, the first time it is needed. */
export function loadMagicScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = () => (window.Razorpay ? resolve() : reject(new Error("Magic Checkout did not load")));
      script.onerror = () => {
        script.remove();
        reject(new Error("Magic Checkout did not load"));
      };
      document.head.appendChild(script);
    });
    scriptPromise.catch(() => { scriptPromise = null; });
  }
  return scriptPromise;
}

export async function createMagicOrder(cartId: string): Promise<{ orderId: string; keyId: string }> {
  const utm = storedUtm();
  const { data, error } = await supabase.functions.invoke("magic-create-order", {
    body: { cartId, magicTest: isMagicTest(), ...(Object.keys(utm).length ? { utm } : {}) },
  });
  if (error || typeof data?.order_id !== "string" || typeof data?.key_id !== "string") {
    throw new Error("Could not start Magic Checkout");
  }
  return { orderId: data.order_id, keyId: data.key_id };
}

export async function completeMagicOrder(payment: MagicPayment): Promise<{ orderStatusUrl: string | null; paid: PaidTotal | null }> {
  const { data, error } = await supabase.functions.invoke("magic-complete-order", { body: payment });
  if (error || data?.status !== "completed") throw new Error("Order not confirmed yet");
  const url = data.order_status_url;
  // Filled only once the backend reports the collected amount; until then the cart value is used.
  const paid = typeof data.paid_amount === "number" && typeof data.paid_currency === "string"
    ? { value: data.paid_amount, currency: data.paid_currency }
    : null;
  return { orderStatusUrl: typeof url === "string" && url.startsWith("https://") ? url : null, paid };
}

/** The items sent to checkout, kept for this browser session so a confirmed payment can be reported with them. */
export function saveCheckoutLines(lines: TrackedLine[]) {
  session()?.setItem(LINES_KEY, JSON.stringify(lines));
}
export function readCheckoutLines(): TrackedLine[] {
  try {
    const parsed = JSON.parse(session()?.getItem(LINES_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
export function clearCheckoutLines() {
  session()?.removeItem(LINES_KEY);
}

export function readPendingPayment(): MagicPayment | null {
  try {
    const parsed = JSON.parse(session()?.getItem(PENDING_KEY) ?? "null");
    return parsed?.razorpay_payment_id && parsed?.razorpay_order_id && parsed?.razorpay_signature ? parsed : null;
  } catch {
    return null;
  }
}
export function savePendingPayment(payment: MagicPayment) {
  session()?.setItem(PENDING_KEY, JSON.stringify(payment));
}
export function clearPendingPayment() {
  session()?.removeItem(PENDING_KEY);
}
