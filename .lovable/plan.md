# Razorpay Magic Checkout on the existing cart

## What customers will see

- The cart drawer looks the same. Only what happens after pressing Checkout changes.
- When Magic Checkout is on (or the visitor opened the site with `?magic_test=1`), pressing Checkout shows a loader on the button and opens the Razorpay Magic Checkout window on top of the site.
- Closing that window re-enables the button and keeps the cart as it was.
- If anything goes wrong before payment, the customer is sent to the normal Shopify checkout for the same cart.
- After a successful payment, the cart is cleared and the customer lands on the Shopify order status page.
- If payment went through but the order confirmation step fails, the customer sees "Payment received, we are confirming your order" with the payment ID and a Retry button. That screen never sends them to Shopify checkout, so they cannot pay twice.
- When Magic Checkout is off and there is no test flag, everything behaves exactly as it does today.

## What stays as it is

- Cart design, cart storage and the Shopify checkout link (kept as the fallback).
- The temporary pause for car and room fresheners: carts holding them still cannot check out by either route. Lifting that pause remains the separate one-line switch it is today.
- The WhatsApp opt-in save on Checkout click.
- Existing order handling: Magic Checkout creates a normal Shopify order, so the current order webhook, production queue and admin order list keep working unchanged.

## Build order

1. Database: a private `magic_orders` list (Razorpay order ID, cart ID, status, payment ID, Shopify order ID, order status link, saved completion result, timestamps). Row-level security on with no policies, and no grants to public roles, so only backend functions can read or write it.
2. Backend setting `MAGIC_CHECKOUT_ENABLED`, stored as `false`.
3. Secure form asking for `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (neither exists in the project today).
4. Shared backend helpers, then the three backend functions below.
5. Frontend: Magic Checkout loader, checkout hook, cart drawer wiring, "confirming your order" screen.
6. Tests and checks, then the hand-over list of changed files and what you must configure.

## Backend functions

`magic-config` (small, public, read-only)
- Returns whether Magic Checkout is enabled and the public key ID. Nothing else.
- Needed so the cart can decide instantly on click, without losing the browser's permission to open Shopify checkout in a new tab.

`magic-create-order`
- Input: Shopify cart ID, the test flag, optional UTM and analytics values. All validated; anything else rejected with a 400.
- Refuses unless the setting is on or the test flag is sent.
- Fetches the cart from Shopify on the server (lines, quantities, line attributes, cart note and attributes, product and variant IDs). Browser-sent items and prices are never used.
- Refuses carts that hold a paused freshener, mirroring the cart's own rule.
- Builds `cart` with token (text after `gid://shopify/Cart/`, keeping `?key=...`), note, attributes, item_count and items `{ id, quantity, product_id, variant_id, properties }`, with GIDs converted to integer IDs and the variant ID used as `id`.
- Calls Razorpay `magic/checkout/shopify`, then `magic/order/shopify`, saves the row with status `created`, and returns only `order_id` and the public key ID.

`magic-complete-order`
- Input: `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature`, validated.
- Looks up the order in `magic_orders`; unknown orders are rejected.
- If already completed, returns the saved result without calling Razorpay again.
- Verifies the HMAC-SHA256 signature of `order_id|payment_id` with the key secret, using the order ID from our database, compared in constant time.
- Fetches the payment from Razorpay with Basic Auth, checks its `order_id` matches, and requires `captured` for prepaid payments.
- COD is isolated in one function with a TODO that currently rejects it, until Razorpay confirms the expected status. This also fits the current "no COD" rule.
- Claims the row with a conditional status update (`created` to `completing`) so two simultaneous calls cannot both complete it, calls `1cc/shopify/complete`, saves the Shopify order ID, status and `order_status_url`, and returns `order_status_url`.

Shared rules for all three
- CORS limited to the production domains, the published address and the preview addresses; other origins get no CORS headers.
- Errors logged with status codes and Razorpay error codes only: no secrets, no names, phones, emails or addresses.

## Frontend

- `magic-checkout.js` loaded once, on first need, with a single shared promise.
- `?magic_test=1` remembered in session storage for the browser session.
- A `useMagicCheckout` hook owns the flow: create order, open `new window.Razorpay({ key, name: "Bazuki Perfumes", order_id, show_coupons: true, handler, modal.ondismiss, theme colour as HEX })`, complete order, clear cart, redirect.
- The cart drawer's Checkout button picks Magic or Shopify from the cached `magic-config` answer; the existing Shopify launch code is reused untouched for the fallback.
- Pre-payment failure after the async call: same-tab redirect to the Shopify `checkoutUrl`, and inside the editor preview (where redirects are blocked) the existing "open checkout" manual link.
- Post-payment failure: a blocking dialog with the payment ID and a Retry that only calls `magic-complete-order`. The payment details are also kept in session storage so a page refresh still shows this screen instead of an open cart.

## Points where the brief meets the current code

- Coupon prefill: the cart has no coupon field today, so `prefill.coupon_code` has nothing to send. It will be wired to read a coupon if one is ever applied, and `show_coupons: true` lets customers enter one inside Magic Checkout.
- Purchase events: the site sends no Meta or GA4 purchase event today (it stops at "checkout started"). This work adds none, so nothing can fire twice. "Checkout started" fires once per Checkout click, whichever route is taken.
- Order confirmation page: Magic orders end on Shopify's order status page, as the brief asks, not on the site's own confirmation page.

## Checks

- Unit tests: cart token extraction (keeps `?key=`), GID to integer conversion, signature verification (valid, tampered, wrong order), the enabled/test-flag decision, and "never fall back to Shopify after payment".
- Backend function calls with invalid input, unknown order, bad signature and a repeated completion.
- Browser check of the cart at phone and desktop widths with the flag off (unchanged Shopify behaviour) and with `?magic_test=1`.
- A real payment cannot be made from here; an end-to-end paid test needs you, with Razorpay test or live keys.

## What you will need to configure

- Enter the Razorpay key ID and key secret in the secure form when it appears.
- Have Magic Checkout enabled on the Razorpay account and linked to the Shopify store (done in Razorpay's dashboard and Shopify app).
- Test on the live site with `?magic_test=1`, then ask for `MAGIC_CHECKOUT_ENABLED` to be switched to true.
- Publish, since none of this is live until then.

## Technical details

- New: `supabase/functions/_shared/magicCheckout.ts` (CORS allow-list, Razorpay fetch, cart mapping, signature check), `supabase/functions/magic-config`, `magic-create-order`, `magic-complete-order`, `src/lib/magicCheckout.ts`, `src/hooks/useMagicCheckout.ts`, `src/components/cart/MagicPaymentPending.tsx`, tests beside them.
- Changed: `src/components/cart/BazukiCartDrawer.tsx` (button wiring only), `supabase/config.toml` (function entries).
- Server cart fetch uses the Storefront API with the existing `SHOPIFY_STOREFRONT_ACCESS_TOKEN` and `SHOPIFY_STORE_DOMAIN`.
- Razorpay is called directly with the two project secrets, as the brief specifies, rather than through the Razorpay connector, because signature verification needs the key secret in the function.
- `magic_orders.razorpay_order_id` is unique; status values: `created`, `completing`, `completed`, `failed`.
