'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Check, Eye, Heart, Plus, Scale } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { getVariantPriceJod, isProductInStock } from '@/data/catalog';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import { GALLERY_EASE } from './ShowroomMotion';
import type { Product } from '@/types/showroom';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product, variantId: string) => void;
  priorityImage?: boolean;
}

export function ProductCard({ product, onQuickView, priorityImage = false }: ProductCardProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('ProductCard');
  const hydrated = useHasHydrated();

  const [selectedVariantId, setSelectedVariantId] = useState<string>(product.variants[0]!.id);
  const [hasSwitchedVariant, setHasSwitchedVariant] = useState(false);
  const [compareNotice, setCompareNotice] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  const wishlist = useShowroomStore((s) => s.wishlist);
  const compareSlugs = useShowroomStore((s) => s.compareSlugs);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const toggleCompare = useShowroomStore((s) => s.toggleCompare);
  const addToCart = useShowroomStore((s) => s.addToCart);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]!;
  const price = getVariantPriceJod(product, activeVariant);
  const productAvailable = isProductInStock(product);
  const variantAvailable = activeVariant.inStock;

  const isWishlisted = hydrated && wishlist.includes(product.slug);
  const isCompared = hydrated && compareSlugs.includes(product.slug);

  function handleCompareClick() {
    const result = toggleCompare(product.slug);
    if (result.limitReached) {
      setCompareNotice(true);
      setTimeout(() => setCompareNotice(false), 2600);
    }
  }

  function handleAddToCartClick() {
    addToCart(product.slug, activeVariant.id, 1);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article className="group border-hairline bg-chalk flex flex-col border">
      <div className="bg-plinth relative aspect-[5/6] overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full focus-visible:outline-offset-[-4px]"
          aria-label={product.name[locale]}
        >
          <motion.div
            key={activeVariant.id}
            initial={hasSwitchedVariant ? { opacity: 0.45 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28, ease: GALLERY_EASE }}
            className="h-full w-full"
          >
            <img
              src={activeVariant.thumbSrc}
              alt={`${product.name[locale]} — ${activeVariant.name[locale]}`}
              width={560}
              height={672}
              loading={priorityImage ? 'eager' : 'lazy'}
              fetchPriority={priorityImage ? 'high' : undefined}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </motion.div>
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.isNew ? (
              <span className="bg-chalk/95 text-basalt px-2.5 py-1 text-xs font-medium">
                {t('newBadge')}
              </span>
            ) : null}
            {!productAvailable || !variantAvailable ? (
              <span className="bg-timber/90 text-plaster px-2.5 py-1 text-xs font-medium">
                {t('outOfStock')}
              </span>
            ) : null}
          </div>

          <div className="pointer-events-auto flex flex-col gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleWishlist(product.slug)}
              aria-label={isWishlisted ? t('removeWishlist') : t('addWishlist')}
              aria-pressed={isWishlisted}
              className={`inline-flex h-11 w-11 items-center justify-center border transition-colors ${
                isWishlisted
                  ? 'border-bronze bg-bronze text-white'
                  : 'border-hairline bg-chalk/95 text-basalt hover:border-bronze hover:text-bronze'
              }`}
            >
              <motion.span
                animate={isWishlisted ? { scale: [1, 1.24, 1] } : { scale: 1 }}
                transition={{ duration: 0.28, ease: GALLERY_EASE }}
                className="inline-flex"
              >
                <Heart
                  className="h-4 w-4"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </motion.span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleCompareClick}
              aria-label={isCompared ? t('removeCompare') : t('addCompare')}
              aria-pressed={isCompared}
              className={`inline-flex h-11 w-11 items-center justify-center border transition-colors ${
                isCompared
                  ? 'border-basalt bg-basalt text-white'
                  : 'border-hairline bg-chalk/95 text-basalt hover:border-bronze hover:text-bronze'
              }`}
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {compareNotice ? (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.24, ease: GALLERY_EASE }}
              className="bg-timber text-plaster absolute inset-x-3 bottom-3 px-3 py-2 text-center text-xs"
            >
              {t('compareLimit')}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="text-basalt hover:text-bronze inline-flex min-h-[46px] items-center text-base font-medium"
            >
              {product.name[locale]}
            </Link>
            <bdi dir="ltr" className="text-basalt shrink-0 text-sm font-semibold">
              {formatJod(price, locale)}
            </bdi>
          </div>
          <p className="text-slate text-xs">{product.subtitle[locale]}</p>
        </div>

        <div className="space-y-3 pt-1">
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label={product.name[locale]}
          >
            {product.variants.map((variant) => {
              const selected = variant.id === activeVariant.id;
              return (
                <motion.button
                  key={variant.id}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setSelectedVariantId(variant.id);
                    setHasSwitchedVariant(true);
                  }}
                  aria-label={t('selectFinish', { name: variant.name[locale] })}
                  aria-pressed={selected}
                  className="inline-flex h-11 w-11 items-center justify-center focus-visible:outline-offset-[-4px]"
                >
                  <span
                    className={`block h-5 w-5 rounded-full border transition-transform duration-200 ${
                      selected
                        ? 'border-basalt ring-bronze ring-offset-chalk scale-110 ring-2 ring-offset-2'
                        : 'border-hairline'
                    }`}
                    style={{ backgroundColor: variant.swatchHex }}
                  />
                </motion.button>
              );
            })}
            <span className="text-slate ms-1 text-xs">{activeVariant.name[locale]}</span>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={!variantAvailable}
              onClick={handleAddToCartClick}
              className="bg-bronze hover:bg-bronze-hover disabled:bg-hairline disabled:text-slate inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white transition-colors disabled:cursor-not-allowed sm:text-sm"
            >
              {justAdded ? (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {!variantAvailable ? t('outOfStock') : justAdded ? t('addedShort') : t('addToCart')}
              </span>
            </motion.button>

            {onQuickView ? (
              <button
                type="button"
                onClick={() => onQuickView(product, activeVariant.id)}
                aria-label={`${t('quickView')} — ${product.name[locale]}`}
                className="border-hairline bg-plaster text-basalt hover:border-bronze hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border px-3 transition-colors"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <Link
                href={`/products/${product.slug}`}
                aria-label={`${t('viewDetails')} — ${product.name[locale]}`}
                className="border-hairline bg-plaster text-basalt hover:border-bronze hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border px-3 transition-colors"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
