import {
  storefrontApiRequest,
  STOREFRONT_QUERY,
  fetchShopifyProductByHandle,
  type ShopifyProduct,
} from "@/lib/shopify";

import { extractVerifiedNotes, getVerifiedFamilies, type ScentFilter } from "./carFreshenerShopping";

export interface CarFreshenerListItem {
  handle: string;
  name: string;
  tagline: string;
  description: string;
  notes: string[];
  families?: ScentFilter[];
  price: number;
  currency: string;
  accentHsl: string;
  image: string;
  images: string[];
  shopify?: ShopifyProduct;
  variantId?: string;
}

function fromShopify(p: ShopifyProduct): CarFreshenerListItem {
  const variant = p.node.variants.edges.find((e) => e.node.availableForSale)?.node
    ?? p.node.variants.edges[0]?.node;
  const images = p.node.images.edges.map((e) => e.node.url).filter(Boolean);
  return {
    handle: p.node.handle,
    name: p.node.title,
    tagline: p.node.description?.match(/^[^.]+\.?/)?.[0] ?? "",
    description: p.node.description ?? "",
    notes: extractVerifiedNotes(p.node.description ?? ""),
    families: getVerifiedFamilies(p.node.description ?? "", p.node.tags),
    price: parseFloat(variant?.price.amount ?? p.node.priceRange.minVariantPrice.amount),
    currency: variant?.price.currencyCode ?? p.node.priceRange.minVariantPrice.currencyCode,
    accentHsl: "43 56% 55%",
    image: images[0] ?? "",
    images,
    shopify: p,
    variantId: variant?.id,
  };
}

/** Only real, published Shopify car fresheners; errors must never resurrect samples. */
export async function fetchCarFreshenerCatalog(): Promise<CarFreshenerListItem[]> {
  const data = await storefrontApiRequest(STOREFRONT_QUERY, { first: 50, query: "tag:car-freshener" });
  if (!data?.data?.products) throw new Error("Car fresheners could not be loaded.");
  return data.data.products.edges.map(fromShopify);
}

export async function getCarFreshenerByHandle(handle: string): Promise<CarFreshenerListItem | null> {
  const product = await fetchShopifyProductByHandle(handle);
  if (!product || !product.tags?.includes("car-freshener")) return null;
  return fromShopify({ node: product });
}
