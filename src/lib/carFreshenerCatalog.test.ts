import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchCarFreshenerCatalog, getCarFreshenerByHandle } from "./carFreshenerCatalog";

const mocks = vi.hoisted(() => ({ request: vi.fn(), detail: vi.fn() }));
vi.mock("@/lib/shopify", () => ({
  storefrontApiRequest: mocks.request,
  fetchShopifyProductByHandle: mocks.detail,
  STOREFRONT_QUERY: "catalog query",
}));

describe("real car freshener catalog", () => {
  beforeEach(() => vi.clearAllMocks());
  it("keeps an empty Shopify catalog empty instead of showing samples", async () => {
    mocks.request.mockResolvedValue({ data: { products: { edges: [] } } });
    expect(await fetchCarFreshenerCatalog()).toEqual([]);
  });
  it("reports a failed fetch rather than showing sample products", async () => {
    mocks.request.mockRejectedValue(new Error("offline"));
    await expect(fetchCarFreshenerCatalog()).rejects.toThrow("offline");
  });
  it("does not resolve an old sample handle without a real Shopify product", async () => {
    mocks.detail.mockResolvedValue(null);
    expect(await getCarFreshenerByHandle("midnight-oud")).toBeNull();
  });
  it("selects an available real color instead of a sold-out first variant", async () => {
    const variant = (id: string, availableForSale: boolean) => ({ node: { id, availableForSale, price: { amount: "299", currencyCode: "INR" } } });
    mocks.request.mockResolvedValue({ data: { products: { edges: [{ node: {
      handle: "bazuki-aqua-car-perfume", title: "Bazuki Aqua Car Perfume", description: "Aqua car perfume.",
      images: { edges: [] }, variants: { edges: [variant("black", false), variant("white", true)] },
      priceRange: { minVariantPrice: { amount: "299", currencyCode: "INR" } },
    } }] } } });
    expect((await fetchCarFreshenerCatalog())[0].variantId).toBe("white");
  });
});