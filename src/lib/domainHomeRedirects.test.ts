import { describe, expect, it } from "vitest";
import { domainHomeTarget } from "./domainHomeRedirects";

describe("bazuki360aroma.com home redirect", () => {
  it("sends the bare home page on both 360aroma hosts to the business page", () => {
    expect(domainHomeTarget("www.bazuki360aroma.com", "/")).toBe("/business");
    expect(domainHomeTarget("bazuki360aroma.com", "/")).toBe("/business");
    expect(domainHomeTarget("WWW.BAZUKI360AROMA.COM", "/")).toBe("/business");
  });

  it("leaves every other host and every deeper path on the normal home page", () => {
    expect(domainHomeTarget("www.bazukifragrance.com", "/")).toBeNull();
    expect(domainHomeTarget("bazukiperfumes.com", "/")).toBeNull();
    expect(domainHomeTarget("localhost", "/")).toBeNull();
    expect(domainHomeTarget("www.bazuki360aroma.com", "/shop/diffusers")).toBeNull();
    expect(domainHomeTarget("www.bazuki360aroma.com", "/business")).toBeNull();
  });
});
