# Roadmap

## Premium car diffuser product content
- [x] Reuse the existing diffuser photograph and preserve the exact product in new lifestyle scenes; keep the supplied logo as reference.
- [x] Keep the current setup and existing instructions unchanged per owner; do not duplicate perfume-specific usage steps in the new content.
- [x] Add premium content, clean gallery, diffuser-only information and mobile purchase controls on the single product page; desktop and phone layout, loaded gallery, FAQ and order scrolling checked. 129 tests pass; build OK. No publication.
- [x] Diffuser cart diagnosis and rejection handling: Shopify returns MERCHANDISE_OUT_OF_STOCK and quantity zero. Both diffuser pages now show the real rejection without a false success or empty drawer; creation, additions and updates check warnings. 133 tests pass; build OK.
- [ ] Restore car diffuser purchasing: blocked on the owner adding an India shipping zone in Shopify admin (Settings > Shipping and delivery). Verified 2 Jan 2027: the variant is tracked with 100 units at location 113275011436, the cart accepts it for US/UAE/UK and rejects it as sold out for India, and the store's shipsToCountries lists 28 countries without IN. Owner confirmed stock stays at 100 and only the car diffuser changes. Do not work around it with stock, buyer country or the shipping flag.
- [ ] Confirm diffuser-specific usage wording; the current tab describes applying perfume to skin. Hand-on-control scene is omitted rather than risk inaccurate product reconstruction.

## Diffuser landing-page visual
- [x] Add the approved diffuser-in-car creative beside the offer, matching the dark and gold ad style; keep kit choices and checkout unchanged.
- [x] Check desktop and phone image loading, headline clearance and offer controls; 129 tests pass. Keep unpublished.
- [x] Owner confirmed bazuki360aroma.com, bazukifragrance.com and bazukiperfumes.com share this project; the shared diffuser-page change covers all three.
- [ ] Make the visual live across those domains — blocked by the owner's standing no-publication instruction; no live-site changes made.

## GST-inclusive pricing
- [x] Owner confirmed the setting was saved: Shopify's “Include sales tax in product price and shipping rate” setting; keep taxable products' Charge tax enabled and existing prices/shipping unchanged.
- [x] Update GST-inclusive labels across product pages/cards and the Shopify cart after owner confirmation.
- [x] Verify fresh Shopify checkout: ₹299 car freshener + ₹80 shipping = ₹379, GST included; mixed cart with two car fresheners, a room spray, diffuser and Discovery Set also totals subtotal + shipping. No payment placed; 85 tests pass.
- [ ] Matching-oil checkout verification — awaits oils being listed; the current diffuser page has none.
- [ ] Custom quiz-generated scent checkout and Magic Checkout totals — unverified; Magic is disabled in the live configuration. Recheck when available.

- [ ] Remove Coming Soon page (restore `/` to homepage, remove route/imports, fix robots.txt + index.html canonical)
- [ ] Start email-sending update (user consent given)

## Car freshener import
- [x] Fetch source descriptions, photos, colors and availability; create 12 Shopify products.
- [x] Copy verified source stock quantities for tracked colors.
- [x] Remove sample fallback and connect real product options.
- [x] Verify catalog, all 12 product pages, mobile layout, cart and checkout URL hand-off (no order placed).

## Room freshener collection
- [x] Connect Shopify room sprays to a dedicated collection and product pages.
- [x] Add mobile-friendly cards and navigation links.
- [x] Verify all 16 products, 375/414/768px layouts, product details and real Shopify cart/checkout URL (no order placed).

## Car freshener advertising page
- [x] Compact shopping opening, verified pricing/colour cards, mobile cart bar and concise FAQs.
- [x] Test live catalog, colours, availability, cart updates and checkout hand-off (no order placed).
- [ ] Bundle offer — await exact offer. Free-delivery nudge omitted: owner confirmed no threshold.
- [ ] Detailed product policies and customer proof — await confirmed facts and real content.
- [x] Regional consent banner (owner chose: ask in consent-required regions, ordinary measurement elsewhere) with advertising and analytics choices.
- [x] Meta tracking — "Bazuki Perfumes" pixel installed with PageView, ViewContent, AddToCart, InitiateCheckout; sends tested.
- [ ] Purchase reporting — owner to confirm Shopify's Facebook & Instagram channel uses the same pixel; catalogue ID match unverified.

## Pause until UPI is live
- [x] Single switch `PRE_UPI_MODE` in `src/config/storeMode.ts`; notice strip on car and room freshener pages.
- [x] Cart: fresheners can be added, checkout replaced by "Notify me when UPI is live"; no COD wording.
- [x] Sign-ups saved to a separate list with owner email, shown in admin Waitlist tab; Meta Lead event.
- [ ] When UPI is live: set `PRE_UPI_MODE = false`, run one test order, message the notify list.

## Selected security fixes
- [x] Owner-only account deletion uses the sign-in identity rather than profile email.
- [x] Referral discounts require completed rewards, are capped at ₹100, and direct reward inserts are blocked.
- [x] Gift card requests stay unpaid with zero balance; direct customer inserts are blocked.
- [x] Quiz follow-up scheduler uses managed authentication.
- [x] Old AI recommendation service (unused by the website) is admin-only.
- [x] Share-image generator accepts internal calls only.
- [x] Zuki chat access — owner decided guests keep access (no sign-in).
- [x] Quiz result email goes to one plain address only (no lists or header tricks).
- [ ] Quiz email recipients — awaits owner's choice: sign-in only (verified account email), keep guests with a per-address limit, or keep as is. All addresses captured so far are guests.
- [x] WhatsApp notes reach a Shopify order only when the number is already on that order.
- [x] WhatsApp monitoring fix: full unique constraints, canonical order numbers and atomic cart/order merge. Real cart save and Shopify checkout opening verified; confirmation displays Saved, repeated saves/linking pass and 86 tests pass. No payment or real-order note delivery tested.
- [ ] Order-match step after checkout can still add a saved opt-in to any order number — awaits owner go-ahead.

## Homepage opening redesign
- [x] Apply text-left, bottles-right layout, raised quiz action, mobile reassurance and header fit.
- [x] Verified seven desktop/tablet/phone sizes, quiz and collection links, compact menu, search/cart opening, image loading, reduced motion and simulated banner clearance; 85 tests pass. Existing localhost Magic config CORS warning and whole-page overflow outside the opening were not changed.

## Razorpay Magic Checkout for everyone
- [x] Switch turned on for all shoppers (owner's decision); Shopify checkout stays the fallback before payment, COD stays rejected.
- [x] Live site check: car freshener cart → Secure Checkout opens the Razorpay window with the right item and ₹299. No payment made.
- [ ] One real paid order to confirm the Shopify order is created after payment — needs the owner to pay.

## Car diffuser Meta campaign
- [x] Add the car-diffuser-only NEWYEAR2027 offer panel, after-code pricing, included 5 × 15 ml fragrance kit and checkout reminder.
- [x] Check offer visibility on desktop/phone, copying the code, other diffuser exclusion and unchanged ₹5,310 cart pricing. 98 tests pass; no payment attempted.
- [x] Paused campaign `120251507496200553` created: website visits, ₹300/day (owner confirmed).
- [x] Ad visitors see only the car diffuser via `?diffuser=bazuki-car-aroma-diffuser&only=1` (owner's choice).
- [x] Ad set `120251507579520553`: Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, Gurugram, Noida; FB + IG; paused, verified.
- [ ] Ads using the owner's own photos/video — waiting for uploads; publish the page change first.
- [x] Aeromé research saved in Files: official car page, product pages, bounded public-library sample and India search estimates; no matched ad performance verified.
- [ ] Coupon NEWYEAR2027: owner chose Razorpay code. Waiting for setup and no-charge verification of 20% on the car diffuser only; free 5-fragrance kit promised by owner.

## Car diffuser product page consistency
- [x] Share NEWYEAR2027 offer and confirmed kit photo across both diffuser pages; hide diffuser engraving without changing perfume engraving.
- [x] Verified desktop/phone offer, loaded kit photo, code copying, unchanged ₹5,310 cart price and perfume engraving; 100 tests pass. No checkout/payment attempted; existing localhost Razorpay warning unchanged.

## Current requests
- [x] Add Coffee, Peach, Arabian Tonka and Tangerine; shoppers choose exactly five different kit fragrances on both car diffuser pages.
- [x] Carry kit choices into the Shopify cart; verified desktop/phone selection limits, Add to Cart and Buy Now, separate combos and independent quantities without payment. All 107 tests pass. Existing localhost payment-config warning unchanged.
- [x] Review the supplied 24–31 December visitor snapshot and recommend a next growth action; do not activate ads.

## Instagram promotion and private ads dashboard
- [x] Prepare the approved-video Reel caption, Story instructions and separate tracked offer links; guide saved in the existing campaign collection.
- [x] Build owner-only /admin/ads and live Meta reporting with protected 15-minute caching; verified owner page and live reports, other-admin endpoint 403 and signed-out endpoint 401.
- [x] Verify report calculations, access controls, filters, phone layout and live offer links without payment. Purchase reporting remains unavailable, not zero.
- [ ] Owner to publish the dashboard and manually post the prepared Instagram Reel/Story.

## Linked creatives in private ads dashboard
- [x] Include freshener campaign linked-file previews and saved copy behind the existing owner check.
- [x] Show current campaign/ad performance with explicit report dates and freshness; owner desktop/phone, campaign filtering and denied access verified; 123 tests pass.

## Google Search Console setup
- [x] Existing Google connection linked and accessible; https://www.bazukifragrance.com/ verified with META and listed by Google with siteOwner access.
- [x] Ownership tag confirmed live after the owner's explicit one-time publishing exception.
- [x] Existing 42-URL sitemap submitted; Google downloaded it and reported zero errors and warnings on 1 Jan 2027. SEO finding gsc:gsc marked fixed, awaiting scanner verification. Indexing and rankings were not checked.
- [x] One-time publishing exception used; the owner's general no-publishing restriction remains in force.

## Meta purchase reporting
- [x] Prepare one Meta Purchase event per confirmed Razorpay payment, with the captured total after coupons and shipping; confirmation retries reuse the saved total. Backend confirmation deployed; 129 tests pass; no site publish.
- [ ] Verify Meta receives a real paid order with the exact amount — needs owner approval to publish the prepared browser event and a real payment; Shopify fallback purchases and server-side reporting are not covered.
