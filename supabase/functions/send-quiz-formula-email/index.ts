// Sends the immediate "your formula" email. The recipient is never taken from
// the request: it is the session's address, and only once its owner confirmed it
// with the one-time code (see quiz-session-api), so this endpoint cannot be used
// to mail addresses someone merely typed in.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendTemplateEmailLogged } from '../_shared/transactional-email-templates/send-and-log.ts'
import { safeFormulaResults, verifiedRecipient } from '../_shared/quizEmailData.ts'

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) {
    console.error('Missing required environment variables')
    return json({ error: 'Server configuration error' }, 500)
  }

  let sessionId: unknown
  try {
    const body = await req.json()
    sessionId = body?.sessionId
  } catch {
    return json({ error: 'Invalid JSON in request body' }, 400)
  }

  if (typeof sessionId !== 'string' || sessionId.length < 8 || sessionId.length > 128) {
    return json({ error: 'sessionId is required' }, 400)
  }

  const supabase = createClient(supabaseUrl, serviceKey)

  const { data: session, error: lookupError } = await supabase
    .from('quiz_sessions')
    .select('session_id, email, email_verified_at, formula_results')
    .eq('session_id', sessionId)
    .maybeSingle()

  if (lookupError) {
    console.error('Failed to load quiz session', lookupError)
    return json({ error: 'Failed to load session' }, 500)
  }
  // Only an address its owner confirmed with the one-time code is ever mailed.
  const recipient = verifiedRecipient(session)
  if (!recipient) {
    return json({ error: 'No confirmed email for this session' }, 403)
  }

  // The visitor's browser wrote these results, so only short plain names and
  // notes are passed on to the email.
  const results = safeFormulaResults(session.formula_results)
  const top = results[0] ?? null

  try {
    const result = await sendTemplateEmailLogged(
      supabase,
      'quiz-formula-immediate',
      recipient,
      {
        idempotencyKey: `quiz-formula-immediate-${session.session_id}`,
        templateData: {
          sessionId: session.session_id,
          bestMatchName: top?.fragrance_name ?? null,
          formulaResults: results,
        },
      },
    )
    if (!result.sent) {
      return json({ success: false, reason: result.reason })
    }
    return json({ success: true })
  } catch (error) {
    console.error('Failed to send quiz formula email', error)
    return json({ error: 'Failed to send email' }, 500)
  }
})
