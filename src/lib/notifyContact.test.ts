import { describe, expect, it } from "vitest";
import { parseContact } from "./notifyContact";

describe("Notify me contact", () => {
  it("accepts an Indian mobile number in common formats", () => {
    for (const input of ["9876543210", "+91 98765 43210", "098765-43210", "919876543210"]) {
      expect(parseContact(input)).toEqual({ ok: true, phone: "+919876543210", email: null });
    }
  });
  it("accepts an email address", () => {
    expect(parseContact(" Asha@Example.com ")).toEqual({ ok: true, phone: null, email: "asha@example.com" });
  });
  it("rejects anything that is neither", () => {
    for (const input of ["", "12345", "1234567890", "asha@", "hello"]) {
      expect(parseContact(input).ok).toBe(false);
    }
  });
});
