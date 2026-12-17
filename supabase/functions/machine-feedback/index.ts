import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { MQTT_PUBLISH_TOPIC, MQTT_SUBSCRIBE_TOPIC } from '../_shared/mqttTopics.ts';
import { confirmedPumps, sentPumps } from '../_shared/machineRegisters.ts';

// Receives the machine's register reply published on the subscribe topic
// (forwarded over HTTPS by the broker's data integration or sent by the HMI).
// The reply has no job id: it is matched to the newest in-progress job whose pumps it confirms.
const DEV_MACHINE_API_KEY = 'DEV_MACHINE_KEY_12345';

const Reply = z.object({
  writestatus: z.string().min(1).max(40),
  slavename: z.string().max(100).optional(),
}).catchall(z.union([z.string().max(100), z.number(), z.boolean(), z.null()]))
  .refine((o) => Object.keys(o).length <= 80, { message: 'Too many fields' });

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

/** Accepts the raw reply or a broker wrapper `{ payload: <object | JSON string> }`. */
function unwrap(body: any): unknown {
  let v = body && typeof body === 'object' && 'payload' in body && !('writestatus' in body) ? body.payload : body;
  if (typeof v === 'string') { try { v = JSON.parse(v); } catch { return null; } }
  return Array.isArray(v) ? v[0] : v;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const key = req.headers.get('x-machine-api-key');
  if (!key || key !== (Deno.env.get('MACHINE_API_KEY') || DEV_MACHINE_API_KEY)) return json({ error: 'Unauthorized' }, 401);

  const parsed = Reply.safeParse(unwrap(await req.json().catch(() => null)));
  if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
  const p = parsed.data;
  const success = p.writestatus.toLowerCase() === 'success';
  const confirmed = confirmedPumps(p);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  let job: { id: string; fragrance_code: string | null; machine_notes: string | null } | null = null;
  let updated = false;
  if (success && confirmed.length) {
    const { data: active } = await admin.from('production_queue')
      .select('id, fragrance_code, machine_notes').eq('status', 'in_progress').limit(500);
    const ids = (active ?? []).map((j) => j.id);
    if (ids.length) {
      const { data: sent } = await admin.from('machine_messages')
        .select('job_id, payload').eq('topic', MQTT_PUBLISH_TOPIC).eq('ok', true).in('job_id', ids)
        .order('created_at', { ascending: false }).limit(1000);
      const want = confirmed.join(',');
      const hit = (sent ?? []).find((m) => sentPumps(m.payload).join(',') === want);
      job = hit ? (active ?? []).find((j) => j.id === hit.job_id) ?? null : null;
    }
    if (job) {
      const line = `[${new Date().toISOString()}] Machine ${p.slavename ?? ''} completed`.replace(/\s+/g, ' ');
      const { data } = await admin.from('production_queue').update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        machine_notes: job.machine_notes ? `${job.machine_notes}\n${line}` : line,
      }).eq('id', job.id).eq('status', 'in_progress').select('id');
      updated = (data?.length ?? 0) > 0;
    }
  }

  const error = !success ? `Machine reported writestatus: ${p.writestatus}`
    : !updated ? 'Unmatched machine report: no in-progress job uses these pumps' : null;
  await admin.from('machine_messages').insert({
    job_id: updated ? job!.id : null, fragrance_code: updated ? job!.fragrance_code : null,
    topic: MQTT_SUBSCRIBE_TOPIC, payload: p, ok: updated, error,
  });

  // 200 even when nothing matched, so the broker does not keep retrying.
  return json({ success: true, updated, job_id: updated ? job!.id : null, fragrance_code: updated ? job!.fragrance_code : null });
});
