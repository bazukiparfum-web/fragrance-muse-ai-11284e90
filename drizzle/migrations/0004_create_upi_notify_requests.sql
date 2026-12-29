CREATE TABLE public.upi_notify_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text,
  email text,
  cart_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_path text,
  utm_source text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT upi_notify_requests_contact_present CHECK (phone IS NOT NULL OR email IS NOT NULL)
);
GRANT ALL ON public.upi_notify_requests TO service_role;
ALTER TABLE public.upi_notify_requests ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX upi_notify_requests_phone_key ON public.upi_notify_requests (phone) WHERE phone IS NOT NULL;
CREATE UNIQUE INDEX upi_notify_requests_email_key ON public.upi_notify_requests (lower(email)) WHERE email IS NOT NULL;
CREATE INDEX upi_notify_requests_created_at_idx ON public.upi_notify_requests (created_at DESC, id);