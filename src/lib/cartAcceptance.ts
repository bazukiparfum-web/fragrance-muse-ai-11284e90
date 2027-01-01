type Warning = { code?: string; message?: string };

export function cartRejectionMessage(warnings: Warning[] = [], quantity?: number): string | null {
  const stock = warnings.find((w) => w.code === 'MERCHANDISE_OUT_OF_STOCK');
  if (stock) return stock.message || 'This product is sold out in Shopify. Please try again when stock is available.';
  if (warnings.length) return warnings[0].message || 'Shopify could not add the requested quantity.';
  if (quantity !== undefined && quantity <= 0) return 'Shopify could not add this product because it is unavailable.';
  return null;
}