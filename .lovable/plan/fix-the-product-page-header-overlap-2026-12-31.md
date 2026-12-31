# Fix the product-page header overlap

## Goal
Move “Back to Scent Library” fully below the Bazuki header on product pages, keeping both the logo and link readable at desktop and phone widths.

## Confirmed cause
- `src/components/Header.tsx` uses a fixed header that is 64px tall on small screens and 80px tall from the `md` breakpoint.
- `src/pages/ProductDetail.tsx` starts its loaded-product `<main>` with `py-10`, giving only 40px of top space, so the back link renders underneath the fixed header.
- The diffuser offer, kit photo and purchase controls are separate content and do not need changes.

## Implementation
1. In `src/pages/ProductDetail.tsx`, replace the loaded-product main area’s combined vertical padding with separate top and bottom spacing.
2. Use responsive top spacing consistent with other shop pages: `pt-24 md:pt-28`, while retaining `pb-10` and the existing horizontal padding.
3. Leave the shared `Header` component unchanged so this product-page correction does not shift other pages.
4. Keep the back link’s destination, text, icon, styling and the rest of the product page unchanged.

## Verification
- Open `/products/bazuki-car-aroma-diffuser` in the running app at 1080×803 and 390×844.
- Confirm the back link is visible below the header, with no overlap with the Bazuki logo, and that the page has no horizontal overflow.
- Confirm the NEWYEAR2027 offer, ₹4,248 after-code price, complimentary kit details and kit photo remain present.
- Confirm the product can still be added to the cart at its unchanged ₹5,310 base price, without attempting payment.
- Review the latest build check and run the existing tests covering the changed area if needed.

## Out of scope
- No changes to other page headers, navigation behaviour, product pricing, coupons, cart logic, checkout, payments or ads.
- No database or backend changes.
