import { describe, it, expect } from "vitest";
import { shownDiffusers } from "./diffuserFocus";
const list = [{ node: { handle: "tower" } }, { node: { handle: "bazuki-car-aroma-diffuser" } }];
describe("shownDiffusers", () => {
  it("shows only the advertised diffuser to ad visitors", () =>
    expect(shownDiffusers(list, "bazuki-car-aroma-diffuser", true)).toEqual([list[1]]));
  it("shows every diffuser on the normal page", () =>
    expect(shownDiffusers(list, "bazuki-car-aroma-diffuser", false)).toEqual(list));
  it("falls back to every diffuser when the advertised one is missing", () =>
    expect(shownDiffusers(list, "gone", true)).toEqual(list));
});
