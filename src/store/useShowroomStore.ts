'use client';

import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, DemoOrder } from '@/types/showroom';

export const PROMO_CODES: Record<string, number> = {
  QABAS10: 0.1,
  AMMAN15: 0.15,
};

interface CartFeedback {
  id: number;
  productSlug: string;
  variantId: string;
  quantity: number;
}

interface ShowroomState {
  cart: CartItem[];
  cartOpen: boolean;
  cartFeedback: CartFeedback | null;
  promoCode: string | null;
  wishlist: string[];
  compareSlugs: string[];
  recentlyViewed: string[];
  newsletterEmail: string | null;
  lastOrder: DemoOrder | null;

  openCart: () => void;
  closeCart: () => void;
  dismissCartFeedback: () => void;
  addToCart: (productSlug: string, variantId: string, quantity?: number) => void;
  updateQuantity: (productSlug: string, variantId: string, quantity: number) => void;
  removeFromCart: (productSlug: string, variantId: string) => void;
  clearCart: () => void;
  applyPromoCode: (rawCode: string) => { valid: boolean; code: string | null };
  clearPromoCode: () => void;

  toggleWishlist: (productSlug: string) => void;
  toggleCompare: (productSlug: string) => { added: boolean; limitReached: boolean };
  removeCompare: (productSlug: string) => void;
  clearCompare: () => void;
  recordRecentlyViewed: (productSlug: string) => void;
  setNewsletterEmail: (email: string) => void;
  setLastOrder: (order: DemoOrder) => void;
}

export const useShowroomStore = create<ShowroomState>()(
  persist(
    (set, get) => ({
      cart: [],
      cartOpen: false,
      cartFeedback: null,
      promoCode: null,
      wishlist: [],
      compareSlugs: [],
      recentlyViewed: [],
      newsletterEmail: null,
      lastOrder: null,

      openCart: () => set({ cartOpen: true, cartFeedback: null }),
      closeCart: () => set({ cartOpen: false }),
      dismissCartFeedback: () => set({ cartFeedback: null }),

      addToCart: (productSlug, variantId, quantity = 1) =>
        set((state) => {
          const safeQty = Math.max(1, quantity);
          const feedback: CartFeedback = {
            id: Date.now(),
            productSlug,
            variantId,
            quantity: safeQty,
          };
          const existing = state.cart.find(
            (item) => item.productSlug === productSlug && item.variantId === variantId,
          );
          if (existing) {
            return {
              cartFeedback: feedback,
              cart: state.cart.map((item) =>
                item.productSlug === productSlug && item.variantId === variantId
                  ? { ...item, quantity: Math.min(20, item.quantity + safeQty) }
                  : item,
              ),
            };
          }
          return {
            cartFeedback: feedback,
            cart: [...state.cart, { productSlug, variantId, quantity: safeQty }],
          };
        }),

      updateQuantity: (productSlug, variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              cart: state.cart.filter(
                (item) => !(item.productSlug === productSlug && item.variantId === variantId),
              ),
            };
          }
          return {
            cart: state.cart.map((item) =>
              item.productSlug === productSlug && item.variantId === variantId
                ? { ...item, quantity: Math.min(20, quantity) }
                : item,
            ),
          };
        }),

      removeFromCart: (productSlug, variantId) =>
        set((state) => ({
          cart: state.cart.filter(
            (item) => !(item.productSlug === productSlug && item.variantId === variantId),
          ),
        })),

      clearCart: () => set({ cart: [], promoCode: null }),

      applyPromoCode: (rawCode) => {
        const normalized = rawCode.trim().toUpperCase();
        if (normalized && PROMO_CODES[normalized]) {
          set({ promoCode: normalized });
          return { valid: true, code: normalized };
        }
        return { valid: false, code: null };
      },

      clearPromoCode: () => set({ promoCode: null }),

      toggleWishlist: (productSlug) =>
        set((state) => {
          const exists = state.wishlist.includes(productSlug);
          return {
            wishlist: exists
              ? state.wishlist.filter((s) => s !== productSlug)
              : [...state.wishlist, productSlug],
          };
        }),

      toggleCompare: (productSlug) => {
        const current = get().compareSlugs;
        if (current.includes(productSlug)) {
          set({ compareSlugs: current.filter((s) => s !== productSlug) });
          return { added: false, limitReached: false };
        }
        if (current.length >= 3) {
          return { added: false, limitReached: true };
        }
        set({ compareSlugs: [...current, productSlug] });
        return { added: true, limitReached: false };
      },

      removeCompare: (productSlug) =>
        set((state) => ({
          compareSlugs: state.compareSlugs.filter((s) => s !== productSlug),
        })),

      clearCompare: () => set({ compareSlugs: [] }),

      recordRecentlyViewed: (productSlug) =>
        set((state) => {
          const filtered = state.recentlyViewed.filter((s) => s !== productSlug);
          return { recentlyViewed: [productSlug, ...filtered].slice(0, 6) };
        }),

      setNewsletterEmail: (email) => set({ newsletterEmail: email }),

      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    {
      name: 'qabas-hajar-showroom-v1',
      partialize: (state) => ({
        cart: state.cart,
        promoCode: state.promoCode,
        wishlist: state.wishlist,
        compareSlugs: state.compareSlugs,
        recentlyViewed: state.recentlyViewed,
        newsletterEmail: state.newsletterEmail,
        lastOrder: state.lastOrder,
      }),
    },
  ),
);

const emptySubscribe = () => () => {};

export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
