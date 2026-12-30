import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { buildQuizAnalytics } from './rules.ts';

// Public by design: the quiz results page shows guests how they compare.
// It therefore returns only anonymised group figures (see rules.ts), never
// a row, an identifier or a figure describing a small group.
const Body = z.object({
  userAnswers: z
    .object({ personalityTraits: z.record(z.string().max(40), z.number().min(0).max(100)).optional() })
    .passthrough()
    .nullish(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const raw = await req.text();
  if (raw.length > 20_000) return json({ error: 'Request too large' }, 413);
  let parsed;
  try {
    parsed = Body.safeParse(raw ? JSON.parse(raw) : {});
  } catch {
    return json({ error: 'Invalid request' }, 400);
  }
  if (!parsed.success) return json({ error: 'Invalid request', fields: parsed.error.flatten().fieldErrors }, 400);

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const answers: Array<Record<string, unknown>> = [];
    const PAGE = 1000;
    for (let from = 0; from < 50_000; ) {
      const { data, error } = await supabase
        .from('quiz_responses')
        .select('answers')
        .eq('completed', true)
        .order('id')
        .range(from, from + PAGE - 1);
      if (error) throw error;
      if (!data?.length) break;
      for (const row of data) answers.push(row.answers as Record<string, unknown>);
      from += data.length;
    }

    return json(buildQuizAnalytics(answers, parsed.data.userAnswers ?? null));
  } catch (error) {
    console.error('Error in get-quiz-analytics:', error);
    return json({ error: 'Could not load statistics' }, 500);
  }
});
