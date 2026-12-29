// Saves a "Notify me when UPI is live" sign-up and tells the project owner.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { notifyOwner } from "npm:@lovable.dev/email-js@0.21.0";

const BodySchema = z.object({
  contact: z.string().trim().min(1).max(255),
  trap: z.string().max(200).optional().default(""),
  sourcePath: z.string().max(300).nullable().optional(),
  utmSource: z.string().max(120).nullable().optional(),
  cartItems: z.array(z.object({
    title: z.string().max(200),
    variant: z.string().max(120).nullable().optional(),
    quantity: z.number().int().min(1).max(999),
    variantId: z.string().max(120),
  })).max(30).optional().default([]),
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function parseContact(value: string): { phone: string | null; email: string | null } | null {
  if (value.includes("@")) return EMAIL.test(value) ? { phone: null, email: value.toLowerCase() } : null;
  if (/[^\d+\s\-()]/.test(value)) return null;
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? { phone: `+91${digits}`, email: null } : null;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, error: parsed.error.flatten().fieldErrors }, 400);
  const { contact, trap, sourcePath, utmSource, cartItems } = parsed.data;
  const who = parseContact(contact);
  if (!who) return json({ ok: false, error: { contact: ["Enter a valid Indian mobile number or email address."] } }, 400);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const id = crypto.randomUUID();
  const { error } = await supabase.from("upi_notify_requests").insert({
    id,
    phone: who.phone,
    email: who.email,
    cart_items: cartItems,
    source_path: sourcePath ?? null,
    utm_source: utmSource ?? null,
  });
  // Already on the list: nothing new to store or email.
  if (error?.code === "23505") return json({ ok: true, duplicate: true });
  if (error) {
    console.error("upi-notify insert failed", error.code);
    return json({ ok: false, error: "Could not save" }, 500);
  }
  if (trap) return json({ ok: true }); // a bot or a check: stored, not emailed

  const items = cartItems.length
    ? cartItems.map((item) => `- ${item.title}${item.variant ? ` (${item.variant})` : ""} x ${item.quantity}`).join("\n")
    : "(no items in cart)";
  await notifyOwner(
    {
      subject: "New \"Notify me when UPI is live\" sign-up",
      text: `Contact: ${who.phone ?? who.email}\nPage: ${sourcePath ?? "-"}\nSource: ${utmSource ?? "-"}\n\nIn their cart:\n${items}`,
      ...(who.email ? { replyTo: who.email } : {}),
    },
    { apiKey: Deno.env.get("LOVABLE_API_KEY"), idempotencyKey: `upi-notify-${id}` },
  );
  return json({ ok: true });
});
