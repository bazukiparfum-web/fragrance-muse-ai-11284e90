import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { z } from 'zod';
import { describe, it, expect, vi } from 'vitest';
import * as rules from '../../supabase/functions/_shared/adsDashboard';
import { linkedCreativeFiles } from '../../supabase/functions/ads-dashboard/creativeFiles';
const executable = ts.transpileModule(readFileSync('supabase/functions/ads-dashboard/index.ts','utf8').replace(/^import .*;\r?\n/gm,''), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
function fixture(id: string | null, cached: any = null, fail = false) {
  const transport = vi.fn(async (url: URL) => {
    if (fail) return new Response('provider unavailable', { status: 503 });
    const path = url.pathname;
    if (path.endsWith('/insights')) return Response.json({ data: [{ campaign_id: rules.ADS_CAMPAIGNS[0], date_start: '2026-12-31', impressions: '11595', inline_link_clicks: '184', clicks: '228', spend: '213.06', actions: [{ action_type: 'landing_page_view', value: '126' }] }] });
    if (path.endsWith('/adsets')) return Response.json({ data: [{ optimization_goal: 'LANDING_PAGE_VIEWS' }] });
    if (path.endsWith('/ads')) return Response.json({ data: [{ id: linkedCreativeFiles.files[0].adId, name: 'Aqua', effective_status: 'ACTIVE', creative: { title: 'Bazuki Aqua Car Perfume' } }] });
    if (path.endsWith(`act_${rules.ADS_ACCOUNT_ID}`)) return Response.json({ name: 'Bazuki', currency: 'INR', timezone_name: 'Asia/Kolkata' });
    return Response.json({ id: path.split('/').pop(), name: 'Campaign', effective_status: 'ACTIVE', objective: 'OUTCOME_TRAFFIC' });
  });
  const database = vi.fn(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: cached }) }) }), upsert: async () => ({ error: null }) }));
  let handler!: (request: Request) => Promise<Response>;
  runInNewContext(executable, { ...rules, linkedCreativeFiles, z, createClient: () => ({ auth: { getUser: async () => ({ data: { user: id ? { id } : null } }) }, from: database }), corsHeaders: {}, Request, Response, URL, Date, AbortSignal, fetch: transport, console: { error: vi.fn() }, Deno: { serve: (fn: typeof handler) => handler = fn, env: { get: () => 'local-fixture' } } });
  const request = (scope: any = { start:'2026-12-24',end:'2026-12-31',campaign:'all' }, token = true) => handler(new Request('https://local.invalid', { method: 'POST', headers: token ? { Authorization:'Bearer local-fixture' } : {}, body: JSON.stringify(scope) }));
  return { request, transport, database };
}
describe('actual ads reporting handler', () => {
  it('returns linked private files and current creatives for the freshener campaign only', async () => {
    const f = fixture(rules.ADS_OWNER_ID);
    const data = await (await f.request({ start: '2026-12-24', end: '2026-12-31', campaign: rules.ADS_CAMPAIGNS[0] })).json();
    expect(data.creativeCollections[0].files).toHaveLength(3);
    expect(data.creativeCollections[0].collectionId).toBe('collection_01mb6aav88etfsspzt6j7t9ygx');
    expect(data.creativeCollections[0].copy).toContain('Bazuki Car Fresheners - Gujarat Tier 2 - Traffic');
    expect(data.ads[0].creative.title).toBe('Bazuki Aqua Car Perfume');
    const other = await (await f.request({ start: '2026-12-24', end: '2026-12-31', campaign: rules.ADS_CAMPAIGNS[1] })).json();
    expect(other.creativeCollections).toEqual([]);
  });
  it('rejects signed-out requests before reading cache or contacting Meta', async () => {
    const f=fixture(null); expect((await f.request(undefined,false)).status).toBe(401); expect(f.database).not.toHaveBeenCalled(); expect(f.transport).not.toHaveBeenCalled();
  });
  it('rejects other admins and ordinary accounts even when a report is cached', async () => {
    for (const id of ['other-admin','ordinary-user']) { const f=fixture(id,{ report:{private:true} }); expect((await f.request()).status).toBe(403); expect(f.database).not.toHaveBeenCalled(); expect(f.transport).not.toHaveBeenCalled(); }
  });
  it('rejects unauthorized campaign scopes before any provider call', async () => {
    const f=fixture(rules.ADS_OWNER_ID); expect((await f.request({start:'2026-12-24',end:'2026-12-31',campaign:'foreign'})).status).toBe(400); expect(f.transport).not.toHaveBeenCalled();
  });
  it('returns live scope-specific reports for the owner', async () => {
    const f=fixture(rules.ADS_OWNER_ID); const response=await f.request(); const data=await response.json(); expect(response.status).toBe(200); expect(data.totals.linkClicks).toBe(184); expect(data.totals.purchases).toBeNull(); expect(data.daily).toHaveLength(8);
  });
  it('reuses fresh cache without provider requests', async () => {
    const f=fixture(rules.ADS_OWNER_ID,{report:{totals:{linkClicks:184}},fetched_at:new Date().toISOString()}); expect((await (await f.request()).json()).cached).toBe(true); expect(f.transport).not.toHaveBeenCalled();
  });
  it('preserves old reports with a stale warning when the provider fails', async () => {
    const f=fixture(rules.ADS_OWNER_ID,{report:{totals:{linkClicks:184},warnings:[]},fetched_at:'2020-01-01'},true); const data=await (await f.request()).json(); expect(data.stale).toBe(true); expect(data.totals.linkClicks).toBe(184); expect(data.warnings.join(' ')).toContain('503');
  });
  it('reports provider failure as unavailable, never zero performance', async () => {
    const f=fixture(rules.ADS_OWNER_ID,null,true); const response=await f.request(); expect(response.status).toBe(502); expect((await response.json()).error).toContain('503');
  });
});
