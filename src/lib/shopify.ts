import { toast } from 'sonner';
import { matchingCartLine } from './cartLineIdentity';
import { cartRejectionMessage } from './cartAcceptance';

// Shopify Storefront API Configuration
export const SHOPIFY_API_VERSION = '2026-10';
export const SHOPIFY_STORE_PERMANENT_DOMAIN = 'jg651i-6z.myshopify.com';
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
export const SHOPIFY_STOREFRONT_TOKEN = '95b86894e26ad7e37bd04e955084497e';

// Customer-facing checkout domain. API calls stay on the myshopify domain above.
export const SHOPIFY_CHECKOUT_DOMAIN = 'shop.bazukifragrance.com';

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    tags?: string[];
    productType?: string;
    priceRange: {
      minVariantPrice: {
        amount: string;
        currencyCode: string;
      };
    };
    images: {
      edges: Array<{
        node: {
          url: string;
          altText: string | null;
        };
      }>;
    };
    variants: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          price: {
            amount: string;
            currencyCode: string;
          };
          availableForSale: boolean;
          compareAtPrice?: { amount: string; currencyCode: string } | null;
          quantityAvailable?: number | null;
          selectedOptions: Array<{
            name: string;
            value: string;
          }>;
        };
      }>;
    };
    options: Array<{
      name: string;
      values: string[];
    }>;
  };
}

export const STOREFRONT_QUERY = `
  query GetProducts($first: Int!, $query: String) {
    products(first: $first, query: $query) {
      edges {
        node {
          id
          title
          description
          handle
          tags
          productType
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
          images(first: 5) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 10) {
            edges {
              node {
                id
                title
                price {
                  amount
                  currencyCode
                }
                compareAtPrice { amount currencyCode }
                availableForSale
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
          options {
            name
            values
          }
        }
      }
    }
  }
`;

export const CART_QUERY = `
  query cart($id: ID!) {
    cart(id: $id) { id totalQuantity }
  }
`;

export const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 100) { edges { node { id quantity merchandise { ... on ProductVariant { id } } } } }
      }
      warnings { code message }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 100) { edges { node { id quantity attributes { key value } merchandise { ... on ProductVariant { id } } } } }
      }
      warnings { code message }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { id }
      warnings { code message }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { id }
      userErrors { field message }
    }
  }
`;

export async function storefrontApiRequest(query: string, variables: any = {}) {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify: Payment required", {
      description: "Shopify API access requires an active billing plan. Visit https://admin.shopify.com to upgrade.",
    });
    return null;
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();

  if (data.errors) {
    // If we still got usable data (partial response), warn and return it.
    if (data.data) {
      console.warn("[Shopify] Partial response with errors:", data.errors);
      return data;
    }
    throw new Error(`Error calling Shopify: ${data.errors.map((e: any) => e.message).join(', ')}`);
  }

  return data;
}

export async function fetchShopifyProducts(first: number = 10, query?: string): Promise<ShopifyProduct[]> {
  try {
    const data = await storefrontApiRequest(STOREFRONT_QUERY, { first, query });
    if (!data) return [];
    const edges = data?.data?.products?.edges ?? [];
    return edges;
  } catch (err) {
    console.error("[Shopify] fetchShopifyProducts failed:", err);
    return [];
  }
}

export const PRODUCT_BY_HANDLE_QUERY = `
  query GetProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      title
      description
      descriptionHtml
      handle
      tags
      productType
      priceRange {
        minVariantPrice { amount currencyCode }
      }
      images(first: 10) {
        edges { node { url altText } }
      }
      variants(first: 20) {
        edges {
          node {
            id
            title
            price { amount currencyCode }
            compareAtPrice { amount currencyCode }
            availableForSale
            selectedOptions { name value }
          }
        }
      }
      options { name values }
    }
  }
`;

export async function fetchShopifyProductByHandle(handle: string): Promise<ShopifyProduct['node'] | null> {
  const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
  if (!data) return null;
  return data.data?.productByHandle || null;
}

// Cart helper functions
function formatCheckoutUrl(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    // Rewrite the customer-facing checkout hostname to the custom domain,
    // while keeping all API traffic on the myshopify.com domain.
    if (SHOPIFY_CHECKOUT_DOMAIN) {
      url.hostname = SHOPIFY_CHECKOUT_DOMAIN;
      url.protocol = 'https:';
    }
    url.searchParams.set('channel', 'online_store');
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

function isCartNotFoundError(userErrors: Array<{ field: string[] | null; message: string }>): boolean {
  return userErrors.some(e => e.message.toLowerCase().includes('cart not found') || e.message.toLowerCase().includes('does not exist'));
}

export interface CartAttribute { key: string; value: string }

export interface CartItemInput {
  variantId: string;
  quantity: number;
  attributes?: CartAttribute[];
}

function buildLineInput(item: CartItemInput) {
  const line: Record<string, unknown> = {
    quantity: item.quantity,
    merchandiseId: item.variantId,
  };
  if (item.attributes && item.attributes.length > 0) {
    line.attributes = item.attributes.map((a) => ({ key: a.key, value: a.value }));
  }
  return line;
}

export async function createShopifyCart(item: CartItemInput): Promise<{ cartId: string; checkoutUrl: string; lineId: string } | null> {
  const data = await storefrontApiRequest(CART_CREATE_MUTATION, {
    input: { lines: [buildLineInput(item)] },
  });

  if (data?.data?.cartCreate?.userErrors?.length > 0) {
    console.error('Cart creation failed:', data.data.cartCreate.userErrors);
    return null;
  }

  const cart = data?.data?.cartCreate?.cart;
  const rejection = cartRejectionMessage(data?.data?.cartCreate?.warnings, cart?.lines?.edges?.[0]?.node?.quantity);
  if (rejection) {
    toast.error(rejection, { position: 'top-center' });
    return null;
  }
  if (!cart?.checkoutUrl) return null;

  const lineId = cart.lines.edges[0]?.node?.id;
  if (!lineId) return null;

  return { cartId: cart.id, checkoutUrl: formatCheckoutUrl(cart.checkoutUrl), lineId };
}

export async function addLineToShopifyCart(cartId: string, item: CartItemInput): Promise<{ success: boolean; lineId?: string; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [buildLineInput(item)],
  });

  const userErrors = data?.data?.cartLinesAdd?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error('Add line failed:', userErrors);
    return { success: false };
  }

  // Match the full combo, not an arbitrary line for the same product variant.
  const lines: Array<{ node: { id: string; quantity: number; merchandise: { id: string }; attributes?: CartAttribute[] } }> = data?.data?.cartLinesAdd?.cart?.lines?.edges || [];
  const newLine = matchingCartLine(lines, item.variantId, item.attributes);
  const rejection = cartRejectionMessage(data?.data?.cartLinesAdd?.warnings, newLine?.node.quantity);
  if (rejection) {
    toast.error(rejection, { position: 'top-center' });
    return { success: false };
  }
  return { success: !!newLine, lineId: newLine?.node.id };
}

export async function updateShopifyCartLine(cartId: string, lineId: string, quantity: number): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_UPDATE_MUTATION, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });

  const userErrors = data?.data?.cartLinesUpdate?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error('Update line failed:', userErrors);
    return { success: false };
  }
  const rejection = cartRejectionMessage(data?.data?.cartLinesUpdate?.warnings);
  if (rejection) {
    toast.error(rejection, { position: 'top-center' });
    return { success: false };
  }
  return { success: !!data?.data?.cartLinesUpdate?.cart };
}

export async function removeLineFromShopifyCart(cartId: string, lineId: string): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_REMOVE_MUTATION, {
    cartId,
    lineIds: [lineId],
  });

  const userErrors = data?.data?.cartLinesRemove?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error('Remove line failed:', userErrors);
    return { success: false };
  }
  return { success: true };
}

/** Diffusers and diffuser fragrance oils belong together in suggestions. */
export function isDiffuserProduct(p: { tags?: string[] }): boolean {
  return (p.tags ?? []).some((t) => t.toLowerCase() === "diffuser");
}
export function isDiffuserFamily(p: { title?: string; tags?: string[]; productType?: string }): boolean {
  const tags = (p.tags ?? []).map((t) => t.toLowerCase());
  if (tags.includes("diffuser") || tags.includes("diffuser-oil")) return true;
  return /\boil\b/i.test(`${p.title ?? ""} ${p.productType ?? ""}`);
}
export const DIFFUSER_FAMILY_QUERY = "tag:diffuser OR tag:diffuser-oil OR title:*oil* OR product_type:*oil*";

/** Oils matching a diffuser: tagged `for-<handle>`; if none are tagged that way, all oils. */
export function matchingOils<T extends { handle?: string; title?: string; tags?: string[]; productType?: string }>(
  diffuser: { handle: string },
  products: T[],
): T[] {
  const oils = products.filter((p) => isDiffuserFamily(p) && !isDiffuserProduct(p));
  const tag = `for-${diffuser.handle}`.toLowerCase();
  const tagged = oils.filter((o) => (o.tags ?? []).some((t) => t.toLowerCase() === tag));
  return tagged.length ? tagged : oils;
}
