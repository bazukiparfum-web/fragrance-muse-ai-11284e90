CREATE FUNCTION public.link_whatsapp_optin_order(p_cart_id text, p_order_number text)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  cart_row public.whatsapp_optins%ROWTYPE;
  order_row public.whatsapp_optins%ROWTYPE;
BEGIN
  -- Serialize this short merge with concurrent saves; never leave half a merge.
  LOCK TABLE public.whatsapp_optins IN SHARE ROW EXCLUSIVE MODE;
  SELECT * INTO cart_row FROM public.whatsapp_optins WHERE cart_id = p_cart_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO order_row FROM public.whatsapp_optins WHERE shopify_order_number = p_order_number;
  IF FOUND AND order_row.id <> cart_row.id THEN
    -- Confirmation-page choices are newer than the pre-checkout cart choice.
    DELETE FROM public.whatsapp_optins WHERE id = cart_row.id;
    UPDATE public.whatsapp_optins SET cart_id = p_cart_id WHERE id = order_row.id RETURNING * INTO order_row;
    RETURN to_jsonb(order_row);
  END IF;
  UPDATE public.whatsapp_optins SET shopify_order_number = p_order_number WHERE id = cart_row.id RETURNING * INTO cart_row;
  RETURN to_jsonb(cart_row);
END;
$$;
REVOKE ALL ON FUNCTION public.link_whatsapp_optin_order(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.link_whatsapp_optin_order(text, text) TO service_role;