import { describe, it, expect } from 'vitest';
import { unpaidGiftCardState } from '../../supabase/functions/purchase-gift-card/rules';
import { referralDiscountAmount } from '../../supabase/functions/create-referral-discount/rules';
import { buildQuizAnalytics, safeGroups } from '../../supabase/functions/get-quiz-analytics/rules';
import { normalizeOrderNumber } from '../../supabase/functions/_shared/whatsappOptin';
import { orderHasPhone } from '../../supabase/functions/whatsapp-optin/rules';
import { checkCode, hasLiveCodeForSession } from '../../supabase/functions/quiz-session-api/rules';
import { safeFormulaResults, safeRecipient, verifiedRecipient } from '../../supabase/functions/_shared/quizEmailData';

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

describe('public quiz comparison statistics', () => {
  it('hides a chart built from fewer than 20 answers', () => {
    expect(safeGroups({ Female: 12, Male: 7 })).toEqual([]);
  });
  it('hides any group of fewer than 10 people and rounds the rest', () => {
    expect(safeGroups({ '25-34': 23, '35-44': 12, '65+': 3 })).toEqual([
      { name: '25-34', count: 25, percentage: 61 },
      { name: '35-44', count: 10, percentage: 32 },
    ]);
  });
  it('publishes nothing when only a few customers have answered', () => {
    const few = Array.from({ length: 3 }, () => ({ gender: 'Female', colorHue: 10, personalityTraits: { shy: 9 } }));
    const out = buildQuizAnalytics(few, { personalityTraits: { shy: 2 } });
    expect(out.totalResponses).toBe(0);
    expect(out.personalityTraits).toEqual([]);
    expect(out.colorDistribution).toEqual([]);
    expect(out.demographics).toEqual({ ageRanges: [], genders: [], settings: [] });
  });
  it('shows averages once 20 customers have answered', () => {
    const many = Array.from({ length: 24 }, (_, i) => ({ personalityTraits: { shy: i < 12 ? 4 : 6 } }));
    const out = buildQuizAnalytics(many, { personalityTraits: { shy: 9 } });
    expect(out.totalResponses).toBe(20);
    expect(out.personalityTraits).toEqual([{ trait: 'Shy', average: 5, yourValue: 9 }]);
  });
});

describe('WhatsApp notes on Shopify orders', () => {
  const order = { shipping_address: { phone: '098765 43210' }, customer: { phone: null } };
  it('allows a note when the number is already on the order', () => {
    expect(orderHasPhone(order, '+919876543210')).toBe(true);
  });
  it('refuses a number that is not on the order', () => {
    expect(orderHasPhone(order, '+919999999999')).toBe(false);
    expect(orderHasPhone({}, '+919876543210')).toBe(false);
    expect(orderHasPhone({ phone: '' }, '')).toBe(false);
  });
});

describe('quiz email recipients', () => {
  it('accepts one plain address', () => {
    expect(safeRecipient(' Aanya@Example.com ')).toBe('aanya@example.com');
  });
  it('refuses lists, display names and header tricks', () => {
    expect(safeRecipient('a@x.com, b@y.com')).toBeNull();
    expect(safeRecipient('Bazuki <a@x.com>')).toBeNull();
    expect(safeRecipient('a@x.com\nBcc: b@y.com')).toBeNull();
    expect(safeRecipient('not-an-email')).toBeNull();
    expect(safeRecipient(null)).toBeNull();
  });
});

describe('quiz email code requests', () => {
  it('lets the same session reuse its live code after a reload', () => {
    expect(hasLiveCodeForSession([{ id: 'session-1' }], 'session-1')).toBe(true);
    expect(hasLiveCodeForSession([{ id: 'session-2' }, { id: 'session-1' }], 'session-1')).toBe(true);
  });
  it('does not treat another session\'s live code as this session\'s code', () => {
    expect(hasLiveCodeForSession([{ id: 'session-2' }], 'session-1')).toBe(false);
    expect(hasLiveCodeForSession(null, 'session-1')).toBe(false);
  });
});

describe('quiz emails only go to confirmed addresses', () => {
  it('never mails an address that was only typed in', () => {
    expect(verifiedRecipient({ email: 'a@example.com', email_verified_at: null })).toBeNull();
    expect(verifiedRecipient({ email: 'a@example.com' })).toBeNull();
  });
  it('mails an address once its owner confirmed it', () => {
    expect(verifiedRecipient({ email: 'A@Example.com', email_verified_at: '2026-12-31T00:00:00Z' })).toBe('a@example.com');
  });
  const now = new Date('2026-12-31T10:00:00Z');
  const stored = { pending_email: 'a@example.com', email_code_hash: 'h', email_code_expires_at: '2026-12-31T10:10:00Z', email_code_attempts: 0 };
  it('accepts only the right code', () => {
    expect(checkCode(stored, 'h', now)).toBe('ok');
    expect(checkCode(stored, 'x', now)).toBe('wrong');
    expect(checkCode(null, 'h', now)).toBe('none');
  });
  it('rejects the right code after 15 minutes or 5 wrong tries', () => {
    expect(checkCode({ ...stored, email_code_expires_at: '2026-12-31T09:59:00Z' }, 'h', now)).toBe('expired');
    expect(checkCode({ ...stored, email_code_attempts: 5 }, 'h', now)).toBe('locked');
  });
});

describe('WhatsApp order-number keys', () => {
  it('treats a hash-prefixed and plain order number as the same order', () => {
    expect(normalizeOrderNumber('#1234')).toBe('1234');
    expect(normalizeOrderNumber('1234')).toBe('1234');
    expect(normalizeOrderNumber('#TEST-123')).toBe('TEST-123');
  });
});
