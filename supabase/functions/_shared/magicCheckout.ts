// Razorpay Magic Checkout: rules shared by the magic-* functions.
// No Deno or npm imports here, so the website's test suite can exercise it.

export const RAZORPAY_API = "https://api.razorpay.com/v1";

// ---------- CORS: production, published and preview addresses only ----------

const ALLOWED_ORIGINS = new Set([
  "https://bazuki-ai.lovable.app",
  "https://bazukifragrance.com",
  "https://www.bazukifragrance.com",
  "https://bazuki360aroma.com",
  "https://www.bazuki360aroma.com",
  "https://bazukiperfumes.com",
  "https://www.bazukiperfumes.com",
]);
const PREVIEW_ORIGIN =
  /^https:\/\/([a-z0-9-]+--)?594f5be5-d338-466d-a59a-bd7af563f183\.(lovable\.app|lovableproject\.com)$/;

export function isAllowedOrigin(origin: string | null | undefined): boolean {
  return !!origin && (ALLOWED_ORIGINS.has(origin) || PREVIEW_ORIGIN.test(origin));
}

export function corsHeadersFor(origin: string | null | undefined): Record<string, string> {
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  };
  if (isAllowedOrigin(origin)) headers["Access-Control-Allow-Origin"] = origin as string;
  return headers;
}

/**
 * Answers preflight and refuses browsers on other sites.
 * Returns a Response to send straight back, or the headers to add to the real answer.
 */
export function handleCors(req: Request): { response?: Response; cors: Record<string, string> } {
  const origin = req.headers.get("origin");
  const cors = corsHeadersFor(origin);
  if (origin && !isAllowedOrigin(origin)) {
    return { cors, response: new Response(JSON.stringify({ error: "origin_not_allowed" }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } }) };
  }
  if (req.method === "OPTIONS") return { cors, response: new Response("ok", { headers: cors }) };
  return { cors };
}

// ---------- Switch ----------

/** MAGIC_CHECKOUT_ENABLED is on only for the exact value "true". */
export function isMagicEnabled(setting: string | null | undefined): boolean {
  return (setting ?? "").trim().toLowerCase() === "true";
}

/** Magic Checkout runs when the switch is on, or for a visitor who opened the site with ?magic_test=1. */
export function isMagicAllowed(setting: string | null | undefined, testFlag: boolean | null | undefined): boolean {
  return isMagicEnabled(setting) || testFlag === true;
}

// ---------- Shopify cart -> Razorpay cart ----------

export interface StorefrontCart {
  id: string;
  note?: string | null;
  attributes?: Array<{ key: string; value?: string | null }>;
  lines: Array<{
    quantity: number;
    attributes?: Array<{ key: string; value?: string | null }>;
    variantId: string;
    productId: string;
    productType?: string | null;
    tags?: string[];
  }>;
}

/** The part after gid://shopify/Cart/, keeping ?key=... */
export function cartToken(cartGid: string): string {
  const prefix = "gid://shopify/Cart/";
  if (!cartGid.startsWith(prefix) || cartGid.length === prefix.length) throw new Error("invalid_cart_id");
  return cartGid.slice(prefix.length);
}

/** gid://shopify/ProductVariant/123 -> 123 */
export function numericId(gid: string): number {
  const last = gid.split("?")[0].split("/").pop() ?? "";
  const n = Number(last);
  if (!/^\d+$/.test(last) || !Number.isSafeInteger(n)) throw new Error("invalid_shopify_id");
  return n;
}

function toObject(pairs?: Array<{ key: string; value?: string | null }>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const pair of pairs ?? []) out[pair.key] = pair.value ?? "";
  return out;
}

export function buildMagicCart(cart: StorefrontCart) {
  const items = cart.lines.map((line) => {
    const variantId = numericId(line.variantId);
    return {
      id: variantId,
      quantity: line.quantity,
      product_id: numericId(line.productId),
      variant_id: variantId,
      properties: toObject(line.attributes),
    };
  });
  return {
    token: cartToken(cart.id),
    note: cart.note ?? null,
    attributes: toObject(cart.attributes),
    item_count: items.reduce((sum, item) => sum + item.quantity, 0),
    items,
  };
}

/** Car and room fresheners: the products whose checkout is paused (same rule as the cart). */
export function isPausedProduct(product: { productType?: string | null; tags?: string[] }): boolean {
  const tags = (product.tags ?? []).map((tag) => tag.toLowerCase());
  return tags.includes("car-freshener") || tags.includes("room-freshener") ||
    product.productType?.toLowerCase() === "room freshener";
}

// ---------- Signature ----------

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signPayment(orderId: string, paymentId: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(`${orderId}|${paymentId}`)));
}

/** HMAC-SHA256 of order_id|payment_id, compared without leaking where it differs. */
export async function verifyPaymentSignature(orderId: string, paymentId: string, signature: string, secret: string): Promise<boolean> {
  if (!secret || !signature) return false;
  const expected = await signPayment(orderId, paymentId, secret);
  const given = signature.toLowerCase();
  if (expected.length !== given.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

// ---------- Payment status ----------

export interface RazorpayPayment {
  id?: string;
  order_id?: string;
  status?: string;
  method?: string;
}

/**
 * TODO(COD): Razorpay has not yet confirmed which status a Magic Checkout
 * cash-on-delivery payment carries when it is safe to create the order.
 * Until they do, COD is never accepted here. This is the only place to change.
 */
export function isCodPaymentAccepted(_payment: RazorpayPayment): boolean {
  return false;
}

export type PaymentVerdict = "ok" | "wrong_order" | "cod_not_supported" | "not_captured";

export function judgePayment(payment: RazorpayPayment, orderId: string): PaymentVerdict {
  if (payment.order_id !== orderId) return "wrong_order";
  if (payment.method === "cod") return isCodPaymentAccepted(payment) ? "ok" : "cod_not_supported";
  return payment.status === "captured" ? "ok" : "not_captured";
}

// ---------- Razorpay calls ----------

export interface RazorpayResult {
  ok: boolean;
  status: number;
  // deno-lint-ignore no-explicit-any
  data: any;
  /** Razorpay's error code only: safe to log, never the description or the body. */
  errorCode: string | null;
}

export async function razorpayRequest(
  path: string,
  options: { keyId: string; keySecret?: string; method?: "GET" | "POST"; body?: unknown },
): Promise<RazorpayResult> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  let url = `${RAZORPAY_API}/${path}`;
  if (options.keySecret) headers.Authorization = `Basic ${btoa(`${options.keyId}:${options.keySecret}`)}`;
  else url += `?key_id=${encodeURIComponent(options.keyId)}`;
  const response = await fetch(url, {
    method: options.method ?? "POST",
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
  const data = await response.json().catch(() => null);
  const code = data?.error?.code;
  return { ok: response.ok, status: response.status, data, errorCode: typeof code === "string" ? code : null };
}
