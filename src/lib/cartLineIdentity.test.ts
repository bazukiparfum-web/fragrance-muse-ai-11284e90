import { describe, it, expect } from 'vitest';
import { matchingCartLine } from './cartLineIdentity';
describe('cart combo identity', () => {
  const attrs = (value: string) => [{ key: 'Complimentary fragrance kit', value }];
  const lines = ['Coffee kit', 'Oud kit'].map((value, index) => ({ node: { id: `line-${index}`, merchandise: { id: 'diffuser' }, attributes: attrs(value) } }));
  it('keeps two different kits on the same diffuser variant separate regardless of return order', () => {
    expect(matchingCartLine(lines, 'diffuser', attrs('Coffee kit'))?.node.id).toBe('line-0');
    expect(matchingCartLine([...lines].reverse(), 'diffuser', attrs('Oud kit'))?.node.id).toBe('line-1');
  });
  it('does not assign the other kit line when no exact match exists', () => {
    expect(matchingCartLine(lines, 'diffuser', attrs('Peach kit'))).toBeUndefined();
    expect(matchingCartLine(lines, 'other', attrs('Coffee kit'))).toBeUndefined();
  });
  it('preserves products with no extra properties', () => {
    expect(matchingCartLine([{node: {id:'plain', merchandise: {id:'perfume'}}}], 'perfume')?.node.id).toBe('plain');
  });
});
