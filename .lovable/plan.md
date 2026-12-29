# Pause car freshener orders until UPI is live

## Goal
Car fresheners stay fully browsable, but nobody can add them to the cart or reach checkout with them. Every buying button becomes "Notify me when UPI is live", which collects a WhatsApp number or email. All other products keep working exactly as they do today.

## What visitors will see

1. Notice strip near the top of the car freshener collection page and each car freshener product page:
   "UPI & Card payments opening soon — browse the collection & get notified first. No COD orders."
2. "Notify me when UPI is live" replaces:
   - "Add to cart" on every car freshener card
   - "Add to cart" and the quantity picker on the product page, including its sticky bar
   - "View Cart" in the phone bottom bar on the collection page
   - The "Shop Now" button keeps scrolling to the collection
3. A small pop-up form:
   - One field for WhatsApp number or email, with a clear error message when neither is valid
   - Shows the scent and bottle colour the visitor tapped, when there is one
   - Confirmation message after saving; a repeat sign-up with the same contact is accepted without creating a duplicate
4. Unchanged: all 12 products, photos, Black/White choice with sold-out states, prices from ₹199, struck MRP and savings badges. No invented notes, reviews, sizes or delivery promises.
5. Wording cleanup on car freshener pages:
   - Remove "COD available" and "Secure checkout" badges
   - Rewrite the shipping and "order different scents together" FAQs so they do not suggest ordering is open

## Cart
- Car fresheners cannot be added to the cart from anywhere on the site while the pause is on.
- If a visitor's cart already holds a car freshener from an earlier visit, the cart shows the notice, a "Remove" prompt for those items, and checkout stays disabled until they are removed. Carts with only other products check out as usual.
- The checkout button label drops "COD" so the cart no longer advertises cash on delivery.

## Sign-ups
- Saved to a new, separate list, not the old launch waitlist, because that list still sends its "coming soon" follow-up emails.
- Shown in the admin Waitlist page as a second tab, newest first, with contact, chosen scent and colour, date, and a CSV download.
- Each sign-up also sends a plain notification email from Lovable to the project owner's Lovable sign-in address.
- No automatic WhatsApp or email is sent to the visitor.

## Tracking
- Consent banner, page views and product views stay as they are.
- A saved sign-up sends a "Lead" event to Meta with the chosen product when there is one, only for visitors who allow advertising tracking.
- Add-to-cart and checkout events stop for car fresheners because those actions no longer exist. No purchase event, no campaigns, no spend.

## Checks before finishing
- Phone (375, 414), tablet (768) and desktop (1280+): no sideways scrolling, no "COD" text on car freshener pages or in the cart, no way to reach checkout with a car freshener.
- Submit the form once with a phone number and once with an email, confirm both are saved and appear in the admin tab, confirm the Lead event, then delete only those test entries.
- Confirm a room freshener can still be added to the cart and reach checkout (no order placed).
- Switch the pause off locally and confirm the normal buying buttons return, then switch it back on.

## Technical details
- Flag: `src/config/storeMode.ts` exporting `PRE_UPI_MODE = true`, the single value to flip when UPI is ready. All paused behaviour reads from it.
- New `src/components/car-fresheners/NotifyMeDialog.tsx` and a small notice-strip component; used by `CarFreshenerCard.tsx`, `CarFresheners.tsx`, `CarFreshenerDetail.tsx`.
- `cartStore.addItem` rejects car freshener items when the flag is on (central guard, covers other listing components); `BazukiCartDrawer.tsx` blocks `handleCheckout` while such lines are present; `useCheckoutRedirect` is not called in that case.
- Migration: table `car_freshener_notify_requests` (phone, email, product_handle, product_title, variant_title, utm_source, created_at), unique on normalised phone and on lower(email), row-level security on with no visitor access.
- New backend function `car-freshener-notify`: validates with zod (Indian mobile number or email, length limits), inserts with server credentials, treats duplicates as success, then calls `notifyOwner`. Admin list comes from an admin-only function following the existing `admin-list-waitlist` pattern.
- `metaPixel.ts`: add `trackLead` with content id and INR value of the chosen variant when present; test added beside `metaPixel.test.ts`. Tests for the cart guard and contact validation.
- Memory: record "no COD" and the temporary pause rule; roadmap entry to flip the flag when UPI is live.
