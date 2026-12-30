// Tells the cart whether Razorpay Magic Checkout is switched on, and the public key ID.
import { handleCors, isMagicEnabled } from "../_shared/magicCheckout.ts";

Deno.serve((req) => {
  const { response, cors } = handleCors(req);
  if (response) return response;
  return new Response(
    JSON.stringify({
      enabled: isMagicEnabled(Deno.env.get("MAGIC_CHECKOUT_ENABLED")),
      keyId: Deno.env.get("RAZORPAY_KEY_ID") ?? null,
    }),
    { headers: { ...cors, "Content-Type": "application/json" } },
  );
});
