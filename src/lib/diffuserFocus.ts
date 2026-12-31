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
