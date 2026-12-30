CREATE TABLE public.magic_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_order_id text NOT NULL UNIQUE,
  shopify_checkout_id text,
  cart_id text NOT NULL,
  status text NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'completing', 'completed', 'failed')),
  razorpay_payment_id text,
  shopify_order_id text,
  order_status_url text,
  result jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.magic_orders FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.magic_orders TO service_role;

ALTER TABLE public.magic_orders ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER magic_orders_set_updated_at
  BEFORE UPDATE ON public.magic_orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();