# Car diffuser offer on the shopping page

## Goal
Show the approved NEWYEAR2027 offer clearly to visitors arriving from the car diffuser ads, keeping the current dark-and-gold design and payment flow.

## Changes
1. Add a prominent offer panel near the top when **Bazuki Car Aroma Diffuser** is selected, including the car-diffuser-only ad link. Leave other diffusers unchanged.
2. Display **20% off with code NEWYEAR2027**, with a copy-code button and the instruction **Apply this code in Razorpay checkout**. Explain that the discount applies only to the car diffuser, not additional paid oils.
3. Show the diffuser’s regular price and its price after the code, calculated from the current product price. At ₹5,310, this is **₹4,248**, saving **₹1,062**. Label this as the price after applying the code, inclusive of GST; shipping is calculated at checkout. Keep the actual cart total unchanged until checkout applies the coupon.
4. Display **Complimentary five-fragrance kit** with **Musk, Aurora, Atlanta, Palladium and Oud — 15 ml each (75 ml total)**. Make clear that the kit is included with the car diffuser offer, not five oils shoppers must buy separately. Distinguish any optional additional paid oils from this kit; replace the car diffuser’s current “Fragrance oils coming soon” message with reassurance about the included kit when no additional oils are available.
5. Repeat a compact code reminder beside the purchase button, readable on phones without crowding the fixed shopping bar.

## Boundaries
- Presentation only: do not change product prices, cart calculations, payment handling, coupon configuration or fulfillment automation.
- The coupon is working according to the owner; independent mixed-cart verification remains incomplete.
- Do not add an expiry date, countdown, free-shipping claim or invented kit value.
- Do not activate or modify the paused ads.

## Technical details
Update `src/pages/DiffuserSets.tsx`, using the exact car diffuser handle `bazuki-car-aroma-diffuser` to scope the offer. Use existing design tokens and current Shopify pricing, with an accessible copy button and confirmation message.

## Checks
- Check the focused ad page at desktop and phone widths: offer, five fragrance names, bottle sizes, discounted-price label and checkout reminder are visible, with no horizontal overflow.
- Check another diffuser to ensure it has no car diffuser offer.
- Exercise copying NEWYEAR2027 and confirm adding the car diffuser still uses the existing cart flow at the regular pre-coupon price; stop before payment.
- Review build checks and run relevant existing tests before completion.
