import { isDiffuserProduct } from "./shopify";

/** Ad landing links add `only=1` so visitors see just the advertised diffuser. */
export function shownDiffusers<T extends { node: { handle: string } }>(all: T[], handle: string | null, only: boolean): T[] {
  if (!only || !handle) return all;
  const match = all.filter((d) => d.node.handle === handle);
  return match.length ? match : all;
}

/** Display-only offer; Razorpay applies the coupon to the actual checkout. */
export function carDiffuserOffer(handle: string | undefined, price: number) {
  if (handle !== "bazuki-car-aroma-diffuser") return null;
  const saving = Math.round(price * 0.2 * 100) / 100;
  return { saving, afterCode: Math.round((price - saving) * 100) / 100 };
}

/** Perfume personalisation must not attach engraving or fees to diffusers. */
export function allowsProductEngraving(product: { tags?: string[] }): boolean {
  return !isDiffuserProduct(product);
}

export const KIT_FRAGRANCES = ["Musk", "Aurora", "Atlanta", "Palladium", "Oud", "Coffee", "Peach", "Arabian Tonka", "Tangerine"] as const;
export const DEFAULT_KIT_FRAGRANCES = KIT_FRAGRANCES.slice(0, 5);
export const KIT_ATTRIBUTE = "Complimentary fragrance kit";

export function isValidFragranceKit(selected: readonly string[]): boolean {
  return selected.length === 5 && new Set(selected).size === 5
    && selected.every((name) => KIT_FRAGRANCES.some((fragrance) => fragrance === name));
}

export function toggleKitFragrance(selected: string[], name: string): string[] {
  if (!KIT_FRAGRANCES.some((fragrance) => fragrance === name)) return selected;
  if (selected.includes(name)) return selected.filter((fragrance) => fragrance !== name);
  return selected.length < 5 ? [...selected, name] : selected;
}

export function fragranceKitAttributes(handle: string | undefined, selected: readonly string[]) {
  if (handle !== "bazuki-car-aroma-diffuser" || !isValidFragranceKit(selected)) return [];
  // Stable catalog order lets identical combos merge, regardless of click order.
  return [{ key: KIT_ATTRIBUTE, value: `${KIT_FRAGRANCES.filter((name) => selected.includes(name)).join(", ")} · 15 ml each` }];
}
