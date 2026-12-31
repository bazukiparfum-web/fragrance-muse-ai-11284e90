import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { ADS_ACCOUNT_ID, ADS_CAMPAIGNS, isAdsOwner, validReportScope, reportMetrics, totalMetrics } from '../_shared/adsDashboard.ts';
import { linkedCreativeFiles } from './creativeFiles.ts';
const headers = { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });
const schema = z.object({ start: z.string(), end: z.string(), campaign: z.string().default('all') }).strict().refine(x => validReportScope(x.start, x.end, x.campaign), 'Choose valid dates (up to 93 days) and a project campaign.');
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return reply({ error: 'Sign in required' }, 401);
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return reply({ error: 'Sign in required' }, 401);
  if (!isAdsOwner(user.id)) return reply({ error: 'This report is private to the owner.' }, 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply({ error: 'Invalid report filters', details: parsed.error.flatten() }, 400);
  const { start, end, campaign } = parsed.data;
  const ids = campaign === 'all' ? [...ADS_CAMPAIGNS] : [campaign];
  const key = JSON.stringify([start, end, campaign, 'v2']);
  const creativeCollections = campaign === 'all' || campaign === linkedCreativeFiles.campaignId ? [linkedCreativeFiles] : [];
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cached } = await admin.from('ads_report_caches').select('report,fetched_at').eq('scope_key', key).maybeSingle();
  if (cached && Date.now() - Date.parse(cached.fetched_at) < 900000) return reply({ ...cached.report, creativeCollections, cached: true });
  const warnings: string[] = [];
  try {
    const apiKey = Deno.env.get('META_ADS_API_KEY'), gatewayKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey || !gatewayKey) throw new Error('Meta connection is not available. Check the project connection.');
    const get = async (path: string, params: Record<string, any> = {}) => {
      const url = new URL(`https://connector-gateway.lovable.dev/meta_ads/v26.0/${path}`);
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, typeof v === 'string' ? v : JSON.stringify(v));
      const response = await fetch(url, { headers: { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': apiKey }, signal: AbortSignal.timeout(20000) });
      if (!response.ok) {
        const body = await response.text();
        console.error(`Meta reporting failed [${response.status}]: ${body}`);
        throw new Error(`Meta report unavailable (HTTP ${response.status}). Try again later; previous data is preserved.`);
      }
      return response.json();
    };
    const list = async (path: string, params: Record<string, any>) => {
      const rows: any[] = []; let after: string | undefined;
      for (let page = 0; page < 10; page++) {
        const result = await get(path, { ...params, limit: '100', ...(after ? { after } : {}) });
        rows.push(...(result.data ?? []));
        if (!result.paging?.next) return rows;
        after = result.paging?.cursors?.after;
        if (!after) break;
      }
      warnings.push('Reporting coverage is partial: the pagination limit was reached.');
      return rows;
    };
    const account = await get(`act_${ADS_ACCOUNT_ID}`, { fields: 'id,name,currency,timezone_name' });
    const campaigns = [];
    for (const id of ids) {
      const meta = await get(id, { fields: 'id,name,objective,status,effective_status' });
      const adsets = await list(`${id}/adsets`, { fields: 'id,name,optimization_goal,promoted_object,attribution_spec' });
      campaigns.push({ ...meta, goals: [...new Set(adsets.map((a: any) => a.optimization_goal))], attribution: adsets.map((a: any) => a.attribution_spec ?? null) });
    }
    const fields = 'campaign_id,campaign_name,impressions,clicks,inline_link_clicks,spend,actions,action_values';
    const params = { fields, level: 'campaign', time_range: { since: start, until: end }, filtering: [{ field: 'campaign.id', operator: 'IN', value: ids }] };
    const insightRows = await list(`act_${ADS_ACCOUNT_ID}/insights`, params);
    const daily = await list(`act_${ADS_ACCOUNT_ID}/insights`, { ...params, time_increment: '1' });
    const reportCampaigns = campaigns.map(c => ({ ...c, metrics: reportMetrics(insightRows.find((r: any) => r.campaign_id === c.id)) }));
    let ads: any[] = [];
    if (campaign !== 'all') {
      try {
        const inventory = await list(`${campaign}/ads`, { fields: 'id,name,effective_status,creative{id,title,body,object_story_spec,asset_feed_spec}' });
        const adRows = await list(`${campaign}/insights`, { fields: 'ad_id,ad_name,impressions,clicks,inline_link_clicks,spend,actions,action_values', level: 'ad', time_range: { since: start, until: end } });
        ads = inventory.map(a => ({ ...a, metrics: reportMetrics(adRows.find(r => r.ad_id === a.id)) }));
      } catch (e) { warnings.push(`Ad breakdown unavailable: ${(e as Error).message}`); }
    }
    const trend = [];
    for (let day = Date.parse(start); day <= Date.parse(end); day += 86400000) {
      const date = new Date(day).toISOString().slice(0, 10);
      trend.push({ date, ...totalMetrics(daily.filter(r => r.date_start === date).map(reportMetrics)) });
    }
    if (campaigns.some(c => c.attribution.some((a: any) => !a))) warnings.push('Meta did not return all attribution settings. Do not compare these reports to website visits as a deduplicated funnel.');
    const report = { account, start, end, campaigns: reportCampaigns, totals: totalMetrics(reportCampaigns.map(c => c.metrics)), daily: trend, ads, warnings, fetchedAt: new Date().toISOString(), stale: false };
    const { error: saveError } = await admin.from('ads_report_caches').upsert({ scope_key: key, report, fetched_at: report.fetchedAt });
    if (saveError) report.warnings.push('The report loaded but could not be cached.');
    return reply({ ...report, creativeCollections });
  } catch (e) {
    const error = (e as Error).message || 'Report unavailable';
    if (cached) return reply({ ...cached.report, creativeCollections, stale: true, warnings: [...(cached.report.warnings ?? []), error] });
    return reply({ error }, 502);
  }
});
