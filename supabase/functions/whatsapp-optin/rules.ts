// A visitor may add a WhatsApp note to an order only when the number they
// give is already on that order. An order number alone proves nothing:
// order numbers are sequential and easy to guess.
const lastTen = (v: unknown) => (typeof v === 'string' ? v.replace(/\D/g, '').slice(-10) : '');

export function orderHasPhone(order: unknown, phone: string): boolean {
  const o = (order ?? {}) as Record<string, any>;
  const wanted = lastTen(phone);
  if (wanted.length !== 10) return false;
  return [o.phone, o.customer?.phone, o.shipping_address?.phone, o.billing_address?.phone]
    .some((p) => lastTen(p) === wanted);
}
