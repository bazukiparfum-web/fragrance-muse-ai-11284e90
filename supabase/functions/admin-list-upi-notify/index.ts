// Admin-only list of "Notify me when UPI is live" sign-ups.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";

const BodySchema = z.object({
  page: z.number().int().min(0).max(100000).optional().default(0),
  pageSize: z.number().int().min(1).max(200).optional().default(50),
  all: z.boolean().optional().default(false),
});
const COLUMNS = "id, phone, email, cart_items, source_path, utm_source, created_at";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claims } = await userClient.auth.getClaims(authHeader.replace("Bearer ", ""));
    const userId = claims?.claims?.sub;
    if (!userId) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: role } = await admin.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
    if (!role) return json({ error: "Forbidden" }, 403);

    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { page, pageSize, all } = parsed.data;

    const order = (q: any) => q.order("created_at", { ascending: false }).order("id", { ascending: false });
    if (!all) {
      const start = page * pageSize;
      const { data, count, error } = await order(admin.from("upi_notify_requests").select(COLUMNS, { count: "exact" })).range(start, start + pageSize - 1);
      if (error) throw error;
      return json({ rows: data ?? [], count: count ?? 0 });
    }
    // Full export: read every page, since one response is capped.
    const rows: unknown[] = [];
    for (let from = 0; ; ) {
      const { data, error } = await order(admin.from("upi_notify_requests").select(COLUMNS)).range(from, from + 999);
      if (error) throw error;
      if (!data?.length) break;
      rows.push(...data);
      from += data.length;
    }
    return json({ rows, count: rows.length });
  } catch (e) {
    console.error("admin-list-upi-notify failed", e instanceof Error ? e.message : e);
    return json({ error: "Failed to load sign-ups" }, 500);
  }
});
