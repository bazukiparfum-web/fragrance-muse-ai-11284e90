// Confirms a Razorpay Magic Checkout payment and asks Razorpay to create the Shopify order.
// Safe to call again: a finished order returns its saved result.
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.23.8";
import { handleCors, judgePayment, razorpayRequest, verifyPaymentSignature } from "../_shared/magicCheckout.ts";

const BodySchema = z.object({
  razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]{6,40}$/),
  razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]{6,40}$/),
  razorpay_signature: z.string().regex(/^[a-fA-F0-9]{64}$/),
}).strict();

/** A "completing" claim older than this is treated as abandoned and may be retried. */
const STALE_CLAIM_MS = 60_000;

interface PaidFields { paid_amount: number; paid_currency: string }

/** Razorpay reports the collected amount in the currency's smallest unit (paise for INR). */
function paidFields(amount: unknown, currency: unknown): PaidFields | null {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return null;
  if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) return null;
  return { paid_amount: Math.round(amount * 100) / 100, paid_currency: currency };
}

function paidFromPayment(payment: { amount?: unknown; currency?: unknown }): PaidFields | null {
  if (typeof payment.amount !== "number" || !Number.isSafeInteger(payment.amount) || payment.amount <= 0) return null;
  return paidFields(payment.amount / 100, payment.currency);
}

function paidFromSavedResult(result: unknown): PaidFields | null {
  if (!result || typeof result !== "object") return null;
  const saved = result as { paid_amount?: unknown; paid_currency?: unknown };
  return paidFields(saved.paid_amount, saved.paid_currency);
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
    const paymentId = parsed.data.razorpay_payment_id;

    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!keyId || !keySecret) return json({ error: "razorpay_not_configured" }, 503);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const columns = "razorpay_order_id, status, razorpay_payment_id, shopify_order_id, order_status_url, result";
    const { data: row, error: readError } = await supabase.from("magic_orders").select(columns)
      .eq("razorpay_order_id", parsed.data.razorpay_order_id).maybeSingle();
    if (readError) {
      console.error("magic-complete-order: read failed", readError.code);
      return json({ error: "read_failed" }, 500);
    }
    if (!row) return json({ error: "order_not_found" }, 404);
    // From here on, only the order ID stored in our database is used.
    const orderId: string = row.razorpay_order_id;

    if (!(await verifyPaymentSignature(orderId, paymentId, parsed.data.razorpay_signature, keySecret))) {
      return json({ error: "invalid_signature" }, 400);
    }

    const saved = (r: { shopify_order_id: string | null; order_status_url: string | null; result?: unknown }) =>
      json({ status: "completed", order_status_url: r.order_status_url, shopify_order_id: r.shopify_order_id, ...(paidFromSavedResult(r.result) ?? {}) });
    if (row.status === "completed") return saved(row);

    const payment = await razorpayRequest(`payments/${paymentId}`, { keyId, keySecret, method: "GET" });
    if (!payment.ok) {
      console.error("magic-complete-order: payment lookup failed", payment.status, payment.errorCode);
      return json({ error: "payment_lookup_failed" }, 502);
    }
    const verdict = judgePayment(payment.data ?? {}, orderId);
    if (verdict !== "ok") return json({ error: verdict }, verdict === "wrong_order" ? 400 : 409);

    // Claim the order so two calls at once cannot both create it.
    const staleBefore = new Date(Date.now() - STALE_CLAIM_MS).toISOString();
    const { data: claimed, error: claimError } = await supabase.from("magic_orders")
      .update({ status: "completing", razorpay_payment_id: paymentId })
      .eq("razorpay_order_id", orderId)
      .or(`status.eq.created,and(status.eq.completing,updated_at.lt.${staleBefore})`)
      .select("id");
    if (claimError) {
      console.error("magic-complete-order: claim failed", claimError.code);
      return json({ error: "claim_failed" }, 500);
    }
    if (!claimed?.length) {
      const { data: latest } = await supabase.from("magic_orders").select(columns).eq("razorpay_order_id", orderId).maybeSingle();
      if (latest?.status === "completed") return saved(latest);
      return json({ error: "completion_in_progress" }, 409);
    }

    const completion = await razorpayRequest("1cc/shopify/complete", {
      keyId,
      body: { razorpay_payment_id: paymentId, razorpay_order_id: orderId },
    });
    if (!completion.ok) {
      console.error("magic-complete-order: completion failed", completion.status, completion.errorCode);
      await supabase.from("magic_orders").update({ status: "created" }).eq("razorpay_order_id", orderId).eq("status", "completing");
      return json({ error: "completion_failed" }, 502);
    }

    const body = completion.data ?? {};
    const rawUrl = body.order_status_url;
    const orderStatusUrl = typeof rawUrl === "string" && rawUrl.startsWith("https://") ? rawUrl : null;
    const rawOrderId = body.shopify_order_id ?? body.order_id ?? body.id ?? null;
    const shopifyOrderId = rawOrderId === null ? null : String(rawOrderId);
    const result = {
      status: "completed",
      order_status_url: orderStatusUrl,
      shopify_order_id: shopifyOrderId,
      ...(paidFromPayment(payment.data ?? {}) ?? {}),
    };

    const { error: saveError } = await supabase.from("magic_orders")
      .update({ status: "completed", shopify_order_id: shopifyOrderId, order_status_url: orderStatusUrl, result })
      .eq("razorpay_order_id", orderId);
    // The Shopify order exists: tell the customer even if our own record could not be updated.
    if (saveError) console.error("magic-complete-order: save failed after completion", saveError.code);

    return json(result);
  } catch (e) {
    console.error("magic-complete-order: unexpected", e instanceof Error ? e.message : "unknown");
    return json({ error: "unexpected_error" }, 500);
  }
});
