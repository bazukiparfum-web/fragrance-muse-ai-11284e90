// Execute the real deployed handler source with in-memory storage and a fail-closed
// provider transport. No live credentials, payments, orders or network are used.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { webcrypto } from "node:crypto";
import ts from "typescript";
import { z } from "zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleCors, judgePayment, razorpayRequest, signPayment, verifyPaymentSignature } from "../../supabase/functions/_shared/magicCheckout";

const ORDER = "order_SafeTest123";
const PAYMENT = "pay_SafeTest123";
const SECRET = "local-fixture-only-not-a-real-key";
const SHOPIFY_ORDER = "987654321";
const STATUS_URL = "https://safe-test.example/orders/987654321";
const source = readFileSync("supabase/functions/magic-complete-order/index.ts", "utf8");
// Replace only runtime imports; the handler and all its decisions stay unchanged.
const executable = ts.transpileModule(source.replace(/^import .*;\r?\n/gm, ""), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
}).outputText;

afterEach(() => vi.unstubAllGlobals());

function fixture(options: { status?: string; providerOrder?: string; method?: string; completionFails?: boolean } = {}) {
  const row: Record<string, unknown> = {
    id: "local-row", razorpay_order_id: ORDER, status: "created",
    razorpay_payment_id: null, shopify_order_id: null, order_status_url: null,
  };
  const calls: Array<{ url: string; method: string; body: unknown }> = [];
  const transport = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, body });
    if (url === `https://api.razorpay.com/v1/payments/${PAYMENT}` && method === "GET") {
      return Response.json({ id: PAYMENT, order_id: options.providerOrder ?? ORDER,
        status: options.status ?? "captured", method: options.method ?? "upi",
        amount: 432800, currency: "INR" });
    }
    if (url === "https://api.razorpay.com/v1/1cc/shopify/complete?key_id=rzp_test_LOCALFIXTURE" && method === "POST") {
      expect(body).toEqual({ razorpay_payment_id: PAYMENT, razorpay_order_id: ORDER });
      return options.completionFails
        ? Response.json({ error: { code: "FIXTURE_FAILURE" } }, { status: 502 })
        : Response.json({ shopify_order_id: SHOPIFY_ORDER, order_status_url: STATUS_URL });
    }
    throw new Error(`Unexpected network request blocked: ${method} ${url}`);
  });
  vi.stubGlobal("fetch", transport);
  vi.stubGlobal("crypto", webcrypto);

  const createClient = () => ({ from: (table: string) => {
    expect(table).toBe("magic_orders");
    let patch: Record<string, unknown> | undefined;
    let claim = false;
    let filters: Array<[string, unknown]> = [];
    const result = () => {
      const matches = filters.every(([key, value]) => row[key] === value);
      if (!matches) return { data: [], error: null };
      if (patch) {
        if (claim && row.status !== "created") return { data: [], error: null };
        Object.assign(row, patch);
        return { data: [{ id: row.id }], error: null };
      }
      return { data: { ...row }, error: null };
    };
    const query = {
      select: (_columns: string) => query,
      update: (value: Record<string, unknown>) => { patch = value; return query; },
      eq: (key: string, value: unknown) => { filters.push([key, value]); return query; },
      or: (_filter: string) => { claim = true; return query; },
      maybeSingle: async () => result(),
      then: (resolve: (value: ReturnType<typeof result>) => unknown, reject?: (reason: unknown) => unknown) => Promise.resolve(result()).then(resolve, reject),
    };
    return query;
  } });

  let handler!: (req: Request) => Promise<Response>;
  runInNewContext(executable, {
    createClient, z, handleCors, judgePayment, razorpayRequest, verifyPaymentSignature,
    Request, Response, Date, console: { error: vi.fn() },
    Deno: {
      env: { get: (name: string) => ({ RAZORPAY_KEY_ID: "rzp_test_LOCALFIXTURE", RAZORPAY_KEY_SECRET: SECRET,
        SUPABASE_URL: "https://local.invalid", SUPABASE_SERVICE_ROLE_KEY: "local-fixture" })[name] },
      serve: (fn: typeof handler) => { handler = fn; },
    },
  });
  const submit = async (signature?: string) => handler(new Request("https://local.invalid/magic-complete-order", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: "https://www.bazukifragrance.com" },
    body: JSON.stringify({ razorpay_payment_id: PAYMENT, razorpay_order_id: ORDER,
      razorpay_signature: signature ?? await signPayment(ORDER, PAYMENT, SECRET) }),
  }));
  return { row, calls, submit };
}

describe("No-charge Magic Checkout confirmation flow (mock providers)", () => {
  it("confirms the signed captured payment, requests its matching Shopify order and saves the returned order", async () => {
    const f = fixture();
    const response = await f.submit();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "completed", shopify_order_id: SHOPIFY_ORDER, order_status_url: STATUS_URL,
      paid_amount: 4328, paid_currency: "INR" });
    expect(f.calls.map(c => c.method)).toEqual(["GET", "POST"]);
    expect(f.row).toMatchObject({ status: "completed", razorpay_order_id: ORDER,
      razorpay_payment_id: PAYMENT, shopify_order_id: SHOPIFY_ORDER, order_status_url: STATUS_URL,
      result: { paid_amount: 4328, paid_currency: "INR" } });
  });

  it("returns the same saved order on retry without making another provider call", async () => {
    const f = fixture();
    await f.submit();
    const response = await f.submit();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ shopify_order_id: SHOPIFY_ORDER, paid_amount: 4328, paid_currency: "INR" });
    expect(f.calls).toHaveLength(2);
  });

  it("rejects forged payment success before calling any provider", async () => {
    const f = fixture();
    const response = await f.submit("0".repeat(64));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: "invalid_signature" });
    expect(f.calls).toHaveLength(0);
    expect(f.row.status).toBe("created");
  });

  it.each([
    [{ status: "authorized" }, "not_captured", 409],
    [{ providerOrder: "order_Other123" }, "wrong_order", 400],
    [{ method: "cod" }, "cod_not_supported", 409],
  ])("does not create a Shopify order for an unaccepted payment: %j", async (options, error, status) => {
    const f = fixture(options);
    const response = await f.submit();
    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ error });
    expect(f.calls).toHaveLength(1);
    expect(f.row.status).toBe("created");
  });

  it("leaves confirmation retryable if the provider cannot create the Shopify order", async () => {
    const f = fixture({ completionFails: true });
    const response = await f.submit();
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "completion_failed" });
    expect(f.row.status).toBe("created");
    expect(f.row.shopify_order_id).toBeNull();
  });
});