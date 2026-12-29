/**
 * Temporary pause while online UPI/Card payments are being enabled.
 * true  = car fresheners and room fresheners can be added to the cart, but checkout is closed
 *         and replaced by "Notify me when UPI is live". No COD.
 * false = normal checkout for every product.
 * This is the single value to flip when UPI is ready.
 */
export const PRE_UPI_MODE = true;

export const PRE_UPI_NOTICE =
  "UPI & Card payments opening soon — browse the collection & get notified first. No COD orders.";
