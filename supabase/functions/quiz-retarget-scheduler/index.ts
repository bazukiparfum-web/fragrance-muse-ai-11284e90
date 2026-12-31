// Quiz retargeting scheduler — runs via pg_cron hourly.
// Picks eligible quiz_sessions and dispatches the next-in-sequence retargeting email.
// Days-since-completion → template:
//   1 → day1, 3 → day3, 7 → day7, 25 → day25
// (Email 0 — "immediate" — is sent inline from the email-capture form.)

import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2.39.0'
import { sendTemplateEmailLogged } from '../_shared/transactional-email-templates/send-and-log.ts'
import { authenticateCronRequest } from '../_shared/cron-auth.ts'
import { safeFormulaResults, safeWord, verifiedRecipient } from '../_shared/quizEmailData.ts'


const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

type Step = { day: number; template: string }
const STEPS: Step[] = [
  { day: 1, template: 'quiz-followup-day1' },
  { day: 3, template: 'quiz-followup-day3' },
  { day: 7, template: 'quiz-followup-day7' },
  { day: 25, template: 'quiz-followup-day25' },
]

const noteNames = (arr: any): string[] => {
  if (!arr) return []
  if (Array.isArray(arr) && arr.length > 0 && typeof arr[0] === 'string') return arr as string[]
  return (Array.isArray(arr) ? arr : []).map((n: any) => n?.name || n?.note).filter(Boolean)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  // Only the scheduled job may trigger follow-up emails.
  const denied = authenticateCronRequest(req)
  if (denied) return denied

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE)
  const now = new Date()
  const nowIso = now.toISOString()

  const dispatched: Array<{ session_id: string; template: string; status: string }> = []

  try {
    const { data: rows, error } = await supabase
      .from('quiz_sessions')
      .select('id, session_id, email, email_verified_at, completed_at, retarget_count, last_retargeted_at, formula_results, customer_profile')
      .not('email', 'is', null)
      // Follow-ups go only to addresses their owner confirmed.
      .not('email_verified_at', 'is', null)
      .eq('converted', false)
      .gt('expires_at', nowIso)
      .lt('retarget_count', STEPS.length + 1)
      .limit(500)

    if (error) throw error

    for (const row of rows ?? []) {
      const daysSince = Math.floor(
        (now.getTime() - new Date(row.completed_at).getTime()) / 86_400_000,
      )
      // Don't send more than one retarget email per 20 hours.
      if (row.last_retargeted_at) {
        const hoursSinceLast =
          (now.getTime() - new Date(row.last_retargeted_at).getTime()) / 3_600_000
        if (hoursSinceLast < 20) continue
      }

      const nextStepIndex = row.retarget_count // 0-based; first step is day1
      const step = STEPS[nextStepIndex]
      if (!step) continue
      const recipient = verifiedRecipient(row)
      if (!recipient) continue
      if (daysSince < step.day) continue

      const results = safeFormulaResults(row.formula_results)
      const topResult = results[0] ?? null
      const templateData: Record<string, unknown> = {
        sessionId: row.session_id,
        bestMatchName: topResult?.fragrance_name ?? null,
        topNotes: topResult?.top_notes ?? [],
        dreamWord: safeWord((row.customer_profile as any)?.dream_word),
        formulaResults: results,
      }

      try {
        const result = await sendTemplateEmailLogged(supabase, step.template, recipient, {
          idempotencyKey: `${step.template}-${row.session_id}`,
          templateData,
        })
        const ok = result.sent
        dispatched.push({ session_id: row.session_id, template: step.template, status: ok ? 'sent' : 'suppressed' })

        if (ok) {
          await supabase
            .from('quiz_sessions')
            .update({
              retargeted: true,
              retarget_count: (row.retarget_count ?? 0) + 1,
              last_retargeted_at: nowIso,
            })
            .eq('id', row.id)
        }
      } catch (e) {
        console.error('dispatch failed', row.session_id, e)
        dispatched.push({ session_id: row.session_id, template: step.template, status: 'error' })
      }
    }

    return new Response(
      JSON.stringify({ ok: true, processed: rows?.length ?? 0, dispatched: dispatched.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (e) {
    console.error('scheduler error', e)
    return new Response(JSON.stringify({ ok: false }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
