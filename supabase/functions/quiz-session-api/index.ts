// Edge function that proxies quiz_session reads/updates so the underlying
// table can remain locked down to service_role. Session_id functions as a
// bearer token: any caller that knows it can read/update that session only.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";
import { z } from "npm:zod@3.23.8";
import { sendTemplateEmailLogged } from "../_shared/transactional-email-templates/send-and-log.ts";
import { safeRecipient } from "../_shared/quizEmailData.ts";
import { checkCode, CODE_TTL_MS, hasLiveCodeForSession, PRIVATE_SESSION_FIELDS } from "./rules.ts";

// The stored code is keyed with a server-only secret, so it cannot be guessed
// from the session ID alone.
async function codeHash(sessionId: string, code: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${sessionId}:${code}`));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_JSON_BYTES = 100_000;

const jsonField = <T extends z.ZodTypeAny>(schema: T) =>
  schema.refine((v) => JSON.stringify(v ?? null).length <= MAX_JSON_BYTES, "too large");

const optionalText = (max: number) => z.string().max(max).nullish();

// The only fields a visitor may save for a quiz session. Everything that drives
// follow-up emails and reporting (email, status, converted, order value, retarget
// counters, expiry) is set by the server, never taken from the request.
const UpsertPayload = z.object({
  session_id: z.string().min(8).max(128).regex(/^[A-Za-z0-9_-]+$/),
  quiz_type: optionalText(64),
  quiz_answers: jsonField(z.record(z.unknown())).optional(),
  formula_results: jsonField(z.array(z.unknown()).max(20)).optional(),
  customer_profile: jsonField(z.record(z.unknown())).optional(),
  browser_fingerprint: jsonField(z.record(z.unknown())).nullish(),
  source_url: optionalText(2048),
  utm_source: optionalText(256),
  utm_medium: optionalText(256),
  utm_campaign: optionalText(256),
  utm_content: optionalText(256),
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const body = await req.json().catch(() => ({}));
    const { operation, session_id } = body ?? {};

    if (!operation || typeof operation !== "string") {
      return json({ error: "operation required" }, 400);
    }
    if (!session_id || typeof session_id !== "string") {
      return json({ error: "session_id required" }, 400);
    }

    if (operation === "get") {
      const { data, error } = await admin
        .from("quiz_sessions")
        .select("*")
        .eq("session_id", session_id)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();
      if (error) return json({ error: error.message }, 400);
      if (data) for (const f of PRIVATE_SESSION_FIELDS) delete (data as Record<string, unknown>)[f];
      return json({ data });
    }

    if (operation === "upsert") {
      const parsed = UpsertPayload.safeParse(body?.payload);
      if (!parsed.success) {
        return json({ error: "invalid payload", fields: parsed.error.flatten().fieldErrors }, 400);
      }
      const p = parsed.data;
      if (p.session_id !== session_id) {
        return json({ error: "session_id mismatch" }, 400);
      }
      const now = new Date();
      // Unknown keys were dropped by the schema; status, email, conversion and
      // retarget fields are left to their defaults or to the server paths that own them.
      const row: Record<string, unknown> = {
        session_id: p.session_id,
        completed_at: now.toISOString(),
        expires_at: new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
        last_seen_at: now.toISOString(),
      };
      for (const key of [
        "quiz_type", "quiz_answers", "formula_results", "customer_profile",
        "browser_fingerprint", "source_url",
        "utm_source", "utm_medium", "utm_campaign", "utm_content",
      ] as const) {
        if (p[key] !== undefined) row[key] = p[key];
      }
      const { error } = await admin
        .from("quiz_sessions")
        .upsert(row, { onConflict: "session_id" });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    if (operation === "touch") {
      await admin
        .from("quiz_sessions")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("session_id", session_id);
      return json({ ok: true });
    }

    // Step 1: the visitor types an address. Nothing is saved as the session's
    // email yet; the address only receives a one-time code.
    if (operation === "requestEmailCode") {
      const email = safeRecipient(body?.email);
      if (!email) return json({ ok: false, reason: "invalid_email" });
      const now = new Date();
      const { data: session } = await admin
        .from("quiz_sessions")
        .select("id")
        .eq("session_id", session_id)
        .gt("expires_at", now.toISOString())
        .maybeSingle();
      if (!session) return json({ ok: false, reason: "no_session" });

      // One live code per address: repeated requests cannot flood an inbox.
      const { data: live } = await admin
        .from("quiz_sessions")
        .select("id")
        .eq("pending_email", email)
        .gt("email_code_expires_at", now.toISOString());
      // A reload or a return from the mail app must not strand this session:
      // let it continue to the code form without sending another email.
      if (hasLiveCodeForSession(live, session.id)) return json({ ok: true });
      if (live && live.length > 0) return json({ ok: false, reason: "code_already_sent" });

      const code = newCode();
      const { error } = await admin
        .from("quiz_sessions")
        .update({
          pending_email: email,
          email_code_hash: await codeHash(session_id, code),
          email_code_expires_at: new Date(now.getTime() + CODE_TTL_MS).toISOString(),
          email_code_attempts: 0,
          last_seen_at: now.toISOString(),
        })
        .eq("id", session.id);
      if (error) return json({ error: "Could not save" }, 500);

      const clearCode = () => admin.from("quiz_sessions").update({
        pending_email: null, email_code_hash: null, email_code_expires_at: null,
      }).eq("id", session.id);
      try {
        const result = await sendTemplateEmailLogged(admin, "quiz-email-code", email, {
          templateData: { code },
        });
        if (!result.sent) {
          await clearCode();
          return json({ ok: false, reason: "cannot_send" });
        }
      } catch (e) {
        console.error("code email failed", e);
        await clearCode();
        return json({ ok: false, reason: "cannot_send" });
      }
      return json({ ok: true });
    }

    // Step 2: the right code proves the visitor owns the address; only then does
    // it become the session's email and eligible for quiz emails.
    if (operation === "confirmEmailCode") {
      const code = typeof body?.code === "string" ? body.code.trim() : "";
      if (!/^\d{6}$/.test(code)) return json({ ok: false, reason: "wrong" });
      const { data: session } = await admin
        .from("quiz_sessions")
        .select("id, customer_profile, pending_email, email_code_hash, email_code_expires_at, email_code_attempts")
        .eq("session_id", session_id)
        .maybeSingle();
      const verdict = checkCode(session, await codeHash(session_id, code), new Date());
      if (verdict === "wrong") {
        await admin.from("quiz_sessions")
          .update({ email_code_attempts: (session!.email_code_attempts ?? 0) + 1 })
          .eq("id", session!.id);
      }
      if (verdict !== "ok") return json({ ok: false, reason: verdict });

      const email = session!.pending_email as string;
      const nowIso = new Date().toISOString();
      const { error } = await admin
        .from("quiz_sessions")
        .update({
          email,
          email_verified_at: nowIso,
          customer_profile: { ...(session!.customer_profile ?? {}), email },
          pending_email: null,
          email_code_hash: null,
          email_code_expires_at: null,
          email_code_attempts: 0,
          last_seen_at: nowIso,
        })
        .eq("id", session!.id);
      if (error) return json({ error: "Could not save" }, 500);
      return json({ ok: true, email });
    }

    if (operation === "markConverted") {
      const { order_value } = body ?? {};
      const { error } = await admin
        .from("quiz_sessions")
        .update({
          converted: true,
          converted_at: new Date().toISOString(),
          order_value: order_value ?? null,
          status: "converted",
        })
        .eq("session_id", session_id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    return json({ error: "unknown operation" }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "unknown" }, 500);
  }
});
