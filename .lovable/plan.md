# Tracked Instagram promotion and private ads dashboard

## Outcomes
1. Prepare a ready-to-share Instagram Reel and Story using your approved diffuser video, with links directly to the car diffuser offer.
2. Add a private Ads Dashboard at `/admin/ads`, accessible only to **bazukiparfum@gmail.com**, not all admins.
3. Report the journey from impressions to recorded outcomes honestly, with unavailable conversion data clearly distinguished from zero.

## Confirmed starting point
- The approved video is `Bazuki New Year Offer Ad 9x16.mp4` in Files: 1080 × 1920, 17.5 seconds. Reuse it unchanged, not the older video.
- The diffuser offer shows NEWYEAR2027, 20% off the diffuser, ₹4,248 after the code, and a complimentary kit of five 15 ml fragrances. Shoppers can choose five of nine fragrances.
- Instagram is not connected here. Prepare materials for manual sharing; do not post, connect an account, or change its bio automatically.
- The project already has sign-in and an admin area. Its current admin guard allows admin-role holders, so this dashboard needs an additional owner-only check.
- Live Meta reads confirm both project campaigns have ACTIVE campaign status and Traffic objectives; their ad sets optimize for landing-page views. This does not establish that every ad is currently delivering.
- The linked Meta account reports INR and Asia/Kolkata. Live Insights return impressions, all clicks, destination clicks, spend and landing-page views. Purchase counts and purchase values were not returned in this check; attribution settings were also absent.

## 1. Prepare the Instagram promotion
Use the approved video for both placements without creating new media.

**Reel caption draft**

New year. Fresh drive. Get 20% off the Bazuki Car Aroma Diffuser with NEWYEAR2027 — plus a complimentary kit of five fragrances, 15 ml each. Choose any five from nine fragrances to make your own combo. ₹4,248 after the code, inclusive of GST; shipping calculated at checkout. Apply the code in Razorpay checkout. Explore the offer through the link in our bio.

**Story instructions**
- Upload the same video.
- Add a link sticker labelled “Shop the diffuser offer”.
- Add short supporting text if it does not obscure the supplied video: “Choose your five fragrances · 15 ml each”.
- Make clear that the named five shown in the video are an example combo; shoppers can choose their own.

**Tracked destinations**
- Bio: `https://www.bazukifragrance.com/shop/diffusers?diffuser=bazuki-car-aroma-diffuser&only=1&utm_source=instagram&utm_medium=social&utm_campaign=diffuser_newyear2027&utm_content=reel_bio`
- Story sticker: same destination and tags, with `utm_content=story_video`.

Provide both links and the caption in a short sharing guide in Files. Explain that Reel captions are not the clickable destination: the owner must set the bio link or use the Story sticker. Verify both links open the correct live offer on a phone-sized screen, preserve their tags and show the kit. Do not publish the site merely to prepare this promotion.

## 2. Owner-only dashboard access
- Verify the existing account and resolve its immutable user ID in Lovable Cloud before configuring access. If the account cannot be resolved, keep the reporting endpoint closed and ask for the correct existing account.
- Reuse existing sign-in; do not introduce another login system or profile table.
- Restrict the new page and every reporting request to that verified user ID. Check the authenticated caller on the server before reading cached reports or calling Meta.
- Hide the Ads Dashboard navigation item from other admins. A hidden link alone is not security: direct page visits and direct report calls must also be rejected.
- Signed-out visitors go to sign-in and return to the dashboard after successful sign-in. Other signed-in users see Access Denied.
- Leave access to all other existing admin pages unchanged.

## 3. Dashboard presentation
Create a clean, professional dark dashboard with readable charts and phone-friendly cards.

**Controls**
- Date range: initial 24–31 December 2026, then last 7 days, last 30 days and custom dates.
- Campaign filter: both project campaigns, or either individually.
- Refresh, last fetched time, account timezone and stale/partial-data notices.

**Journey**
Impressions → destination clicks → Meta-reported landing-page views → add-to-cart → checkout → purchase.

This is a series of reported stages, not a deduplicated person-by-person funnel. Use only returned, relevant counters; preserve unavailable stages and explain their measurement gaps. Do not infer purchases from checkout or combine overlapping action aliases.

**Key numbers**
- Spend in INR, impressions, destination clicks, link CTR, cost per destination click, landing-page views and cost per landing-page view.
- Add-to-cart, checkout, purchases, purchase value, cost per purchase and ROAS only when the matching report data is available and its meaning verified.
- All clicks can be shown separately, never labelled as destination clicks.
- Do not sum leads, registrations and purchases into an invented “Conversions” total for Traffic campaigns.

**Charts and tables**
- Daily trends for spend, impressions, destination clicks and landing-page views with sensible units, rather than unrelated values on one scale.
- Campaign comparison with objective, reported status, spend and stage metrics.
- Ad-level breakdown on campaign selection when complete reporting is available.
- Measurement notes covering attribution settings, missing outcomes, reporting lag and Meta-versus-website differences.

## 4. Live reporting and technical details
- Use the existing Meta connection, its verified gateway credentials and Graph API v26.0 from a Lovable Cloud function. No credentials or direct provider calls in browser code.
- Scope reports to account `1063534699056945` and project campaign IDs `120251507302750553` and `120251507496200553`; validate date bounds and campaign selections on the server.
- Read current campaign/ad-set goals and available attribution settings, then fetch scoped daily and campaign Insights; request ad-level Insights only for drill-down.
- Cache identical reports for 15 minutes in a protected Lovable Cloud table. Add only the cache fields and access rules this feature requires; clients cannot read it directly. Do not create scheduled polling jobs.
- Follow pagination, expose incomplete coverage and preserve last good data as explicitly stale when refresh fails. Stop affected requests on quota or permanent errors; do not treat errors as zero performance.
- Use the existing React router, admin layout, UI controls and TanStack Query. Keep filters in the URL.
- Keep organic Instagram promotion tracking separate from paid Meta reporting. Verify which existing visitor reports expose UTM detail before promising campaign-specific visit totals. The paid dashboard must not label organic Instagram visits as paid ad results.
- Do not add Pixel/CAPI sends, customer matching or order attribution as part of this reporting-only request. If purchase reporting is unavailable, display that gap; do not silently change checkout or tracking.

## 5. Verification and delivery
- Add tests for owner-only access, campaign scope, valid date bounds, metrics calculations, zero denominators, missing data and overlapping action aliases.
- Exercise signed-out, owner, other-admin and ordinary-user access to both page and server reports without authentication bypasses.
- Verify live report values against the same Meta date range, and test filtering, refreshing, partial failures and mobile layout.
- Verify the Reel/bio and Story links on the live offer without submitting payment.
- Follow the project build checks, then provide the private dashboard link and sharing guide. The dashboard requires publication before use on the public domain; sharing materials are drafts until the owner posts them.
- Update the current task list in build mode, preserving unrelated open work.

## Boundaries
No ad spending changes, activation, pausing, creative swaps, automatic Instagram publication, live charges or checkout changes. Existing active campaigns remain untouched. Website analytics, Meta attribution and real paid orders stay separate evidence sources.
