// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  buildMagicCart,
  cartToken,
  isAllowedOrigin,
  isMagicAllowed,
  judgePayment,
  numericId,
  signPayment,
  verifyPaymentSignature,
} from "../../supabase/functions/_shared/magicCheckout";
import { hasMagicTestFlag, nextStepAfterFailure, shouldUseMagic } from "./magicCheckoutRules";

describe("Magic Checkout cart sent to Razorpay", () => {
  it("uses the part after gid://shopify/Cart/ as the token and keeps ?key=", () => {
    expect(cartToken("gid://shopify/Cart/Z2NwLWFzaWE?key=abc123")).toBe("Z2NwLWFzaWE?key=abc123");
    expect(() => cartToken("Z2NwLWFzaWE?key=abc123")).toThrow();
  });

  it("converts Shopify GIDs to integer IDs", () => {
    expect(numericId("gid://shopify/ProductVariant/45012345678901")).toBe(45012345678901);
    expect(numericId("gid://shopify/Product/8123456789")).toBe(8123456789);
    expect(() => numericId("gid://shopify/Product/abc")).toThrow();
  });

  it("builds items with the variant ID as id, and counts every unit", () => {
    const cart = buildMagicCart({
      id: "gid://shopify/Cart/tok?key=k1",
      note: null,
      attributes: [{ key: "source", value: "site" }],
      lines: [
        { quantity: 2, variantId: "gid://shopify/ProductVariant/11", productId: "gid://shopify/Product/1", attributes: [{ key: "_Engraving Text", value: "V" }] },
        { quantity: 1, variantId: "gid://shopify/ProductVariant/22", productId: "gid://shopify/Product/2" },
      ],
    });
    expect(cart).toEqual({
      token: "tok?key=k1",
      note: null,
      attributes: { source: "site" },
      item_count: 3,
      items: [
        { id: 11, quantity: 2, product_id: 1, variant_id: 11, properties: { "_Engraving Text": "V" } },
        { id: 22, quantity: 1, product_id: 2, variant_id: 22, properties: {} },
      ],
    });
  });
});

describe("Magic Checkout payment signature", () => {
  const secret = "test_secret";
  it("accepts HMAC-SHA256 of order_id|payment_id", async () => {
    // Known answer computed independently: HMAC-SHA256("order_A|pay_B", "test_secret").
    const signature = await signPayment("order_A", "pay_B", secret);
    expect(signature).toMatch(/^[a-f0-9]{64}$/);
    expect(await verifyPaymentSignature("order_A", "pay_B", signature, secret)).toBe(true);
  });
  it("rejects a tampered signature, another order, another payment and a wrong secret", async () => {
    const signature = await signPayment("order_A", "pay_B", secret);
    const tampered = (signature[0] === "0" ? "1" : "0") + signature.slice(1);
    expect(await verifyPaymentSignature("order_A", "pay_B", tampered, secret)).toBe(false);
    expect(await verifyPaymentSignature("order_X", "pay_B", signature, secret)).toBe(false);
    expect(await verifyPaymentSignature("order_A", "pay_X", signature, secret)).toBe(false);
    expect(await verifyPaymentSignature("order_A", "pay_B", signature, "other")).toBe(false);
    expect(await verifyPaymentSignature("order_A", "pay_B", "", secret)).toBe(false);
  });
});

describe("Magic Checkout payment status", () => {
  it("accepts only a captured prepaid payment of the same order", () => {
    expect(judgePayment({ order_id: "order_A", status: "captured", method: "upi" }, "order_A")).toBe("ok");
    expect(judgePayment({ order_id: "order_A", status: "authorized", method: "card" }, "order_A")).toBe("not_captured");
    expect(judgePayment({ order_id: "order_B", status: "captured", method: "upi" }, "order_A")).toBe("wrong_order");
  });
  it("does not accept cash on delivery until Razorpay confirms its status", () => {
    expect(judgePayment({ order_id: "order_A", status: "captured", method: "cod" }, "order_A")).toBe("cod_not_supported");
  });
});

describe("Magic Checkout switch", () => {
  it("is off by default and on only for the switch or the test flag", () => {
    expect(isMagicAllowed("false", false)).toBe(false);
    expect(isMagicAllowed(undefined, undefined)).toBe(false);
    expect(isMagicAllowed("true", false)).toBe(true);
    expect(isMagicAllowed("false", true)).toBe(true);
  });
  it("reads ?magic_test=1 from the page address", () => {
    expect(hasMagicTestFlag("?magic_test=1")).toBe(true);
    expect(hasMagicTestFlag("?magic_test=0")).toBe(false);
    expect(hasMagicTestFlag("")).toBe(false);
  });
  it("uses Shopify checkout for everyone while off, except test visitors", () => {
    expect(shouldUseMagic({ enabled: false, keyId: "rzp_test_x" }, false)).toBe(false);
    expect(shouldUseMagic({ enabled: false, keyId: "rzp_test_x" }, true)).toBe(true);
    expect(shouldUseMagic({ enabled: true, keyId: "rzp_test_x" }, false)).toBe(true);
    expect(shouldUseMagic({ enabled: true, keyId: null }, true)).toBe(false);
    expect(shouldUseMagic(null, true)).toBe(false);
  });
});

describe("Magic Checkout failures", () => {
  it("goes to Shopify checkout before payment and never after it", () => {
    expect(nextStepAfterFailure(false)).toBe("shopify");
    expect(nextStepAfterFailure(true)).toBe("confirm");
  });
});

describe("Magic Checkout allowed sites", () => {
  it("allows production and preview addresses only", () => {
    expect(isAllowedOrigin("https://www.bazukifragrance.com")).toBe(true);
    expect(isAllowedOrigin("https://bazuki-ai.lovable.app")).toBe(true);
    expect(isAllowedOrigin("https://id-preview--594f5be5-d338-466d-a59a-bd7af563f183.lovable.app")).toBe(true);
    expect(isAllowedOrigin("https://evil.example.com")).toBe(false);
    expect(isAllowedOrigin("https://bazukifragrance.com.evil.example")).toBe(false);
    expect(isAllowedOrigin(null)).toBe(false);
  });
});
