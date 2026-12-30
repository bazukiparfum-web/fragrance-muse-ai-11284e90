import { describe, expect, it } from "vitest";
import { isCheckoutPaused } from "./checkoutPause";

const line = (tags: string[], productType = "") => ({ product: { node: { tags, productType } } as never });

describe("checkout pause until UPI is live", () => {
  it("closes checkout when the cart holds a car freshener", () => {
    expect(isCheckoutPaused([line(["car-freshener"])], true)).toBe(true);
  });
  it("closes checkout when the cart holds a room freshener", () => {
    expect(isCheckoutPaused([line([], "Room Freshener")], true)).toBe(true);
    expect(isCheckoutPaused([line(["room-freshener"])], true)).toBe(true);
  });
  it("closes checkout for a mixed cart", () => {
    expect(isCheckoutPaused([line(["diffuser"]), line(["car-freshener"])], true)).toBe(true);
  });
  it("keeps checkout open for carts with only other products", () => {
    expect(isCheckoutPaused([line(["diffuser"]), line(["signature"])], true)).toBe(false);
    expect(isCheckoutPaused([], true)).toBe(false);
  });
  it("opens checkout for everything once the pause is switched off", () => {
    expect(isCheckoutPaused([line(["car-freshener"]), line([], "Room Freshener")], false)).toBe(false);
  });
  it("keeps car and room freshener checkout open with the live-payments default", () => {
    expect(isCheckoutPaused([line(["car-freshener"]), line([], "Room Freshener")])).toBe(false);
  });
});
