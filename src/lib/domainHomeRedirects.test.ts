import { describe, expect, it } from "vitest";
import { diffuserHomeTarget } from "./domainHomeRedirects";

describe("bazuki360aroma.com home redirect", () => {
  it("sends the bare home page on both 360aroma hosts to the diffuser collection", () => {
    expect(diffuserHomeTarget("www.bazuki360aroma.com", "/")).toBe("/shop/diffusers");
    expect(diffuserHomeTarget("bazuki360aroma.com", "/")).toBe("/shop/diffusers");
    expect(diffuserHomeTarget("WWW.BAZUKI360AROMA.COM", "/")).toBe("/shop/diffusers");
  });

  it("leaves every other host and every deeper path on the normal home page", () => {
    expect(diffuserHomeTarget("www.bazukifragrance.com", "/")).toBeNull();
    expect(diffuserHomeTarget("bazukiperfumes.com", "/")).toBeNull();
    expect(diffuserHomeTarget("localhost", "/")).toBeNull();
    expect(diffuserHomeTarget("www.bazuki360aroma.com", "/shop/diffusers")).toBeNull();
    expect(diffuserHomeTarget("www.bazuki360aroma.com", "/business")).toBeNull();
  });
});
