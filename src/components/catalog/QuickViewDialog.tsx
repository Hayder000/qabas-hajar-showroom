'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useLocale, useTranslations } from 'next-intl';
import { Box, X } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { getVariantOrDefault, getVariantPriceJod } from '@/data/catalog';
import { useShowroomStore } from '@/store/useShowroomStore';
import {
  GALLERY_EASE,
  PANEL_ENTER_TRANSITION,
  PANEL_EXIT_TRANSITION,
} from '@/components/ui/ShowroomMotion';
import type { Product } from '@/types/showroom';

interface QuickViewDialogProps {
  product: Product | null;
  initialVariantId?: string;
  onClose: () => void;
}

export function QuickViewDialog({ product, initialVariantId, onClose }: QuickViewDialogProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('QuickView');
  const tCard = useTranslations('ProductCard');
  const addToCart = useShowroomStore((s) => s.addToCart);

  const [variantId, setVariantId] = useState<string>(
    () => initialVariantId ?? product?.variants[0]?.id ?? '',
  );

  const activeVariant = product ? getVariantOrDefault(product, variantId) : null;
  const price = product && activeVariant ? getVariantPriceJod(product, activeVariant) : 0;

  return (
    <Dialog.Root open={Boolean(product)} onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <AnimatePresence>
        {product && activeVariant ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={PANEL_EXIT_TRANSITION}
                className="bg-basalt/50 fixed inset-0 z-50 backdrop-blur-[2px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <motion.div
                dir={locale === 'ar' ? 'rtl' : 'ltr'}
                initial={{ opacity: 0, scale: 0.96, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 10 }}
                transition={PANEL_ENTER_TRANSITION}
                className="border-hairline bg-chalk fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[88svh] w-auto max-w-3xl -translate-y-1/2 overflow-y-auto overscroll-contain border p-5 shadow-2xl outline-none sm:p-6"
              >
                <div className="border-hairline flex items-center justify-between border-b pb-3">
                  <Dialog.Title className="font-display-title text-basalt text-lg font-semibold">
                    {product.name[locale]}
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={t('title')}
                      className="border-hairline text-basalt hover:border-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border transition-colors"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-5 grid gap-6 md:grid-cols-2">
                  <div className="border-hairline bg-plinth aspect-[5/6] overflow-hidden border">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeVariant.id}
                        src={activeVariant.posterSrc}
                        alt={`${product.name[locale]} — ${activeVariant.name[locale]}`}
                        width={1000}
                        height={1200}
                        initial={{ opacity: 0.35 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0.35 }}
                        transition={{ duration: 0.22, ease: GALLERY_EASE }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                  </div>

                  <div className="flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-slate text-sm">{product.subtitle[locale]}</p>
                        <bdi dir="ltr" className="text-basalt text-lg font-semibold">
                          {formatJod(price, locale)}
                        </bdi>
                      </div>

                      <p className="text-slate text-sm leading-relaxed">
                        {product.description[locale]}
                      </p>

                      <div className="border-hairline border-y py-3 text-sm">
                        <span className="text-slate">{t('dimensionsLabel')}: </span>
                        <bdi dir="ltr" className="text-basalt font-medium">
                          {t('dimensionsValue', {
                            w: product.dimensionsCm.width,
                            d: product.dimensionsCm.depth,
                            h: product.dimensionsCm.height,
                          })}
                        </bdi>
                      </div>

                      <div className="space-y-2">
                        <p className="text-basalt text-sm font-medium">
                          {t('finishLabel')}:{' '}
                          <span className="text-bronze">{activeVariant.name[locale]}</span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {product.variants.map((variant) => {
                            const selected = variant.id === activeVariant.id;
                            return (
                              <motion.button
                                key={variant.id}
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setVariantId(variant.id)}
                                aria-pressed={selected}
                                className={`inline-flex min-h-[44px] items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors ${
                                  selected
                                    ? 'border-bronze bg-plinth text-basalt'
                                    : 'border-hairline bg-chalk text-slate hover:border-bronze'
                                }`}
                              >
                                <span
                                  className="border-basalt/20 h-4 w-4 rounded-full border"
                                  style={{ backgroundColor: variant.swatchHex }}
                                  aria-hidden="true"
                                />
                                <span>{variant.name[locale]}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        disabled={!activeVariant.inStock}
                        onClick={() => {
                          addToCart(product.slug, activeVariant.id, 1);
                          onClose();
                        }}
                        className="bg-bronze hover:bg-bronze-hover disabled:bg-hairline disabled:text-slate min-h-[48px] w-full px-5 py-3 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed"
                      >
                        {activeVariant.inStock ? t('addToCart') : tCard('outOfStock')}
                      </motion.button>
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={onClose}
                        className="border-basalt bg-chalk text-basalt hover:bg-plaster flex min-h-[48px] w-full items-center justify-center gap-2 border px-5 py-3 text-sm font-medium transition-colors"
                      >
                        <Box className="h-4 w-4" aria-hidden="true" />
                        <span>{t('open3dPage')}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
