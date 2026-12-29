export function calculateSavings(price: number, compareAt: number | undefined) {
  if (!Number.isFinite(price) || price <= 0 || !compareAt || !Number.isFinite(compareAt) || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function extractVerifiedNotes(description: string) {
  const match = description.match(/(?:^|[.\n])\s*(?:scent notes|fragrance notes|notes)\s*[:–-]\s*([^\n.]+)/i);
  return match ? match[1].split(/[,;•]/).map((note) => note.trim()).filter(Boolean).slice(0, 3) : [];
}

export const SCENT_FILTERS = ["All", "Fresh", "Floral", "Woody", "Sweet"] as const;
export type ScentFilter = typeof SCENT_FILTERS[number];

/** Only explicit Shopify family labels qualify; never infer composition from product names. */
export function getVerifiedFamilies(description: string, tags: string[] = []): ScentFilter[] {
  return SCENT_FILTERS.filter((family) => family !== "All" && (
    tags.some((tag) => [family.toLowerCase(), `family-${family.toLowerCase()}`, `scent-${family.toLowerCase()}`].includes(tag.toLowerCase())) ||
    new RegExp(`(?:scent family|fragrance family|scent type)\\s*[:–-]\\s*${family}\\b`, "i").test(description)
  ));
}

/** Ask Shopify's image CDN for a size that fits the slot instead of the full-size original. */
export function sizedImage(url: string, width: number) {
  if (!url || !url.includes("cdn.shopify.com")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
}
