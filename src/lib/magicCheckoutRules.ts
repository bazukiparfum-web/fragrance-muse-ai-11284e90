// Decisions of the Razorpay Magic Checkout flow, kept free of browser and network code.

export interface MagicConfig {
  enabled: boolean;
  keyId: string | null;
}

/** Magic Checkout is used when it is switched on, or for a visitor who opened the site with ?magic_test=1. */
export function shouldUseMagic(config: MagicConfig | null | undefined, testFlag: boolean): boolean {
  return !!config?.keyId && (config.enabled || testFlag);
}

/**
 * Where a failure leads. Before payment the customer continues on Shopify checkout.
 * After payment they must never reach Shopify checkout, or they could pay twice:
 * the only way forward is confirming the order they already paid for.
 */
export function nextStepAfterFailure(paymentReceived: boolean): "shopify" | "confirm" {
  return paymentReceived ? "confirm" : "shopify";
}

export function hasMagicTestFlag(search: string): boolean {
  return new URLSearchParams(search).get("magic_test") === "1";
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export function readUtm(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim();
    if (value) utm[key] = value.slice(0, 300);
  }
  return utm;
}
