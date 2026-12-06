'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Check, Heart, Minus, Plus, Scale, Star, Truck } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatDateLocalized, formatJod } from '@/lib/format';
import {
  getProductBySlug,
  getRelatedProducts,
  getVariantOrDefault,
  getVariantPriceJod,
} from '@/data/catalog';
import {
  calculateShippingFeeJod,
  FREE_SHIPPING_THRESHOLD_JOD,
  JORDAN_GOVERNORATES,
} from '@/data/governorates';
import { SEEDED_REVIEWS } from '@/data/reviews';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import { GALLERY_EASE } from '@/components/ui/ShowroomMotion';
import { LazyModelViewer } from './LazyModelViewer';
import { ProductCard } from '@/components/ui/ProductCard';
import type { Product } from '@/types/showroom';

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Product');
  const tCat = useTranslations('Categories');
  const tCard = useTranslations('ProductCard');
  const tCart = useTranslations('Cart');
  const hydrated = useHasHydrated();

  const [variantId, setVariantId] = useState<string>(product.variants[0]!.id);
  const [quantity, setQuantity] = useState<number>(1);
  const [governorateId, setGovernorateId] = useState<string>('amman');
  const [compareNotice, setCompareNotice] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  const wishlist = useShowroomStore((s) => s.wishlist);
  const compareSlugs = useShowroomStore((s) => s.compareSlugs);
  const recentlyViewed = useShowroomStore((s) => s.recentlyViewed);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const toggleCompare = useShowroomStore((s) => s.toggleCompare);
  const recordRecentlyViewed = useShowroomStore((s) => s.recordRecentlyViewed);

  useEffect(() => {
    recordRecentlyViewed(product.slug);
  }, [product.slug, recordRecentlyViewed]);

  const activeVariant = getVariantOrDefault(product, variantId);
  const unitPrice = getVariantPriceJod(product, activeVariant);
  const lineSubtotal = Number((unitPrice * quantity).toFixed(3));

  const selectedGov =
    JORDAN_GOVERNORATES.find((g) => g.id === governorateId) ?? JORDAN_GOVERNORATES[0]!;
  const standardFee = calculateShippingFeeJod({
    governorateId: selectedGov.id,
    deliveryMethod: 'standard',
    subtotalAfterDiscountJod: lineSubtotal,
  });

  const isWishlisted = hydrated && wishlist.includes(product.slug);
  const isCompared = hydrated && compareSlugs.includes(product.slug);

  const productReviews = SEEDED_REVIEWS.filter((r) => r.productSlug === product.slug);
  const displayedReviews = productReviews.length > 0 ? productReviews : SEEDED_REVIEWS.slice(0, 2);

  const recentProducts = (hydrated ? recentlyViewed : [])
    .filter((slug) => slug !== product.slug)
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is Product => Boolean(item))
    .slice(0, 4);

  const relatedProducts = getRelatedProducts(product, 4);

  function handleCompare() {
    const res = toggleCompare(product.slug);
    if (res.limitReached) {
      setCompareNotice(true);
      setTimeout(() => setCompareNotice(false), 2600);
    }
  }

  function handleAddToCart() {
    addToCart(product.slug, activeVariant.id, quantity);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pb-16">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="text-slate mb-6 flex flex-wrap items-center gap-2 text-xs"
      >
        <Link
          href="/"
          className="hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center px-1"
        >
          {t('breadcrumbHome')}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/catalog"
          className="hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center px-1"
        >
          {t('breadcrumbCatalog')}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/catalog?category=${product.category}`}
          className="hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center px-1"
        >
          {tCat(product.category)}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-basalt font-medium">{product.name[locale]}</span>
      </nav>

      {/* Main Split: 3D/Poster Stage + Configuration */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <LazyModelViewer product={product} variant={activeVariant} />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="border-hairline space-y-2 border-b pb-5">
            <div className="text-slate flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>{tCat(product.category)}</span>
              <span>
                {t('skuLabel')}: <bdi dir="ltr">{activeVariant.sku}</bdi>
              </span>
            </div>
            <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-4xl">
              {product.name[locale]}
            </h1>
            <p className="text-slate text-sm">{product.subtitle[locale]}</p>
            <p className="text-basalt pt-2 text-2xl font-semibold">
              <bdi dir="ltr">{formatJod(unitPrice, locale)}</bdi>
            </p>
          </div>

          <p className="text-slate text-sm leading-relaxed sm:text-base">
            {product.description[locale]}
          </p>

          {/* Finish & Color Variants */}
          <div className="space-y-2.5">
            <p className="text-basalt text-sm font-medium">
              {t('finishLabel')}:{' '}
              <span className="text-bronze font-semibold">{activeVariant.name[locale]}</span>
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
                    className={`inline-flex min-h-[44px] items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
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

          {/* Quantity & Actions */}
          <div className="border-hairline space-y-3 border-t pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="border-hairline bg-chalk inline-flex items-center border">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label={tCart('decreaseQty')}
                  className="text-basalt hover:bg-plaster inline-flex h-12 w-12 items-center justify-center transition-colors"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="text-basalt min-w-[2.5rem] text-center text-base font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label={tCart('increaseQty')}
                  className="text-basalt hover:bg-plaster inline-flex h-12 w-12 items-center justify-center transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={!activeVariant.inStock}
                onClick={handleAddToCart}
                className="bg-bronze hover:bg-bronze-hover disabled:bg-hairline disabled:text-slate inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed"
              >
                {justAdded ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                <span>
                  {!activeVariant.inStock
                    ? t('outOfStock')
                    : justAdded
                      ? tCard('addedShort')
                      : t('addToCart')}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => toggleWishlist(product.slug)}
                aria-label={isWishlisted ? tCard('removeWishlist') : tCard('addWishlist')}
                aria-pressed={isWishlisted}
                className={`inline-flex h-12 w-12 items-center justify-center border transition-colors ${
                  isWishlisted
                    ? 'border-bronze bg-bronze text-white'
                    : 'border-hairline bg-chalk text-basalt hover:border-bronze'
                }`}
              >
                <Heart
                  className="h-5 w-5"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleCompare}
                aria-label={isCompared ? tCard('removeCompare') : tCard('addCompare')}
                aria-pressed={isCompared}
                className={`inline-flex h-12 w-12 items-center justify-center border transition-colors ${
                  isCompared
                    ? 'border-basalt bg-basalt text-white'
                    : 'border-hairline bg-chalk text-basalt hover:border-bronze'
                }`}
              >
                <Scale className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>
            <AnimatePresence>
              {compareNotice ? (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.22, ease: GALLERY_EASE }}
                  className="text-bronze text-xs font-medium"
                >
                  {tCard('compareLimit')}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Governorate Delivery Estimator */}
          <div className="border-hairline bg-chalk space-y-3 border p-4">
            <div className="text-basalt flex items-center gap-2 text-sm font-semibold">
              <Truck className="text-bronze h-4 w-4" aria-hidden="true" />
              <h2>{t('deliveryEstimatorTitle')}</h2>
            </div>

            <div>
              <label htmlFor="product-gov-select" className="text-slate mb-1.5 block text-xs">
                {t('governorateLabel')}
              </label>
              <select
                id="product-gov-select"
                value={governorateId}
                onChange={(e) => setGovernorateId(e.target.value)}
                className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3 text-base"
              >
                {JORDAN_GOVERNORATES.map((gov) => (
                  <option key={gov.id} value={gov.id}>
                    {gov.name[locale]}
                  </option>
                ))}
              </select>
            </div>

            <dl className="border-hairline space-y-1.5 border-t pt-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate">{t('standardDelivery')}</dt>
                <dd className="text-basalt font-medium">
                  {standardFee === 0 ? (
                    <span className="text-bronze">{t('freeLabel')}</span>
                  ) : (
                    <bdi dir="ltr">{formatJod(standardFee, locale)}</bdi>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate">{t('whiteGloveDelivery')}</dt>
                <dd className="text-basalt font-medium">
                  {selectedGov.whiteGloveFeeJod !== null ? (
                    <bdi dir="ltr">{formatJod(selectedGov.whiteGloveFeeJod, locale)}</bdi>
                  ) : (
                    t('unavailable')
                  )}
                </dd>
              </div>
            </dl>
            <p className="text-slate text-xs">
              {t('etaWindow', { days: selectedGov.etaDays })}
              {lineSubtotal < FREE_SHIPPING_THRESHOLD_JOD ? '' : ''}
            </p>
          </div>

          {/* Dimensions & Technical Specs */}
          <div className="border-hairline bg-chalk space-y-3 border p-4">
            <h2 className="text-basalt text-sm font-semibold">{t('dimensionsHeading')}</h2>
            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="border-hairline bg-plaster border p-2.5">
                <p className="text-slate">{t('width')}</p>
                <p className="text-basalt mt-0.5 font-semibold">
                  <bdi dir="ltr">
                    {product.dimensionsCm.width} {t('cmUnit')}
                  </bdi>
                </p>
              </div>
              <div className="border-hairline bg-plaster border p-2.5">
                <p className="text-slate">{t('depth')}</p>
                <p className="text-basalt mt-0.5 font-semibold">
                  <bdi dir="ltr">
                    {product.dimensionsCm.depth} {t('cmUnit')}
                  </bdi>
                </p>
              </div>
              <div className="border-hairline bg-plaster border p-2.5">
                <p className="text-slate">{t('height')}</p>
                <p className="text-basalt mt-0.5 font-semibold">
                  <bdi dir="ltr">
                    {product.dimensionsCm.height} {t('cmUnit')}
                  </bdi>
                </p>
              </div>
              <div className="border-hairline bg-plaster border p-2.5">
                <p className="text-slate">{t('weight')}</p>
                <p className="text-basalt mt-0.5 font-semibold">
                  <bdi dir="ltr">
                    {product.weightKg} {t('kgUnit')}
                  </bdi>
                </p>
              </div>
            </div>

            <h3 className="text-basalt pt-2 text-sm font-semibold">{t('specsTitle')}</h3>
            <dl className="divide-hairline border-hairline divide-y border-t text-xs sm:text-sm">
              {product.specs.map((spec) => (
                <div key={spec.label.en} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-slate">{spec.label[locale]}</dt>
                  <dd className="text-basalt text-end font-medium">{spec.value[locale]}</dd>
                </div>
              ))}
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-slate">{t('warrantyLabel')}</dt>
                <dd className="text-basalt font-medium">
                  {t('warrantyYears', { years: product.warrantyYears })}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Seeded Customer Reviews */}
      <section className="border-hairline mt-14 border-t pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-6">
          <h2 className="font-display-title text-basalt text-2xl font-semibold">
            {t('reviewsTitle')}
          </h2>
          <span className="text-slate text-xs">{t('reviewsDemoNote')}</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {displayedReviews.map((review) => (
            <article key={review.id} className="border-hairline bg-chalk border p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-basalt text-sm font-semibold">{review.author[locale]}</p>
                  <p className="text-slate text-xs">{review.city[locale]}</p>
                </div>
                <div
                  className="text-bronze flex items-center gap-0.5"
                  aria-label={`${review.rating}/5`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  ))}
                </div>
              </div>
              <p className="text-basalt mt-3 text-sm">{review.comment[locale]}</p>
              <p className="text-slate mt-2 text-xs">
                {formatDateLocalized(review.dateIso, locale)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentProducts.length > 0 ? (
        <section className="border-hairline mt-14 border-t pt-10">
          <h2 className="font-display-title text-basalt mb-6 text-2xl font-semibold">
            {t('recentlyViewedTitle')}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Related Products */}
      <section className="border-hairline mt-14 border-t pt-10">
        <h2 className="font-display-title text-basalt mb-6 text-2xl font-semibold">
          {t('relatedTitle')}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Mobile Sticky Bottom Add-to-Cart Bar with Safe-Area Padding */}
      <div
        className="no-print border-hairline bg-chalk/95 fixed inset-x-0 bottom-0 z-30 border-t shadow-lg backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-3">
          <div className="min-w-0">
            <p className="text-slate truncate text-xs">{activeVariant.name[locale]}</p>
            <p className="text-basalt text-sm font-semibold">
              <bdi dir="ltr">{formatJod(unitPrice, locale)}</bdi>
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={!activeVariant.inStock}
            onClick={handleAddToCart}
            className="bg-bronze hover:bg-bronze-hover disabled:bg-hairline disabled:text-slate inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white transition-colors"
          >
            {justAdded ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
            <span>
              {!activeVariant.inStock
                ? t('outOfStock')
                : justAdded
                  ? tCard('addedShort')
                  : t('addToCart')}
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
