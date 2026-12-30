/**
 * Temporary pause while online UPI/Card payments are being enabled.
 * The value lives in the backend's shared folder so the website and the
 * Magic Checkout backend always agree: flip it there.
 */
export { PRE_UPI_MODE } from "../../supabase/functions/_shared/storeMode";

export const PRE_UPI_NOTICE =
  "UPI & Card payments opening soon — browse the collection & get notified first. No COD orders.";
