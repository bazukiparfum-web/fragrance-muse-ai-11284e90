import { describe, it, expect } from "vitest";
import { shownDiffusers, carDiffuserOffer, allowsProductEngraving } from "./diffuserFocus";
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
