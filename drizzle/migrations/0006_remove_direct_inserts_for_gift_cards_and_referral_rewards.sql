DROP POLICY IF EXISTS "Authenticated can purchase gift cards" ON public.gift_cards;
REVOKE INSERT ON public.gift_cards FROM anon, authenticated;

DROP POLICY IF EXISTS "Authenticated users can create referral rewards as referee" ON public.referral_rewards;
REVOKE INSERT ON public.referral_rewards FROM anon, authenticated;