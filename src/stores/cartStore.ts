import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  ShopifyProduct,
  CartAttribute,
  CART_QUERY,
  storefrontApiRequest,
  createShopifyCart,
  addLineToShopifyCart,
  updateShopifyCartLine,
  removeLineFromShopifyCart,
} from '@/lib/shopify';
import { trackAddToCart } from '@/lib/metaPixel';

export interface CartItem {
  lineId: string | null;
  product: ShopifyProduct;
  variantId: string;
  variantTitle: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  quantity: number;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
  attributes?: CartAttribute[];
}

function attrKey(attrs?: CartAttribute[]): string {
  if (!attrs || attrs.length === 0) return '';
  return attrs
    .slice()
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((a) => `${a.key}=${a.value}`)
    .join('|');
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  isDrawerOpen: boolean;

  addItem: (item: Omit<CartItem, 'lineId'>) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  updateLineQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  getCheckoutUrl: () => string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  setDrawerOpen: (open: boolean) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      isLoading: false,
      isSyncing: false,
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      setDrawerOpen: (open) => set({ isDrawerOpen: open }),

      addItem: async (item) => {
        const handle = item.product?.node?.handle || '';
        const isCustomScent = handle.startsWith('custom-scent-') || handle.startsWith('custom-');
        const is30ml = item.selectedOptions?.some(
          (o) => o.name === 'Size' && /^30\s?ml$/i.test(o.value)
        );
        if (isCustomScent && is30ml) {
          const { toast } = await import('sonner');
          toast.error('30ml custom scents are sold only as the 3-bottle Discovery Set.');
          return false;
        }

        const itemKey = attrKey(item.attributes);
        const { items, cartId, clearCart } = get();
        // Only merge with an existing item if BOTH the variant AND the attributes match.
        const existingItem = items.find(
          (i) => i.variantId === item.variantId && attrKey(i.attributes) === itemKey
        );

        set({ isLoading: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart({
              variantId: item.variantId,
              quantity: item.quantity,
              attributes: item.attributes,
            });
            if (!result) return false;
            set({
              cartId: result.cartId,
              checkoutUrl: result.checkoutUrl,
              items: [{ ...item, lineId: result.lineId }],
            });
            trackAddToCart({ variantId: item.variantId, title: item.product?.node?.title ?? "", amount: item.price.amount, currencyCode: item.price.currencyCode, quantity: item.quantity });
            return true;
          } else if (existingItem) {
            const newQuantity = existingItem.quantity + item.quantity;
            if (!existingItem.lineId) {
              console.error('Cannot update quantity for item without lineId');
              return false;
            }
            const result = await updateShopifyCartLine(cartId, existingItem.lineId, newQuantity);
            if (result.success) {
              const currentItems = get().items;
              set({
                items: currentItems.map((i) =>
                  i.lineId === existingItem.lineId ? { ...i, quantity: newQuantity } : i,
                ),
              });
              trackAddToCart({ variantId: item.variantId, title: item.product?.node?.title ?? "", amount: item.price.amount, currencyCode: item.price.currencyCode, quantity: item.quantity });
            return true;
            }
            if (result.cartNotFound) clearCart();
            return false;
          } else {
            const result = await addLineToShopifyCart(cartId, {
              variantId: item.variantId,
              quantity: item.quantity,
              attributes: item.attributes,
            });
            if (result.success) {
              const currentItems = get().items;
              set({ items: [...currentItems, { ...item, lineId: result.lineId ?? null }] });
              trackAddToCart({ variantId: item.variantId, title: item.product?.node?.title ?? "", amount: item.price.amount, currencyCode: item.price.currencyCode, quantity: item.quantity });
            return true;
            }
            if (result.cartNotFound) clearCart();
            return false;
          }
        } catch (error) {
          console.error('Failed to add item:', error);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(variantId);
          return;
        }
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, item.lineId, quantity);
          if (result.success) {
            const currentItems = get().items;
            set({
              items: currentItems.map((i) =>
                i.lineId === item.lineId ? { ...i, quantity } : i,
              ),
            });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error('Failed to update quantity:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.success) {
            const currentItems = get().items;
            const newItems = currentItems.filter((i) => i.lineId !== item.lineId);
            newItems.length === 0 ? clearCart() : set({ items: newItems });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error('Failed to remove item:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      updateLineQuantity: async (lineId, quantity) => {
        if (quantity <= 0) {
          await get().removeLine(lineId);
          return;
        }
        const { cartId, clearCart, items } = get();
        if (!cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, lineId, quantity);
          if (result.success) {
            set({
              items: items.map((i) => (i.lineId === lineId ? { ...i, quantity } : i)),
            });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error('Failed to update line:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      removeLine: async (lineId) => {
        const { cartId, clearCart, items } = get();
        if (!cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, lineId);
          if (result.success) {
            const newItems = items.filter((i) => i.lineId !== lineId);
            newItems.length === 0 ? clearCart() : set({ items: newItems });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error('Failed to remove line:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      clearCart: () => set({ items: [], cartId: null, checkoutUrl: null }),
      getCheckoutUrl: () => get().checkoutUrl,

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing) return;

        set({ isSyncing: true });
        try {
          const data = await storefrontApiRequest(CART_QUERY, { id: cartId });
          if (!data) return;
          const cart = data?.data?.cart;
          if (!cart || cart.totalQuantity === 0) clearCart();
        } catch (error) {
          console.error('Failed to sync cart with Shopify:', error);
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: 'shopify-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, cartId: state.cartId, checkoutUrl: state.checkoutUrl }),
    }
  )
);
