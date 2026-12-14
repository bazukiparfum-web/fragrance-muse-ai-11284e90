import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { MQTT_SUBSCRIBE_TOPIC } from '../_shared/mqttTopics.ts';

// Receives machine feedback published on the subscribe topic (via HMI HTTPS POST or a HiveMQ webhook bridge).
const DEV_MACHINE_API_KEY = 'DEV_MACHINE_KEY_12345';

const Body = z.object({
  event: z.string().max(64).optional(),
  job_id: z.string().uuid(),
  fragrance_code: z.string().max(100).optional(),
  machine_id: z.string().max(100).optional(),
  status: z.enum(['completed', 'failed']),
  error_code: z.string().max(100).optional(),
  error_message: z.string().max(1000).optional(),
  actual_duration_seconds: z.number().nonnegative().optional(),
  pumps_executed: z.array(z.object({
    pump: z.string().max(20), note: z.string().max(100).nullable().optional(),
    ml_dispensed: z.number().nonnegative().optional(), status: z.string().max(20).optional(),
  })).max(20).optional(),
  notes: z.string().max(1000).optional(),
  timestamp: z.string().max(40).optional(),
}).passthrough();

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const key = req.headers.get('x-machine-api-key');
  if (!key || key !== (Deno.env.get('MACHINE_API_KEY') || DEV_MACHINE_API_KEY)) return json({ error: 'Unauthorized' }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const p = parsed.data;

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: job } = await admin.from('production_queue')
    .select('id, fragrance_code, status, machine_notes').eq('id', p.job_id).maybeSingle();

  const ok = p.status === 'completed';
  let updated = false;
  if (job && job.status === 'in_progress') {
    const line = `[${new Date().toISOString()}] Machine ${p.machine_id ?? ''} ${ok ? 'completed' : `failed: ${p.error_code ?? ''} ${p.error_message ?? ''}`}`.replace(/\s+/g, ' ');
    const { data } = await admin.from('production_queue').update({
      status: p.status,
      completed_at: ok ? new Date().toISOString() : null,
      machine_notes: job.machine_notes ? `${job.machine_notes}\n${line}` : line,
    }).eq('id', job.id).eq('status', 'in_progress').select('id');
    updated = (data?.length ?? 0) > 0;
  }

  const error = !job ? 'Unknown job_id' : !updated && job.status !== 'in_progress'
    ? `Ignored: job was ${job.status}` : (!ok ? p.error_message ?? p.error_code ?? 'Machine reported failure' : null);
  await admin.from('machine_messages').insert({
    job_id: job ? job.id : null, fragrance_code: p.fragrance_code ?? job?.fragrance_code ?? null,
    topic: MQTT_SUBSCRIBE_TOPIC, payload: p, ok: ok && updated, error,
  });

  if (!job) return json({ error: 'Unknown job_id' }, 404);
  return json({ success: true, updated, status: updated ? p.status : job.status });
});
