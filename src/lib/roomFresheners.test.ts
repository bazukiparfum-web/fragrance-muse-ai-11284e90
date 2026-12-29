import { describe, expect, it } from "vitest";
import { isRoomFreshener } from "./roomFresheners";
import type { ShopifyProduct } from "./shopify";

describe("room freshener collection", () => {
  it("includes Shopify room sprays by their dedicated tag or product type", () => {
    expect(isRoomFreshener({ tags: ["room-freshener"], productType: "" } as ShopifyProduct["node"])).toBe(true);
    expect(isRoomFreshener({ tags: [], productType: "Room Freshener" } as ShopifyProduct["node"])).toBe(true);
  });
  it("excludes perfumes, car fresheners and diffusers", () => {
    for (const productType of ["Perfume", "Car Freshener", "Diffuser"]) {
      expect(isRoomFreshener({ productType, tags: ["200ml"] } as ShopifyProduct["node"])).toBe(false);
    }
  });
});
