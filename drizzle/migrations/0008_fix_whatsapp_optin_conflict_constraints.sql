DROP INDEX public.whatsapp_optins_cart_id_uniq;
DROP INDEX public.whatsapp_optins_order_number_uniq;
ALTER TABLE public.whatsapp_optins ADD CONSTRAINT whatsapp_optins_cart_id_uniq UNIQUE (cart_id), ADD CONSTRAINT whatsapp_optins_order_number_uniq UNIQUE (shopify_order_number);