import { describe, it, expect } from 'vitest';
import { unpaidGiftCardState } from '../../supabase/functions/purchase-gift-card/rules';
import { referralDiscountAmount } from '../../supabase/functions/create-referral-discount/rules';
import { safeFormulaResults } from '../../supabase/functions/_shared/quizEmailData';

describe('earned referral discounts', () => {
  it('does not give pending rewards a discount', () => {
    expect(referralDiscountAmount('pending', 100)).toBe(0);
  });
  it('caps earned discounts at the programme amount', () => {
    expect(referralDiscountAmount('completed', 99999)).toBe(100);
    expect(referralDiscountAmount('completed', 100)).toBe(100);
    expect(referralDiscountAmount('completed', -1)).toBe(0);
  });
});

describe('visitor-written quiz data in branded emails', () => {
  it('only carries short plain names and notes, never injected fields', () => {
    const results = safeFormulaResults([{ name: 'Rose <script>', email: 'attacker@example.com',
      href: 'https://attacker.example', matchScore: 999, top_notes: ['Rose'] }]);
    expect(results[0].fragrance_name).toBe('Rose script');
    expect(results[0].match_percentage).toBe(100);
    expect(results[0]).not.toHaveProperty('href');
    expect(results[0]).not.toHaveProperty('email');
  });
});

 it('unpaid gift card requests have no spendable balance', () => {
   expect(unpaidGiftCardState()).toEqual({ status: 'pending_payment', balance_inr: 0 });
 });
