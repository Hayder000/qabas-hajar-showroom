'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Check, ShoppingBag, X } from 'lucide-react';
import { getProductBySlug, getVariantOrDefault } from '@/data/catalog';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import type { AppLocale } from '@/i18n/routing';
import { GALLERY_EASE } from '@/components/ui/ShowroomMotion';

export function AddToCartToast() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Cart');
  const hydrated = useHasHydrated();

  const cartFeedback = useShowroomStore((s) => s.cartFeedback);
  const dismissCartFeedback = useShowroomStore((s) => s.dismissCartFeedback);
  const openCart = useShowroomStore((s) => s.openCart);

  useEffect(() => {
    if (!cartFeedback) return;
    const timer = window.setTimeout(() => {
      dismissCartFeedback();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [cartFeedback, dismissCartFeedback]);

  const product = hydrated && cartFeedback ? getProductBySlug(cartFeedback.productSlug) : undefined;
  const variant =
    product && cartFeedback ? getVariantOrDefault(product, cartFeedback.variantId) : undefined;

  return (
    <div className="no-print pointer-events-none fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 sm:inset-x-auto sm:end-6 lg:bottom-6">
      <AnimatePresence mode="wait">
        {cartFeedback && product && variant ? (
          <motion.div
            key={cartFeedback.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.34, ease: GALLERY_EASE }}
            className="border-bronze/50 bg-basalt text-plaster pointer-events-auto flex w-full items-center gap-3 border p-3 shadow-2xl sm:w-[372px]"
          >
            <div className="bg-plinth h-12 w-11 shrink-0 overflow-hidden">
              <img
                src={variant.thumbSrc}
                alt={product.name[locale]}
                width={44}
                height={48}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-bronze flex items-center gap-1 text-[11px] font-semibold">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('addedToastTitle')}</span>
              </p>
              <p className="truncate text-sm font-medium text-white">{product.name[locale]}</p>
              <p className="text-plaster/75 truncate text-xs">{variant.name[locale]}</p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={openCart}
                className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium text-white transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('viewCart')}</span>
              </button>
              <button
                type="button"
                onClick={dismissCartFeedback}
                aria-label={t('close')}
                className="text-plaster/80 inline-flex min-h-[44px] min-w-[44px] items-center justify-center transition-colors hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
