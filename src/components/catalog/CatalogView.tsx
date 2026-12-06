'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useLocale, useTranslations } from 'next-intl';
import { Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { CATALOG_PRODUCTS, getProductBySlug, isProductInStock } from '@/data/catalog';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import { ProductCard } from '@/components/ui/ProductCard';
import {
  GALLERY_EASE,
  PANEL_ENTER_TRANSITION,
  PANEL_EXIT_TRANSITION,
} from '@/components/ui/ShowroomMotion';
import { CatalogFilterControls, type CatalogFilterState } from './CatalogFilterControls';
import { QuickViewDialog } from './QuickViewDialog';
import type { CategoryId, Product } from '@/types/showroom';

type SortOrder = 'featured' | 'price_asc' | 'price_desc' | 'newest';

const DEFAULT_FILTERS: CatalogFilterState = {
  category: 'all',
  priceMax: 'any',
  material: 'all',
  color: 'all',
  inStockOnly: false,
};

function parseInitialCategory(param: string | null): CategoryId | 'all' {
  if (param === 'seating' || param === 'tables' || param === 'storage' || param === 'lighting') {
    return param;
  }
  return 'all';
}

function subscribePopState(callback: () => void) {
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function getCategoryFromLocation(): CategoryId | 'all' {
  if (typeof window === 'undefined') {
    return 'all';
  }
  return parseInitialCategory(new URLSearchParams(window.location.search).get('category'));
}

export function CatalogView() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Catalog');
  const hydrated = useHasHydrated();
  const urlCategory = useSyncExternalStore<CategoryId | 'all'>(
    subscribePopState,
    getCategoryFromLocation,
    () => 'all',
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [categoryOverride, setCategoryOverride] = useState<CategoryId | 'all' | null>(null);
  const [filterState, setFilterState] = useState<CatalogFilterState>(DEFAULT_FILTERS);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [quickViewTarget, setQuickViewTarget] = useState<{
    product: Product;
    variantId: string;
  } | null>(null);

  const compareSlugs = useShowroomStore((s) => s.compareSlugs);
  const removeCompare = useShowroomStore((s) => s.removeCompare);
  const clearCompare = useShowroomStore((s) => s.clearCompare);

  const filters = useMemo<CatalogFilterState>(
    () => ({
      ...filterState,
      category: categoryOverride ?? urlCategory,
    }),
    [filterState, categoryOverride, urlCategory],
  );

  function handleFilterChange(next: CatalogFilterState) {
    setCategoryOverride(next.category);
    setFilterState(next);
  }

  const activeCompare = hydrated ? compareSlugs : [];

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const maxPriceLimit =
      filters.priceMax === '250'
        ? 250
        : filters.priceMax === '500'
          ? 500
          : filters.priceMax === '900'
            ? 900
            : Infinity;

    const matched = CATALOG_PRODUCTS.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) return false;
      if (product.priceJod > maxPriceLimit) return false;
      if (filters.material !== 'all' && !product.materials.includes(filters.material)) return false;
      if (
        filters.color !== 'all' &&
        !product.variants.some((variant) => variant.colorFamily === filters.color)
      ) {
        return false;
      }
      if (filters.inStockOnly && !isProductInStock(product)) return false;

      if (query) {
        const haystack = [
          product.name.ar,
          product.name.en,
          product.subtitle.ar,
          product.subtitle.en,
          ...product.variants.map((v) => `${v.name.ar} ${v.name.en} ${v.sku}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortOrder === 'price_asc') return a.priceJod - b.priceJod;
      if (sortOrder === 'price_desc') return b.priceJod - a.priceJod;
      if (sortOrder === 'newest') return Number(b.isNew) - Number(a.isNew);
      return Number(b.featured) - Number(a.featured);
    });
  }, [filters, searchQuery, sortOrder]);

  function resetAll() {
    setCategoryOverride('all');
    setFilterState(DEFAULT_FILTERS);
    setSearchQuery('');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-hairline border-b pb-6">
        <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-4xl">
          {t('title')}
        </h1>
        <p className="text-slate mt-2 max-w-2xl text-sm sm:text-base">{t('subtitle')}</p>
      </div>

      {/* Search + Sort + Mobile Bottom-Sheet Filter Trigger */}
      <div className="border-hairline mt-6 flex flex-col gap-3 border-b pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <label htmlFor="catalog-search" className="sr-only">
            {t('searchLabel')}
          </label>
          <Search
            className="text-slate pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            inputMode="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="border-hairline bg-chalk text-basalt placeholder:text-slate/70 min-h-[48px] w-full border ps-10 pe-4 text-base"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Dialog.Root open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="border-basalt bg-chalk text-basalt inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border px-4 py-2 text-sm font-medium sm:flex-none lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{t('filtersButton')}</span>
              </button>
            </Dialog.Trigger>
            <AnimatePresence>
              {mobileSheetOpen ? (
                <Dialog.Portal forceMount>
                  <Dialog.Overlay asChild forceMount>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={PANEL_EXIT_TRANSITION}
                      className="bg-basalt/45 fixed inset-0 z-50 backdrop-blur-[2px]"
                    />
                  </Dialog.Overlay>
                  <Dialog.Content asChild forceMount>
                    <motion.div
                      dir={locale === 'ar' ? 'rtl' : 'ltr'}
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '100%' }}
                      transition={PANEL_ENTER_TRANSITION}
                      className="border-hairline bg-chalk fixed inset-x-0 bottom-0 z-50 flex max-h-[84svh] flex-col rounded-t-2xl border-t shadow-2xl outline-none"
                      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
                    >
                      <div className="border-hairline flex items-center justify-between border-b px-5 py-4">
                        <Dialog.Title className="font-display-title text-basalt text-lg font-semibold">
                          {t('filtersTitle')}
                        </Dialog.Title>
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            aria-label={t('filtersTitle')}
                            className="border-hairline text-basalt hover:border-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border transition-colors"
                          >
                            <X className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </Dialog.Close>
                      </div>

                      <div className="flex-1 overflow-y-auto overscroll-contain p-5">
                        <CatalogFilterControls
                          filters={filters}
                          onChange={handleFilterChange}
                          onReset={resetAll}
                        />
                      </div>

                      <div className="border-hairline bg-plaster border-t px-5 pt-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setMobileSheetOpen(false)}
                          className="bg-bronze hover:bg-bronze-hover min-h-[48px] w-full px-5 py-3 text-sm font-medium text-white transition-colors"
                        >
                          {t('applyFilters', { count: filteredProducts.length })}
                        </motion.button>
                      </div>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Portal>
              ) : null}
            </AnimatePresence>
          </Dialog.Root>

          <div className="flex flex-1 items-center gap-2 sm:flex-none">
            <label htmlFor="catalog-sort" className="sr-only">
              {t('sortLabel')}
            </label>
            <select
              id="catalog-sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="border-hairline bg-chalk text-basalt min-h-[48px] w-full border px-3 text-base sm:w-auto"
            >
              <option value="featured">{t('sortFeatured')}</option>
              <option value="price_asc">{t('sortPriceAsc')}</option>
              <option value="price_desc">{t('sortPriceDesc')}</option>
              <option value="newest">{t('sortNewest')}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="border-hairline bg-chalk sticky top-24 border p-5">
            <CatalogFilterControls
              filters={filters}
              onChange={handleFilterChange}
              onReset={resetAll}
            />
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="text-slate mb-4 flex items-center justify-between text-sm">
            <p role="status">
              {t('resultsCount', {
                count: filteredProducts.length,
                total: CATALOG_PRODUCTS.length,
              })}
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="border-hairline bg-chalk flex flex-col items-center justify-center gap-4 border px-6 py-16 text-center">
              <p className="text-basalt text-lg font-medium">{t('emptyTitle')}</p>
              <p className="text-slate max-w-md text-sm">{t('emptyBody')}</p>
              <button
                type="button"
                onClick={resetAll}
                className="bg-bronze hover:bg-bronze-hover min-h-[44px] px-6 py-2.5 text-sm font-medium text-white"
              >
                {t('resetFilters')}
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priorityImage={idx < 3}
                  onQuickView={(item, variantId) =>
                    setQuickViewTarget({ product: item, variantId })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <QuickViewDialog
        key={`${quickViewTarget?.product.slug ?? 'empty'}:${quickViewTarget?.variantId ?? 'empty'}`}
        product={quickViewTarget?.product ?? null}
        initialVariantId={quickViewTarget?.variantId}
        onClose={() => setQuickViewTarget(null)}
      />

      <AnimatePresence>
        {activeCompare.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            transition={{ duration: 0.34, ease: GALLERY_EASE }}
            className="no-print border-hairline bg-chalk/95 fixed inset-x-0 bottom-0 z-30 border-t shadow-lg backdrop-blur-md"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-basalt inline-flex items-center gap-1.5 text-sm font-semibold">
                  <Scale className="text-bronze h-4 w-4" aria-hidden="true" />
                  <span>{t('compareTrayLabel', { count: activeCompare.length })}</span>
                </span>
                {activeCompare.map((slug) => {
                  const p = getProductBySlug(slug);
                  if (!p) return null;
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => removeCompare(slug)}
                      className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex min-h-[44px] items-center gap-1.5 border px-2.5 text-xs transition-colors"
                    >
                      <span>{p.name[locale]}</span>
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="border-hairline text-slate hover:text-basalt min-h-[44px] border px-3 text-xs font-medium transition-colors"
                >
                  {t('clearCompare')}
                </button>
                <Link
                  href="/compare"
                  className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[44px] items-center justify-center px-5 text-sm font-medium text-white transition-colors"
                >
                  {t('compareNow')}
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
