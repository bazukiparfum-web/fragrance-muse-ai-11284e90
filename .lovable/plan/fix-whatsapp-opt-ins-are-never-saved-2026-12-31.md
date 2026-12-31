# Fix: WhatsApp opt-ins are never saved

## What is wrong (confirmed)

Project monitoring reports one open error: when a shopper gives a WhatsApp number in Your Cart or on the order confirmation page, the save fails every time.

Checked today against the live backend:

- The opt-in list is empty: zero opt-ins have ever been stored.
- The save asks the database to "update the existing entry for this cart / this order, or add a new one". The database can only do that when it has a plain uniqueness rule on the cart and on the order number. The two rules that exist are conditional ("unique only when filled in"), which the save cannot use, so every attempt is refused.
- In Your Cart the failure is silent: the save runs in the background and checkout still opens. On the order confirmation page the shopper sees "Failed to save".

Effect today: nobody is recorded as opted in, and no WhatsApp note reaches the Shopify order. Checkout and payment themselves are not blocked by this error.

## The fix

1. Replace the two conditional uniqueness rules on the opt-in list with plain ones (one opt-in per cart, one per order number). Empty values stay allowed any number of times, so nothing else changes. The list is empty and has no duplicates, so this is safe to apply.
2. Leave the save code's behaviour as it is; it starts working once the rules exist. Two small hardening edits in the same area:
   - Store the order number in one consistent form (without a leading "#") so the same order cannot end up as two entries.
   - When the cart opt-in is linked to its order after payment and an entry for that order already exists, merge into it instead of failing quietly.
3. Add a small test for the order-number form.

## Protecting the live shopping experience

- No change to Your Cart, the Secure Checkout button, Shopify checkout or Razorpay Magic Checkout. The cart save stays a background step that never delays or blocks checkout.
- The database change touches only the opt-in list, which is empty, so no customer data is rewritten.
- The preview and the published site share one backend, so the fix takes effect on the live site as soon as it is applied; no publish is needed for it.

## Checks after the change

1. Send a save for a test cart twice: the first adds an entry, the second updates the same entry instead of failing.
2. Send a save for a made-up order number: it is stored, and no Shopify order is touched because the number matches none.
3. In the browser: add a product, enter a number in Your Cart, press Secure Checkout, and confirm checkout still opens and the opt-in is stored. No payment placed.
4. Delete the test entries, run the test suite, and confirm no new errors in the save's logs.
5. Mark the monitoring finding fixed.

Not covered by these checks: the note landing on a real paid Shopify order, which needs a real order whose phone matches.

## Technical details

- Migration: `DROP INDEX whatsapp_optins_cart_id_uniq, whatsapp_optins_order_number_uniq;` then `ALTER TABLE public.whatsapp_optins ADD CONSTRAINT ... UNIQUE (cart_id)` and `UNIQUE (shopify_order_number)`. NULLs are distinct by default, so the partial predicates are not needed; PostgREST `on_conflict=cart_id` / `shopify_order_number` then resolves (currently error 42P10).
- `supabase/functions/whatsapp-optin/index.ts`: normalise `orderNumber` (strip leading `#`) before the upsert; `attachShopifyOrderNote` already re-adds it for the Shopify lookup.
- `supabase/functions/whatsapp-optin-reconcile/index.ts`: same normalisation; if a row with that order number already exists, update that row and delete the cart row rather than hitting the unique constraint.
- Normaliser goes in `supabase/functions/whatsapp-optin/rules.ts` (already Vitest-tested from `src/lib/selectedSecurityRules.test.ts`).
- Deploy `whatsapp-optin` and `whatsapp-optin-reconcile`; claim and resolve finding `error_log_finding_8279b3eab04c618976ed630ac947e482`.

## Outside this fix

- `whatsapp-optin` allows a shorter list of request headers than the project's saved rule for backend functions. It works today; say if you want it aligned.
