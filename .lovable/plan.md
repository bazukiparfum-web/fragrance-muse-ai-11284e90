# Import Bazuki car fresheners into Shopify

## Goal
Import the 12 real car perfumes from https://bazukiperfumes.com/product-category/car-freshner/ into the connected Shopify store and display them on `/shop/car-fresheners`, replacing the local sample products without changing the page design.

## Verified information
- Shopify authentication is restored. A search for Car Freshener product type, car-freshener tag, or Car Perfume title returned no matches. Check each exact product title before creation to prevent duplicates outside that search.
- The source category lists 12 products with photos and descriptions. Aqua’s detail page also provides full-resolution gallery images.
- The website currently fetches Shopify products tagged `car-freshener` and falls back to local sample products when no results are returned or a request fails.

## Products and source prices
All prices are INR. The source lists ₹599 as the comparison price for each product.

| Product | Selling price |
| --- | ---: |
| Bazuki Aqua Car Perfume | ₹299 |
| Bazuki Camphora Car Perfume | ₹199 |
| Bazuki Frangipani Car Perfume | ₹199 |
| Bazuki Jasmin Car Perfume | ₹299 |
| Bazuki Lavender Car Perfume | ₹299 |
| Bazuki Lemon Car Perfume | ₹199 |
| Bazuki Musk Car Perfume | ₹299 |
| Bazuki Peach Car Perfume | ₹199 |
| Bazuki Rose Car Perfume | ₹199 |
| Bazuki Sandalwood Car Perfume | ₹299 |
| Bazuki Vanilla Car Perfume | ₹299 |
| Bazuki Wild Stone Car Perfume | ₹299 |

## Implementation order
1. Fetch each of the 12 individual product pages. Extract real descriptions, full-resolution product/gallery photos, and any verifiable options, SKUs, and availability. Preserve factual source content; do not import reviews, invent notes, or infer stock quantities.
2. Confirm the connected store uses INR and check exact titles for duplicates. Resolve any currency mismatch before writing prices. If color options cannot be verified from the individual pages, ask before creating variants rather than relying on category swatches alone.
3. Create the missing products in one Shopify batch with vendor Bazuki, product type Car Freshener, tag `car-freshener`, source selling/comparison prices, and shipping required. Import original photos and verified descriptions. Retry only failed items.
4. Verify each product is Active and published to the Lovable sales channel. Publish missing channel assignments; if a product is not Active, request activation in Shopify admin.
5. Remove the local sample fallback from catalog and detail lookups so sample products do not reappear on empty results or connection failures. Keep the existing visual design and use real Shopify products for cart purchases. Show an honest empty or error state when needed.
6. Verify all 12 products, prices, images, detail links, variant selection where applicable, and Add to Cart on the running website. Exercise the existing Shopify checkout hand-off without placing an order.

## Scope and approval
- Approval authorizes adding these products to the live connected Shopify store, not merely the preview.
- Remove local sample products from the website, but do not delete or archive any Shopify products without separate confirmation identifying them.
- No invented stock counts, new tax/shipping policies, fake products, or fabricated reviews.
- Shopify catalog writes take effect immediately; website code changes require publishing to reach the live website.

## Technical details
- Use Shopify batch product creation with shipping-required variants and the `car-freshener` tag consumed by the current catalog query.
- Keep product images tied to Shopify records and preserve returned product and variant IDs.
- Add a small catalog test ensuring empty/failed Shopify results cannot resurrect local samples.
- Check build results and run the catalog tests before completion.