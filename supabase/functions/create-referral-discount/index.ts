import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { referralDiscountAmount } from './rules.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SHOPIFY_STORE_DOMAIN = 'fragrance-muse-ai-vq4z1.myshopify.com';
const SHOPIFY_API_VERSION = '2025-07';


Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json().catch(() => null);
    const referralRewardId = body?.referralRewardId;
    if (
      typeof referralRewardId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(referralRewardId)
    ) {
      return new Response(
        JSON.stringify({ error: 'Invalid request' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Service-role client for trusted lookups
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the referral reward
    const { data: reward, error: rewardError } = await adminClient
      .from('referral_rewards')
      .select('*, referrals(*)')
      .eq('id', referralRewardId)
      .maybeSingle();

    if (rewardError || !reward) {
      return new Response(
        JSON.stringify({ error: 'Referral reward not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Caller must own this reward, either as referrer or referee
    const isReferrer = reward.referrer_id === user.id;
    const isReferee = reward.referee_id === user.id;
    if (!isReferrer && !isReferee) {
      return new Response(
        JSON.stringify({ error: 'Forbidden' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // A discount exists only once the referral has been earned: the referred
    // friend's first order completed the reward. Pending rewards give nothing.
    if (reward.status !== 'completed') {
      return new Response(
        JSON.stringify({ error: 'This reward is not available yet' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // The amount is the fixed referral value, never more than what the row says
    // and never more than the programme allows.
    const usedColumn = isReferrer ? 'referrer_discount_used' : 'referee_discount_used';
    const storedAmount = isReferrer
      ? reward.referrer_discount_amount
      : reward.referee_discount_amount;
    const discountAmount = referralDiscountAmount(reward.status, storedAmount);
    if (!Number.isFinite(discountAmount) || discountAmount <= 0) {
      return new Response(
        JSON.stringify({ error: 'No discount available for this reward' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Take the reward exactly once before creating anything in Shopify. A second
    // or parallel request finds it already taken and stops.
    const { data: taken, error: takeError } = await adminClient
      .from('referral_rewards')
      .update({ [usedColumn]: true })
      .eq('id', referralRewardId)
      .eq('status', 'completed')
      .or(`${usedColumn}.is.null,${usedColumn}.eq.false`)
      .select('id');
    if (takeError) throw takeError;
    if (!taken || taken.length === 0) {
      return new Response(
        JSON.stringify({ error: 'This reward has already been used' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const releaseReward = () =>
      adminClient.from('referral_rewards').update({ [usedColumn]: false }).eq('id', referralRewardId);

    // Generate unique discount code
    const discountCode = `FRIEND${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create Shopify price rule
    const priceRuleData = {
      price_rule: {
        title: `Referral Discount - ${discountCode}`,
        target_type: 'line_item',
        target_selection: 'all',
        allocation_method: 'across',
        value_type: 'fixed_amount',
        value: `-${discountAmount}`,
        customer_selection: 'all',
        once_per_customer: true,
        usage_limit: 1,
        starts_at: new Date().toISOString(),
      },
    };

    const priceRuleResponse = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/price_rules.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': Deno.env.get('SHOPIFY_ACCESS_TOKEN') ?? '',
        },
        body: JSON.stringify(priceRuleData),
      }
    );

    if (!priceRuleResponse.ok) {
      const errorText = await priceRuleResponse.text();
      console.error('Shopify price rule error:', errorText);
      await releaseReward();
      throw new Error(`Failed to create price rule: ${errorText}`);
    }

    const { price_rule } = await priceRuleResponse.json();

    // Create discount code
    const discountCodeData = {
      discount_code: {
        code: discountCode,
        usage_count: 0,
      },
    };

    const discountResponse = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/price_rules/${price_rule.id}/discount_codes.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': Deno.env.get('SHOPIFY_ACCESS_TOKEN') ?? '',
        },
        body: JSON.stringify(discountCodeData),
      }
    );

    if (!discountResponse.ok) {
      const errorText = await discountResponse.text();
      console.error('Shopify discount code error:', errorText);
      await releaseReward();
      throw new Error(`Failed to create discount code: ${errorText}`);
    }

    const { discount_code } = await discountResponse.json();

    console.log('Successfully created Shopify discount:', discountCode);

    return new Response(
      JSON.stringify({
        discountCode: discount_code.code,
        priceRuleId: price_rule.id,
        discountCodeId: discount_code.id,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in create-referral-discount:', error);
    return new Response(
      JSON.stringify({ error: 'Could not create the discount' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
