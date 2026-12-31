# Include GST in all product prices

## Goal
Keep every existing product and variant price unchanged, but treat that price as GST-inclusive rather than adding GST on top at checkout. Keep shipping charges unchanged.

The supplied screenshot shows a ₹299 item, ₹80 shipping, and ₹53.82 extra tax, giving ₹432.82. For that same item and shipping charge, the intended total is ₹379, with GST accounted for within the prices rather than added again.

## Shopify setting — owner action required
1. In Shopify admin, open **Settings → Taxes and duties**.
2. Enable **Include sales tax in product price and shipping rate** and save.
3. Keep **Charge tax** enabled on taxable products; do not mark them tax-exempt or disable GST collection.
4. Verify that India market settings do not override inclusive pricing. Preserve the applicable GST rates and existing product prices.

This is a store-wide pricing setting, not a separate price change for every product. The connected tools cannot change this setting, so the owner must save it in Shopify. The screenshot confirms extra tax at checkout; the current admin setting has not been inspected directly.

Reference: [Shopify's official tax-inclusive pricing instructions](https://help.shopify.com/en/manual/taxes/include-exclude-taxes).

## Website changes after the setting is saved
- Replace the cart's current “Shipping & taxes calculated at checkout” wording with “Prices include GST. Shipping calculated at checkout.”
- Show “Inclusive of GST” alongside prices on the product detail pages and relevant shopping cards, using a consistent presentation across the product ranges.
- Do not manually subtract GST, discount products to offset it, or hide a tax charge that checkout is still adding.

## Verification
- Start with a fresh checkout for the ₹299 car freshener. With the same ₹80 shipping rate and no discount, verify the total is ₹379 and GST is included rather than added.
- Check room fresheners, perfumes/custom scents, diffusers and oils, including a mixed cart and multiple quantities.
- Check the Shopify checkout and Razorpay Magic Checkout separately where available. The current Magic flow passes the Shopify cart to Razorpay rather than calculating GST in the website; verify its actual total instead of assuming the setting propagates.
- Confirm GST remains recorded for tax reporting and that shipping charges have not changed. An included-tax breakdown at checkout is expected and should not be removed.
- Do not place a paid order during verification. Report any checkout path that cannot be checked without payment.

## Technical scope
Only tax-related price labels and cart wording need website edits. No database, product price, machine, delivery workflow, or payment gateway changes are planned. Investigate any remaining extra tax before altering payment logic.

## Dependency
The Shopify setting must be saved before the website claims GST-inclusive pricing. Website changes will need publishing; the Shopify setting affects the live store as soon as it is saved.
