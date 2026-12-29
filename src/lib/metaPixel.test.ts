import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/consent", () => ({ canTrack: vi.fn().mockResolvedValue(false), onConsentChange: vi.fn() }));
import { buildCommerceParams, shopifyNumericId } from "./metaPixel";

describe("Meta shopping event values", () => {
  it("reports the Shopify variant by its numeric catalogue ID", () => {
    expect(shopifyNumericId("gid://shopify/ProductVariant/51234567890")).toBe("51234567890");
  });
  it("sends the real cart value and INR currency", () => {
    const params = buildCommerceParams([
      { variantId: "gid://shopify/ProductVariant/1", title: "Aqua", amount: "299.0", currencyCode: "INR", quantity: 2 },
      { variantId: "gid://shopify/ProductVariant/2", title: "Lemon", amount: "199.0", currencyCode: "INR", quantity: 1 },
    ]);
    expect(params).toMatchObject({ value: 797, currency: "INR", num_items: 3, content_ids: ["1", "2"], content_type: "product" });
    expect(params?.contents).toEqual([{ id: "1", quantity: 2, item_price: 299 }, { id: "2", quantity: 1, item_price: 199 }]);
  });
  it("values a Notify me lead by the cart it came from, in INR", () => {
    const params = buildCommerceParams([{ variantId: "gid://shopify/ProductVariant/9", title: "Oud", amount: "199.0", currencyCode: "INR", quantity: 3 }]);
    expect(params).toMatchObject({ value: 597, currency: "INR", content_ids: ["9"] });
  });
  it("sends nothing when there is no priced item", () => {
    expect(buildCommerceParams([])).toBeNull();
    expect(buildCommerceParams([{ variantId: "x", title: "x", amount: "abc", currencyCode: "INR", quantity: 1 }])).toBeNull();
  });
});
