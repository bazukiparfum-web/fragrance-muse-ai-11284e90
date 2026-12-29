# Pause car freshener orders until UPI is live

## Goal
Car fresheners and Room Fresheners stay fully browsable, and they can be added to the cart, but nobody can reach checkout with them. The checkout button becomes "Notify me when UPI is live", which collects a WhatsApp number or email. All other products keep working exactly as they do today.

## What visitors will see

1. Notice strip near the top of the car freshener and room freshener collection pages and each of their product pages:
   "UPI & Card payments opening soon — browse the collection & get notified first. No COD orders."
   The strip includes a "Notify me" link that opens the same form as the cart.
2. Buying buttons on the pages stay as they are:
   - "Add to cart", colour choice and the quantity picker keep working on cards, product pages and the sticky bar
   - "View Cart" in the phone bottom bar still opens the cart
   - The "Shop Now" button keeps scrolling to the collection
3. A small pop-up form, opened from the cart or the notice strip:
   - One field for WhatsApp number or email, with a clear error message when neither is valid
   - Shows the scents and bottle colours in the cart, when there are any
   - Confirmation message after saving; a repeat sign-up with the same contact is accepted without creating a duplicate
4. Unchanged: all 12 car fresheners and 16 room fresheners, photos, Black/White choice with sold-out states, prices from ₹199, struck MRP and savings badges. No invented notes, reviews, sizes or delivery promises.
5. Wording cleanup on car freshener pages:
   - Remove "COD available" and "Secure checkout" badges
   - Rewrite the shipping and "order different scents together" FAQs so they do not suggest checkout is open

## Cart
- Car fresheners and room fresheners can be added, changed and removed in the cart as usual.
- While the cart holds any car freshener or room freshener, the cart shows the notice and the checkout button is replaced by "Notify me when UPI is live". Checkout cannot be opened in any way.
- If the cart also holds other products, a short line explains that removing the fresheners lets the rest be checked out. Carts with only other products check out as usual.
- The checkout button label drops "COD" so the cart no longer advertises cash on delivery.

## Sign-ups
- Saved to a new, separate list, not the old launch waitlist, because that list still sends its "coming soon" follow-up emails.
- Shown in the admin Waitlist page as a second tab, newest first, with contact, the items in the cart, date, and a CSV download.
- Each sign-up also sends a plain notification email from Lovable to the project owner's Lovable sign-in address.
- No automatic WhatsApp or email is sent to the visitor.

## Tracking
- Consent banner, page views, product views and add-to-cart events stay as they are.
- A saved sign-up sends a "Lead" event to Meta with the products in the cart when there are any, only for visitors who allow advertising tracking.
- Checkout-start events do not fire for paused carts because checkout never opens. No purchase event, no campaigns, no spend.

## Checks before finishing
- Phone (375, 414), tablet (768) and desktop (1280+): no sideways scrolling, no "COD" text on car freshener pages or in the cart, no way to reach checkout with a car freshener or room freshener in the cart.
- Add a car freshener and a room freshener to the cart, confirm the checkout button is replaced, then submit the form once with a phone number and once with an email, confirm both are saved and appear in the admin tab, confirm the Lead event, then delete only those test entries.
- Confirm a cart with only another product (for example a diffuser) still reaches checkout (no order placed).
- Switch the pause off locally and confirm the normal checkout button returns, then switch it back on.

## Technical details
- Flag: `src/config/storeMode.ts` exporting `PRE_UPI_MODE = true`, the single value to flip when UPI is ready. All paused behaviour reads from it.
- New `src/components/store/NotifyMeDialog.tsx` and a small notice-strip component; used by `BazukiCartDrawer.tsx`, `CarFresheners.tsx`, `CarFreshenerDetail.tsx`, `RoomFresheners.tsx`, `RoomFreshenerDetail.tsx`.
- A helper `isCheckoutPaused(items)` returns true when the flag is on and any cart line is a car freshener or room freshener (using the existing product type/tag checks); `BazukiCartDrawer.tsx` hides the checkout button and `handleCheckout` returns early, so `useCheckoutRedirect` is never called for such carts. `cartStore.addItem` is unchanged.
- Migration: table `upi_notify_requests` (phone, email, cart_items jsonb, source_path, utm_source, created_at), unique on normalised phone and on lower(email), row-level security on with no visitor access.
- New backend function `upi-notify`: validates with zod (Indian mobile number or email, length limits), inserts with server credentials, treats duplicates as success, then calls `notifyOwner`. Admin list comes from an admin-only function following the existing `admin-list-waitlist` pattern.
- `metaPixel.ts`: add `trackLead` with content ids and INR value of the cart lines when present; test added beside `metaPixel.test.ts`. Tests for `isCheckoutPaused` and contact validation.
- Memory: record "no COD" and the temporary pause rule; roadmap entry to flip the flag when UPI is live.
