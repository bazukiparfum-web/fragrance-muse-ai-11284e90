import { storefrontApiRequest, STOREFRONT_QUERY, fetchShopifyProductByHandle, type ShopifyProduct } from "@/lib/shopify";

export function isRoomFreshener(product: ShopifyProduct["node"]) {
  return product.productType?.toLowerCase() === "room freshener" || product.tags?.some((tag) => tag.toLowerCase() === "room-freshener") === true;
}

export async function fetchRoomFresheners(): Promise<ShopifyProduct[]> {
  const result = await storefrontApiRequest(STOREFRONT_QUERY, { first: 100, query: "tag:room-freshener" });
  if (!result?.data?.products || result.errors?.length) throw new Error("Unable to load room fresheners");
  return (result.data.products.edges as ShopifyProduct[]).filter(({ node }) => isRoomFreshener(node));
}

export async function fetchRoomFreshener(handle: string) {
  const node = await fetchShopifyProductByHandle(handle);
  return node && isRoomFreshener(node) ? { node } : null;
}
