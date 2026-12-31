ALTER TABLE public.quiz_sessions
  ADD COLUMN IF NOT EXISTS email_verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS pending_email text,
  ADD COLUMN IF NOT EXISTS email_code_hash text,
  ADD COLUMN IF NOT EXISTS email_code_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS email_code_attempts integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS quiz_sessions_pending_email_idx
  ON public.quiz_sessions (pending_email) WHERE pending_email IS NOT NULL;

DROP POLICY IF EXISTS "Anyone can create a quiz session" ON public.quiz_sessions;
REVOKE INSERT, UPDATE, DELETE ON public.quiz_sessions FROM anon, authenticated;