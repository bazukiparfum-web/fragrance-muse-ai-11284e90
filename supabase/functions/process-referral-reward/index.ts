import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Require an authenticated caller
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(
      authHeader.replace('Bearer ', '')
    );
    const callerId = claimsData?.claims?.sub;
    if (claimsError || !callerId) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const body = await req.json().catch(() => null);
    const orderId = body?.orderId;
    const referralRewardId = body?.referralRewardId;
    const isUuid = (v: unknown) =>
      typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
    if (!isUuid(orderId) || !isUuid(referralRewardId)) {
      return new Response(JSON.stringify({ error: 'Invalid request' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    // Never trust a client-supplied user id
    const userId = callerId;

    console.log('Processing referral reward:', { orderId, userId, referralRewardId });

    // Get the referral reward
    const { data: reward, error: rewardError } = await supabase
      .from('referral_rewards')
      .select('*, referrals(*)')
      .eq('id', referralRewardId)
      .single();

    if (rewardError || !reward) {
      throw new Error('Referral reward not found');
    }

    // The caller must be the referee of this reward
    if (reward.referee_id !== callerId) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // The order must belong to the caller
    const { data: ownedOrder } = await supabase
      .from('orders')
      .select('id')
      .eq('id', orderId)
      .eq('user_id', callerId)
      .maybeSingle();

    if (!ownedOrder) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Check if this is the referee's first order
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (ordersError) throw ordersError;

    const isFirstOrder = orders && orders.length === 1 && orders[0].id === orderId;

    if (!isFirstOrder) {
      console.log('Not first order, skipping referral reward processing');
      return new Response(
        JSON.stringify({ success: false, message: 'Not first order' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Claim the reward exactly once: only the referee's own discount reward that has
    // not been tied to an order yet can be completed. (The referrer reward created
    // below carries no referee discount, so it can never be used to repeat this.) A repeated or parallel request matches no row and stops here,
    // so the referrer reward and the uses count below run once per referral.
    const { data: claimed, error: updateError } = await supabase
      .from('referral_rewards')
      .update({
        status: 'completed',
        referee_discount_used: true,
        referee_order_id: orderId,
        completed_at: new Date().toISOString(),
      })
      .eq('id', referralRewardId)
      .eq('referee_id', callerId)
      .gt('referee_discount_amount', 0)
      .is('referee_order_id', null)
      .select('id');

    if (updateError) throw updateError;

    if (!claimed || claimed.length === 0) {
      console.log('Referral reward already processed, skipping');
      return new Response(
        JSON.stringify({ success: false, message: 'Referral reward already processed' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create a new reward for the referrer (their discount)
    const { error: referrerRewardError } = await supabase
      .from('referral_rewards')
      .insert({
        referral_id: reward.referral_id,
        referrer_id: reward.referrer_id,
        referee_id: userId,
        status: 'completed',
        referrer_discount_amount: 100,
        referee_discount_amount: 0,
        referrer_discount_used: false,
        completed_at: new Date().toISOString(),
      });

    if (referrerRewardError) throw referrerRewardError;

    // Update referral uses count
    const { error: referralUpdateError } = await supabase
      .from('referrals')
      .update({
        uses_count: (reward.referrals.uses_count || 0) + 1,
      })
      .eq('id', reward.referral_id);

    if (referralUpdateError) throw referralUpdateError;

    // Update fragrance share count if applicable
    if (reward.referrals.fragrance_id) {
      const { data: currentScent } = await supabase
        .from('saved_scents')
        .select('share_count')
        .eq('id', reward.referrals.fragrance_id)
        .single();

      if (currentScent) {
        const { error: fragranceUpdateError } = await supabase
          .from('saved_scents')
          .update({
            share_count: (currentScent.share_count || 0) + 1,
          })
          .eq('id', reward.referrals.fragrance_id);

        if (fragranceUpdateError) {
          console.error('Error updating fragrance share count:', fragranceUpdateError);
        }
      }
    }

    console.log('Referral reward processed successfully');

    return new Response(
      JSON.stringify({ success: true, message: 'Referral reward processed' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error processing referral reward:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
