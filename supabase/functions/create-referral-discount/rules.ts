// Referral programme value is fixed, not controlled by a client-written row.
export function referralDiscountAmount(status: unknown, amount: unknown): number {
  if (status !== 'completed') return 0;
  const n = Number(amount);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 100) : 0;
}
