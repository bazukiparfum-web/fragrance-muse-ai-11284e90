import { describe, expect, it } from 'vitest';
import { cartRejectionMessage } from './cartAcceptance';

describe('Shopify cart acceptance', () => {
  it('rejects Shopify sold-out warnings instead of reporting a successful add', () => {
    expect(cartRejectionMessage([{ code: 'MERCHANDISE_OUT_OF_STOCK', message: "The product 'Bazuki Car Aroma Diffuser' is already sold out." }], 0)).toBe("The product 'Bazuki Car Aroma Diffuser' is already sold out.");
  });
  it('rejects a zero-quantity line even without a warning', () => {
    expect(cartRejectionMessage([], 0)).toBe('Shopify could not add this product because it is unavailable.');
  });
  it('accepts a positive quantity with no warnings', () => {
    expect(cartRejectionMessage([], 1)).toBeNull();
  });
  it('reports quantity adjustment warnings rather than displaying the requested quantity as accepted', () => {
    expect(cartRejectionMessage([{ code: 'MERCHANDISE_NOT_ENOUGH_STOCK', message: 'Only one is available.' }], 1)).toBe('Only one is available.');
  });
});