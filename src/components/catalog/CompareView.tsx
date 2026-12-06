'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Scale, Trash2 } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { getProductBySlug } from '@/data/catalog';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';

export function CompareView() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Compare');
  const tCat = useTranslations('Categories');
  const tMat = useTranslations('Materials');
  const tCard = useTranslations('ProductCard');
  const hydrated = useHasHydrated();

  const compareSlugs = useShowroomStore((s) => s.compareSlugs);
  const removeCompare = useShowroomStore((s) => s.removeCompare);
  const clearCompare = useShowroomStore((s) => s.clearCompare);
  const addToCart = useShowroomStore((s) => s.addToCart);

  const products = (hydrated ? compareSlugs : [])
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-hairline flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-4xl">
            {t('title')}
          </h1>
          <p className="text-slate mt-2 text-sm sm:text-base">{t('subtitle')}</p>
        </div>
        {products.length > 0 ? (
          <button
            type="button"
            onClick={clearCompare}
            className="border-hairline bg-chalk text-basalt hover:border-bronze min-h-[44px] border px-4 py-2 text-sm font-medium"
          >
            {t('clearAll')}
          </button>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="border-hairline bg-chalk mt-10 flex flex-col items-center justify-center gap-4 border px-6 py-16 text-center">
          <Scale className="text-slate h-9 w-9" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-basalt text-lg font-medium">{t('emptyTitle')}</p>
            <p className="text-slate max-w-md text-sm">{t('emptyBody')}</p>
          </div>
          <Link
            href="/catalog"
            className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[44px] items-center justify-center px-6 py-2.5 text-sm font-medium text-white"
          >
            {t('browseCatalog')}
          </Link>
        </div>
      ) : (
        <div className="border-hairline bg-chalk mt-8 overflow-x-auto border">
          <table className="w-full min-w-[640px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-hairline bg-plaster border-b">
                <th className="text-basalt w-44 p-4 text-start font-semibold">{t('specRow')}</th>
                {products.map((product) => {
                  const firstVariant = product.variants[0]!;
                  return (
                    <th
                      key={product.id}
                      className="border-hairline border-s p-4 text-start align-top"
                    >
                      <div className="space-y-3">
                        <div className="border-hairline bg-plinth aspect-[5/6] max-w-[190px] overflow-hidden border">
                          <img
                            src={firstVariant.thumbSrc}
                            alt={product.name[locale]}
                            width={190}
                            height={228}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <Link
                            href={`/products/${product.slug}`}
                            className="text-basalt hover:text-bronze block text-base font-semibold"
                          >
                            {product.name[locale]}
                          </Link>
                          <p className="text-slate mt-0.5 text-xs font-normal">
                            {product.subtitle[locale]}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={!firstVariant.inStock}
                            onClick={() => addToCart(product.slug, firstVariant.id, 1)}
                            className="bg-bronze hover:bg-bronze-hover disabled:bg-hairline disabled:text-slate min-h-[44px] px-3.5 py-2 text-xs font-medium text-white"
                          >
                            {firstVariant.inStock ? tCard('addToCart') : tCard('outOfStock')}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCompare(product.slug)}
                            aria-label={`${t('remove')} — ${product.name[locale]}`}
                            className="border-hairline text-slate hover:border-bronze hover:text-basalt inline-flex min-h-[44px] min-w-[44px] items-center justify-center border"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-hairline divide-y">
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('priceRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4 font-semibold">
                    <bdi dir="ltr">{formatJod(p.priceJod, locale)}</bdi>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('categoryRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    {tCat(p.category)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('dimensionsRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    <bdi dir="ltr">
                      {p.dimensionsCm.width} × {p.dimensionsCm.depth} × {p.dimensionsCm.height}
                    </bdi>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('weightRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    {t('kgUnit', { kg: p.weightKg })}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('materialsRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    {p.materials.map((m) => tMat(m)).join('، ')}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('finishesRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    {p.variants.length}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('warrantyRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    {t('yearsUnit', { years: p.warrantyYears })}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-slate p-4 text-start font-medium">
                  {t('leadTimeRow')}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-hairline text-basalt border-s p-4">
                    {t('daysUnit', { days: p.leadTimeDays.amman })}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
