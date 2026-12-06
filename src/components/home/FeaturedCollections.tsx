'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { CATALOG_PRODUCTS, CATEGORY_LIST } from '@/data/catalog';
import { GalleryReveal } from '@/components/ui/ShowroomMotion';
import type { CategoryId } from '@/types/showroom';

const CATEGORY_PREVIEW: Record<CategoryId, string> = {
  seating: '/images/products/modern_arm_chair_01/obsidian-oak-thumb.webp',
  tables: '/images/products/coffee_table_round_01/carrara-bronze-thumb.webp',
  storage: '/images/products/modern_wooden_cabinet/slatted-oak-thumb.webp',
  lighting: '/images/products/qabas_arc_floor_lamp/aged-bronze-thumb.webp',
};

export function FeaturedCollections() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Home');
  const tCat = useTranslations('Categories');

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <GalleryReveal>
        <div className="border-hairline flex flex-col justify-between gap-3 border-b pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <h2 className="font-display-title text-basalt text-2xl font-semibold sm:text-3xl">
              {t('collectionsTitle')}
            </h2>
            <p className="text-slate max-w-2xl text-sm sm:text-base">{t('collectionsSubtitle')}</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {CATEGORY_LIST.map((catId) => {
            const items = CATALOG_PRODUCTS.filter((p) => p.category === catId);
            const minPrice = Math.min(...items.map((p) => p.priceJod));

            return (
              <Link
                key={catId}
                href={`/catalog?category=${catId}`}
                className="group border-hairline bg-chalk hover:border-bronze flex flex-col border transition-colors"
              >
                <div className="bg-plinth aspect-[5/6] overflow-hidden">
                  <img
                    src={CATEGORY_PREVIEW[catId]}
                    alt={tCat(catId)}
                    width={560}
                    height={672}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="space-y-1 p-3.5 sm:p-4">
                  <h3 className="text-basalt group-hover:text-bronze text-base font-semibold sm:text-lg">
                    {tCat(catId)}
                  </h3>
                  <div className="text-slate flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span>{t('collectionsCount', { count: items.length })}</span>
                    <bdi dir="ltr">
                      {t('collectionsFrom', { price: formatJod(minPrice, locale) })}
                    </bdi>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </GalleryReveal>
    </section>
  );
}
