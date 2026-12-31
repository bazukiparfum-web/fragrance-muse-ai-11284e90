import { describe, it, expect } from "vitest";
import { shownDiffusers, carDiffuserOffer, allowsProductEngraving, KIT_FRAGRANCES, isValidFragranceKit, toggleKitFragrance, fragranceKitAttributes } from "./diffuserFocus";
const list = [{ node: { handle: "tower" } }, { node: { handle: "bazuki-car-aroma-diffuser" } }];
describe("shownDiffusers", () => {
  it("shows only the advertised diffuser to ad visitors", () =>
    expect(shownDiffusers(list, "bazuki-car-aroma-diffuser", true)).toEqual([list[1]]));
  it("shows every diffuser on the normal page", () =>
    expect(shownDiffusers(list, "bazuki-car-aroma-diffuser", false)).toEqual(list));
  it("falls back to every diffuser when the advertised one is missing", () =>
    expect(shownDiffusers(list, "gone", true)).toEqual(list));
});

describe("carDiffuserOffer", () => {
  it("shows 20% off the ₹5,310 car diffuser: ₹1,062 saved and ₹4,248 after code", () => {
    expect(carDiffuserOffer("bazuki-car-aroma-diffuser", 5310)).toEqual({ saving: 1062, afterCode: 4248 });
  });
  it("does not offer the car diffuser coupon on other diffusers", () => {
    expect(carDiffuserOffer("tower", 5310)).toBeNull();
  });
});

describe("allowsProductEngraving", () => {
  it("disables perfume engraving for diffusers", () => {
    expect(allowsProductEngraving({ tags: ["diffuser"] })).toBe(false);
    expect(allowsProductEngraving({ tags: ["Diffuser"] })).toBe(false);
  });
  it("preserves engraving for perfumes", () => {
    expect(allowsProductEngraving({ tags: ["perfume"] })).toBe(true);
    expect(allowsProductEngraving({})).toBe(true);
  });
});

describe("custom complimentary fragrance kit", () => {
  it("offers the original five and four newly requested fragrances", () => {
    expect([...KIT_FRAGRANCES]).toEqual(["Musk", "Aurora", "Atlanta", "Palladium", "Oud", "Coffee", "Peach", "Arabian Tonka", "Tangerine"]);
  });
  it("requires exactly five different available fragrances", () => {
    expect(isValidFragranceKit(["Coffee", "Peach", "Arabian Tonka", "Tangerine", "Musk"])).toBe(true);
    expect(isValidFragranceKit(["Coffee", "Peach", "Arabian Tonka", "Tangerine"])).toBe(false);
    expect(isValidFragranceKit([...KIT_FRAGRANCES.slice(0, 6)])).toBe(false);
    expect(isValidFragranceKit(["Coffee", "Coffee", "Peach", "Oud", "Musk"])).toBe(false);
    expect(isValidFragranceKit(["Coffee", "Peach", "Oud", "Musk", "Unknown"])).toBe(false);
  });
  it("allows swaps without a sixth fragrance", () => {
    const five = [...KIT_FRAGRANCES.slice(0, 5)];
    expect(toggleKitFragrance(five, "Coffee")).toEqual(five);
    const four = toggleKitFragrance(five, "Oud");
    expect(toggleKitFragrance(four, "Coffee")).toEqual(["Musk", "Aurora", "Atlanta", "Palladium", "Coffee"]);
  });
  it("carries the selected five 15 ml fragrances as one stable cart property", () => {
    const combo = ["Tangerine", "Coffee", "Musk", "Arabian Tonka", "Peach"];
    expect(fragranceKitAttributes("bazuki-car-aroma-diffuser", combo)).toEqual([{key: "Complimentary fragrance kit", value: "Musk, Coffee, Peach, Arabian Tonka, Tangerine · 15 ml each"}]);
    expect(fragranceKitAttributes("bazuki-car-aroma-diffuser", [...combo].reverse())).toEqual(fragranceKitAttributes("bazuki-car-aroma-diffuser", combo));
    expect(fragranceKitAttributes("tower", combo)).toEqual([]);
    expect(fragranceKitAttributes("bazuki-car-aroma-diffuser", combo.slice(0, 4))).toEqual([]);
  });
});
