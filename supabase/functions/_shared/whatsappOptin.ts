// Canonical key shared by cart-to-order linking and order-confirmation saves.
export function normalizeOrderNumber(value: string): string {
  return value.replace(/^#/, "");
}
