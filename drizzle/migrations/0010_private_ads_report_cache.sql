CREATE TABLE public.ads_report_caches (scope_key text PRIMARY KEY, report jsonb NOT NULL, fetched_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON public.ads_report_caches FROM anon, authenticated;
GRANT ALL ON public.ads_report_caches TO service_role;
ALTER TABLE public.ads_report_caches ENABLE ROW LEVEL SECURITY;