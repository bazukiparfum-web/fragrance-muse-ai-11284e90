import { canTrack, onConsentChange } from "@/lib/consent";

/** Pixel saved for this project in the Meta account setup. */
export const META_PIXEL_ID = "1121394487623716";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: (...args: unknown[]) => void;
  loaded: boolean;
  version: string;
};
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

export interface TrackedLine {
  variantId: string;
  title: string;
  amount: string | number;
  currencyCode: string;
  quantity: number;
}

/** Shopify's catalogue lists each variant under its numeric ID. */
export function shopifyNumericId(gid: string): string {
  return gid.split("?")[0].split("/").pop() ?? gid;
}

export function buildCommerceParams(lines: TrackedLine[]) {
  const priced = lines.filter((line) => Number.isFinite(Number(line.amount)) && line.quantity > 0);
  if (priced.length === 0) return null;
  const value = priced.reduce((sum, line) => sum + Number(line.amount) * line.quantity, 0);
  return {
    content_type: "product",
    content_ids: priced.map((line) => shopifyNumericId(line.variantId)),
    contents: priced.map((line) => ({ id: shopifyNumericId(line.variantId), quantity: line.quantity, item_price: Number(line.amount) })),
    content_name: priced.map((line) => line.title).join(", "),
    num_items: priced.reduce((sum, line) => sum + line.quantity, 0),
    value: Math.round(value * 100) / 100,
    currency: priced[0].currencyCode || "INR",
  };
}

let allowed = false;
let listening = false;
let ready: Promise<void> | undefined;

function install() {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
    else fbq.queue.push(args);
  } as Fbq;
  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("init", META_PIXEL_ID, {}, { agent: "lovable" });
}

async function sync() {
  const permitted = await canTrack("advertising");
  if (permitted) {
    if (window.fbq) window.fbq("consent", "grant");
    else install();
  } else if (window.fbq) {
    window.fbq("consent", "revoke");
  }
  allowed = permitted;
}

function start(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (!listening) {
    listening = true;
    onConsentChange(() => { ready = sync(); });
  }
  return (ready ??= sync());
}

function track(event: string, params?: Record<string, unknown>) {
  void start().then(() => {
    // Re-read after the wait: a refusal made meanwhile must win.
    if (!allowed || !window.fbq) return;
    const eventID = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (params) window.fbq("track", event, params, { eventID });
    else window.fbq("track", event, {}, { eventID });
  }).catch(() => undefined);
}

export const trackPageView = () => track("PageView");

export function trackViewContent(line: TrackedLine) {
  const params = buildCommerceParams([line]);
  if (params) track("ViewContent", params);
}
export function trackAddToCart(line: TrackedLine) {
  const params = buildCommerceParams([line]);
  if (params) track("AddToCart", params);
}
export function trackInitiateCheckout(lines: TrackedLine[]) {
  const params = buildCommerceParams(lines);
  if (params) track("InitiateCheckout", params);
}
/** A "Notify me" sign-up; carries the cart's products when there are any. */
export function trackLead(lines: TrackedLine[]) {
  track("Lead", buildCommerceParams(lines) ?? undefined);
}
