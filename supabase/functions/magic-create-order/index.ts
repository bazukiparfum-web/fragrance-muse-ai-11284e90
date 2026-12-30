// Turns the customer's Shopify cart into a Razorpay Magic Checkout order.
// The cart is always read from Shopify here: items and prices from the browser are never used.
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.23.8";
import {
  buildMagicCart,
  handleCors,
  isMagicAllowed,
  isPausedProduct,
  razorpayRequest,
  type StorefrontCart,
} from "../_shared/magicCheckout.ts";
import { PRE_UPI_MODE } from "../_shared/storeMode.ts";

const SHOPIFY_API_VERSION = "2026-10";

const short = z.string().trim().min(1).max(300);
const BodySchema = z.object({
  cartId: z.string().max(300).regex(/^gid:\/\/shopify\/Cart\/[^\s/]+$/),
  magicTest: z.boolean().optional(),
  utm: z.object({
    utm_source: short.optional(),
    utm_medium: short.optional(),
    utm_campaign: short.optional(),
    utm_content: short.optional(),
    utm_term: short.optional(),
  }).strict().optional(),
  analytics: z.record(z.string().max(60), z.string().max(300))
    .refine((value) => Object.keys(value).length <= 20, "Too many analytics values")
    .optional(),
}).strict();

const CART_QUERY = `
  query cart($id: ID!) {
    cart(id: $id) {
      id
      note
      attributes { key value }
      lines(first: 100) {
        edges { node {
          quantity
          attributes { key value }
          merchandise { ... on ProductVariant { id product { id productType tags } } }
        } }
      }
    }
  }
`;

async function fetchCart(cartId: string): Promise<StorefrontCart | null> {
  const domain = Deno.env.get("SHOPIFY_STORE_DOMAIN");
  const token = Deno.env.get("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  if (!domain || !token) throw new Error("shopify_not_configured");
  const response = await fetch(`https://${domain}/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query: CART_QUERY, variables: { id: cartId } }),
  });
  if (!response.ok) throw new Error(`shopify_cart_${response.status}`);
  const payload = await response.json();
  if (payload?.errors?.length) throw new Error("shopify_cart_query_error");
  const cart = payload?.data?.cart;
  if (!cart) return null;
  return {
    id: cart.id,
    note: cart.note,
    attributes: cart.attributes ?? [],
    // deno-lint-ignore no-explicit-any
    lines: (cart.lines?.edges ?? []).map(({ node }: any) => ({
      quantity: node.quantity,
      attributes: node.attributes ?? [],
      variantId: node.merchandise?.id,
      productId: node.merchandise?.product?.id,
      productType: node.merchandise?.product?.productType,
      tags: node.merchandise?.product?.tags ?? [],
    })),
  };
}

Deno.serve(async (req) => {
  const { response, cors } = handleCors(req);
  if (response) return response;
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  try {
    if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "invalid_input", fields: parsed.error.flatten().fieldErrors }, 400);
    const { cartId, magicTest, utm, analytics } = parsed.data;

    if (!isMagicAllowed(Deno.env.get("MAGIC_CHECKOUT_ENABLED"), magicTest)) return json({ error: "magic_disabled" }, 403);

    const cart = await fetchCart(cartId);
    if (!cart) return json({ error: "cart_not_found" }, 404);
    if (cart.lines.length === 0) return json({ error: "cart_empty" }, 400);
    if (cart.lines.some((line) => !line.variantId || !line.productId)) return json({ error: "cart_unsupported" }, 400);
    if (PRE_UPI_MODE && cart.lines.some(isPausedProduct)) return json({ error: "checkout_paused" }, 409);

    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    if (!keyId || !Deno.env.get("RAZORPAY_KEY_SECRET")) return json({ error: "razorpay_not_configured" }, 503);

    const checkout = await razorpayRequest("magic/checkout/shopify", { keyId, body: { cart: buildMagicCart(cart) } });
    const shopifyCheckoutId = checkout.data?.shopify_checkout_id;
    if (!checkout.ok || !shopifyCheckoutId) {
      console.error("magic-create-order: checkout step failed", checkout.status, checkout.errorCode);
      return json({ error: "razorpay_checkout_failed" }, 502);
    }

    const order = await razorpayRequest("magic/order/shopify", {
      keyId,
      body: {
        shopify_checkout_id: shopifyCheckoutId,
        ...(utm && Object.keys(utm).length ? { utm_parameters: utm } : {}),
        ...(analytics && Object.keys(analytics).length ? { analytics } : {}),
      },
    });
    const orderId = order.data?.order_id;
    if (!order.ok || typeof orderId !== "string") {
      console.error("magic-create-order: order step failed", order.status, order.errorCode);
      return json({ error: "razorpay_order_failed" }, 502);
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await supabase.from("magic_orders").upsert(
      { razorpay_order_id: orderId, shopify_checkout_id: String(shopifyCheckoutId), cart_id: cartId, status: "created" },
      { onConflict: "razorpay_order_id", ignoreDuplicates: true },
    );
    if (error) {
      console.error("magic-create-order: save failed", error.code);
      return json({ error: "save_failed" }, 500);
    }

    return json({ order_id: orderId, key_id: keyId });
  } catch (e) {
    console.error("magic-create-order: unexpected", e instanceof Error ? e.message : "unknown");
    return json({ error: "unexpected_error" }, 500);
  }
});
