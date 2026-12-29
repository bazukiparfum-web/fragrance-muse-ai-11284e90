import { describe, expect, it } from "vitest";
import { calculateSavings, extractVerifiedNotes, getVerifiedFamilies } from "./carFreshenerShopping";

describe("verified car perfume shopping", () => {
  it("calculates percentage savings from live selected prices", () => {
    expect(calculateSavings(199, 599)).toBe(67);
    expect(calculateSavings(299, 599)).toBe(50);
  });
  it("hides savings when a comparison price is missing or invalid", () => {
    for (const comparison of [undefined, 0, 199, 100, NaN, Infinity]) expect(calculateSavings(199, comparison)).toBeNull();
    expect(calculateSavings(NaN, 599)).toBeNull();
  });
  it("uses only explicitly supplied fragrance notes", () => {
    expect(extractVerifiedNotes("Aqua perfume with essential oils.")).toEqual([]);
    expect(extractVerifiedNotes("Notes: Bergamot, Lemon, Cedarwood.")).toEqual(["Bergamot", "Lemon", "Cedarwood"]);
  });
  it("does not invent scent family classifications from names or marketing language", () => {
    expect(getVerifiedFamilies("Fresh and sweet Lavender car perfume", ["car-freshener"])).toEqual([]);
    expect(getVerifiedFamilies("Fragrance family: Floral", ["family-sweet"])).toEqual(["Floral", "Sweet"]);
  });
});
