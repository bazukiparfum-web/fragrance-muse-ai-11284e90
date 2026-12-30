// A request is not a payment. Only confirmed payment may activate a card.
export function unpaidGiftCardState() {
  return { status: 'pending_payment' as const, balance_inr: 0 };
}
