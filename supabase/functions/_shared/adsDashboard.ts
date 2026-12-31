export const ADS_OWNER_ID = 'b468e007-3a3a-4a20-a9e4-e9406373b281';
export const ADS_ACCOUNT_ID = '1063534699056945';
export const ADS_CAMPAIGNS = ['120251507302750553', '120251507496200553'] as const;
export const isAdsOwner = (id?: string | null) => id === ADS_OWNER_ID;
export const validReportScope = (start: string, end: string, campaign: string) => {
  const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  if (!validDate(start) || !validDate(end)) return false;
  const days = (Date.parse(end) - Date.parse(start)) / 86400000;
  return days >= 0 && days <= 92 && (campaign === 'all' || ADS_CAMPAIGNS.includes(campaign as any));
};
export const ratio = (numerator: number | null, denominator: number | null) => numerator == null || !denominator ? null : numerator / denominator;
const n = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;
export function reportMetrics(row: any = {}) {
  const action = (aliases: string[]) => {
    for (const alias of aliases) {
      const match = row.actions?.find((a: any) => a.action_type === alias);
      if (match) return n(match.value);
    }
    return null;
  };
  const purchases = action(['offsite_conversion.fb_pixel_purchase', 'omni_purchase', 'purchase']);
  const purchaseType = ['offsite_conversion.fb_pixel_purchase', 'omni_purchase', 'purchase'].find(type => row.actions?.some((a: any) => a.action_type === type));
  const value = purchaseType && row.action_values?.find((a: any) => a.action_type === purchaseType);
  return {
    impressions: n(row.impressions), clicks: n(row.clicks), linkClicks: n(row.inline_link_clicks), spend: n(row.spend),
    landingViews: action(['landing_page_view', 'omni_landing_page_view']),
    carts: action(['offsite_conversion.fb_pixel_add_to_cart', 'omni_add_to_cart', 'add_to_cart']),
    checkouts: action(['offsite_conversion.fb_pixel_initiate_checkout', 'omni_initiated_checkout', 'initiate_checkout']),
    purchases, revenue: value ? n(value.value) : null,
  };
}
export type AdsMetrics = ReturnType<typeof reportMetrics>;
export function totalMetrics(rows: AdsMetrics[]): AdsMetrics {
  const result = reportMetrics();
  for (const key of Object.keys(result) as (keyof AdsMetrics)[]) {
    const values = rows.map(row => row[key]);
    result[key] = values.length && values.every(v => v != null) ? values.reduce((sum, v) => sum + (v ?? 0), 0) : ['impressions', 'clicks', 'linkClicks', 'spend'].includes(key) ? values.reduce((sum, v) => sum + (v ?? 0), 0) : null;
  }
  return result;
}
