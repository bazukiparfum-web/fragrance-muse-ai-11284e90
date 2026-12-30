import { createClient } from "https://esm.sh/@supabase/supabase-js@2.78.0";
import { unpaidGiftCardState } from "./rules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TIERS = {
  signature: { amount: 999, label: "Signature" },
  luxury: { amount: 1999, label: "Luxury" },
} as const;

function generateCode() {
  const seg = () =>
    Array.from({ length: 4 }, () =>
      "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)],
    ).join("");
  return `BAZ-${seg()}-${seg()}-${seg()}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const tier = body.tier as keyof typeof TIERS;
    if (!TIERS[tier]) throw new Error("invalid_tier");

    const recipient_name = String(body.recipient_name ?? "").slice(0, 100).trim();
    const sender_name = String(body.sender_name ?? "").slice(0, 100).trim();
    const personal_message = String(body.personal_message ?? "").slice(0, 150);
    const delivery_type = body.delivery_type === "physical" ? "physical" : "digital";
    if (!recipient_name || !sender_name) throw new Error("missing_names");

    const recipient_email = String(body.recipient_email ?? "").trim().toLowerCase().slice(0, 254);
    if (delivery_type === "digital" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient_email)) {
      throw new Error("invalid_recipient_email");
    }
    const text = (v: unknown, max: number) => String(v ?? "").slice(0, max).trim();
    const rawAddress = (body.shipping_address ?? {}) as Record<string, unknown>;
    const shipping_address = {
      line1: text(rawAddress.line1, 200),
      line2: text(rawAddress.line2, 200),
      city: text(rawAddress.city, 100),
      state: text(rawAddress.state, 100),
      pincode: text(rawAddress.pincode, 12),
      country: text(rawAddress.country, 60) || "India",
    };
    if (
      delivery_type === "physical" &&
      !(shipping_address.line1 && shipping_address.city && shipping_address.state && shipping_address.pincode)
    ) {
      throw new Error("invalid_shipping_address");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // A request must come from a signed-in customer, so there is a verified
    // account to collect payment from before the card is issued.
    const authHeader = req.headers.get("Authorization");
    const jwt = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const { data: { user } } = jwt
      ? await supabase.auth.getUser(jwt)
      : { data: { user: null } };
    if (!user) {
      return new Response(
        JSON.stringify({ ok: false, error: "Please sign in to request a gift card" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const purchaser_id = user.id;

    const amount = TIERS[tier].amount;
    const code = generateCode();

    const { data, error } = await supabase
      .from("gift_cards")
      .insert({
        code,
        tier,
        amount_inr: amount,
        ...unpaidGiftCardState(),
        delivery_type,
        recipient_name,
        sender_name,
        personal_message: personal_message || null,
        recipient_email: delivery_type === "digital" ? recipient_email : null,
        shipping_address: delivery_type === "physical" ? shipping_address : null,
        purchaser_id,
        // No payment has been taken here, so the card is only a request. It carries
        // no spendable balance and cannot be redeemed until an admin activates it
        // after payment is confirmed.

      })
      .select()
      .single();

    if (error) throw error;

    return new Response(
      // The code is not returned: it is issued to the recipient only after payment.
      JSON.stringify({ ok: true, pending_payment: true, id: data.id, amount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("purchase-gift-card error", e);
    return new Response(
      JSON.stringify({ ok: false, error: "Could not submit the gift card request" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
