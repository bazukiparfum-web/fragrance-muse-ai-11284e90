import { describe, it, expect } from 'vitest';
import { ADS_OWNER_ID, ADS_CAMPAIGNS, isAdsOwner, validReportScope, reportMetrics, totalMetrics, ratio } from '../../supabase/functions/_shared/adsDashboard';
describe('private ads reporting rules', () => {
  it('allows only the chosen owner, not another admin or signed-out user', () => {
    expect(isAdsOwner(ADS_OWNER_ID)).toBe(true);
    expect(isAdsOwner('other-admin')).toBe(false);
    expect(isAdsOwner(null)).toBe(false);
  });
  it('limits requests to the project campaigns and valid bounded dates', () => {
    expect(validReportScope('2026-12-24', '2026-12-31', ADS_CAMPAIGNS[0])).toBe(true);
    expect(validReportScope('2026-12-24', '2026-12-31', 'another-campaign')).toBe(false);
    expect(validReportScope('2026-12-31', '2026-12-24', 'all')).toBe(false);
    expect(validReportScope('2026-02-30', '2026-03-01', 'all')).toBe(false);
    expect(validReportScope('2026-01-01', '2026-12-31', 'all')).toBe(false);
  });
  it('keeps all clicks distinct from destination clicks and computes rates correctly', () => {
    const m = reportMetrics({ clicks: '228', inline_link_clicks: '184', impressions: '11595', spend: '213.06' });
    expect(m.clicks).toBe(228); expect(m.linkClicks).toBe(184);
    expect(ratio(m.spend, m.linkClicks)).toBeCloseTo(1.15793478);
    expect(ratio(10, 0)).toBeNull();
  });
  it('does not invent zero purchases from missing actions', () => {
    expect(reportMetrics().purchases).toBeNull();
    expect(reportMetrics({ actions: [{ action_type: 'purchase', value: '0' }] }).purchases).toBe(0);
  });
  it('does not add overlapping actions and matches value to the same purchase action', () => {
    const m = reportMetrics({ actions: [{ action_type: 'landing_page_view', value: '126' }, { action_type: 'omni_landing_page_view', value: '126' }, { action_type: 'offsite_conversion.fb_pixel_purchase', value: '2' }, { action_type: 'omni_purchase', value: '2' }], action_values: [{ action_type: 'offsite_conversion.fb_pixel_purchase', value: '8496' }, { action_type: 'omni_purchase', value: '8496' }] });
    expect(m.landingViews).toBe(126); expect(m.purchases).toBe(2); expect(m.revenue).toBe(8496);
  });
  it('keeps incomplete outcome totals unavailable rather than treating unknown as zero', () => {
    const rows = [reportMetrics({ impressions: '100', actions: [{ action_type: 'purchase', value: '2' }] }), reportMetrics({ impressions: '50' })];
    expect(totalMetrics(rows).impressions).toBe(150); expect(totalMetrics(rows).purchases).toBeNull();
  });
});
