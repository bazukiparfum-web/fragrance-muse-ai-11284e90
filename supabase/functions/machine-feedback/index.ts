import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { MQTT_PUBLISH_TOPIC, MQTT_SUBSCRIBE_TOPIC } from '../_shared/mqttTopics.ts';
import {
  confirmedPumps,
  extractRecipe,
  isFiveDigitRecipe,
  isMaintenanceRecipe,
  isProductionRecipe,
  sentPumps,
} from '../_shared/machineRegisters.ts';

// Receives the machine's register reply published on the subscribe topic
// (forwarded over HTTPS by the broker's data integration or sent by the HMI).
// Matches the job by its unique five-digit Recipe and cross-checks confirmed pumps against a sent command.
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
  const rawRecipe = p.Recipe;
  const recipeStr = typeof rawRecipe === 'string' ? rawRecipe.trim() : '';
  const hasRecipe = rawRecipe !== undefined && rawRecipe !== null && recipeStr !== '';
  const recipeValid = isFiveDigitRecipe(recipeStr);
  const isMaint = isMaintenanceRecipe(recipeStr);
  const isProd = isProductionRecipe(recipeStr);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  let job: { id: string; recipe_code: string | null; fragrance_code: string | null; status: string; machine_notes: string | null } | null = null;
  let updated = false;
  let pumpMatched = false;
  if (isProd) {
    const { data: found } = await admin.from('production_queue')
      .select('id, recipe_code, fragrance_code, status, machine_notes')
      .eq('recipe_code', recipeStr)
      .maybeSingle();
    job = found ?? null;

    if (success && job && job.status === 'in_progress' && confirmed.length) {
      const { data: sent } = await admin.from('machine_messages')
        .select('job_id, payload')
        .eq('topic', MQTT_PUBLISH_TOPIC)
        .eq('ok', true)
        .eq('job_id', job.id)
        .order('created_at', { ascending: false })
        .limit(50);
      const want = confirmed.join(',');
      pumpMatched = (sent ?? []).some(
        (m) => extractRecipe(m.payload) === recipeStr && sentPumps(m.payload).join(',') === want,
      );
      if (pumpMatched) {
        const line = `[${new Date().toISOString()}] Machine ${p.slavename ?? ''} completed Recipe ${recipeStr}`.replace(/\s+/g, ' ');
        const { data } = await admin.from('production_queue').update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          machine_notes: job.machine_notes ? `${job.machine_notes}\n${line}` : line,
        }).eq('id', job.id).eq('status', 'in_progress').select('id');
        updated = (data?.length ?? 0) > 0;
      }
    }
  }

  const error = !success ? `Machine reported writestatus: ${p.writestatus}`
    : !hasRecipe ? 'Missing Recipe in machine report'
    : !recipeValid ? `Malformed Recipe "${String(rawRecipe)}": expected 5 digits`
    : isMaint ? `PLC maintenance Recipe ${recipeStr} (00000–00010): ignored for production`
    : !confirmed.length ? `No confirmed pumps in machine report for Recipe ${recipeStr}`
    : !job ? `Unknown Recipe ${recipeStr}: no production job found`
    : job.status !== 'in_progress' ? `Recipe ${recipeStr} is already ${job.status}; no status change`
    : !pumpMatched ? `Pump mismatch for Recipe ${recipeStr}: confirmed pumps do not match sent command`
    : !updated ? `Recipe ${recipeStr} could not be updated from in_progress`
    : null;
  await admin.from('machine_messages').insert({
    job_id: job ? job.id : null, fragrance_code: job ? job.fragrance_code : null,
    topic: MQTT_SUBSCRIBE_TOPIC, payload: p, ok: updated, error,
  });

  // 200 even when nothing matched, so the broker does not keep retrying.
  return json({
    success: true,
    updated,
    recipe: recipeValid ? recipeStr : null,
    job_id: job ? job.id : null,
    fragrance_code: job ? job.fragrance_code : null,
  });
});
