'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { CATALOG_PRODUCTS } from '@/data/catalog';
import { ProductCard } from '@/components/ui/ProductCard';
import { GalleryReveal } from '@/components/ui/ShowroomMotion';

const SIGNATURE_SLUGS = [
  'coffee_table_round_01',
  'modern_wooden_cabinet',
  'ajloun_stone_table_lamp',
  'modern_arm_chair_01',
];

export function SignaturePieces() {
  const t = useTranslations('Home');
  const pieces = SIGNATURE_SLUGS.map((slug) =>
    CATALOG_PRODUCTS.find((item) => item.slug === slug),
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <section className="border-hairline bg-chalk border-t">
      <GalleryReveal className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-hairline flex flex-col items-start justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <h2 className="font-display-title text-basalt text-2xl font-semibold sm:text-3xl">
              {t('signatureTitle')}
            </h2>
            <p className="text-slate max-w-2xl text-sm sm:text-base">{t('signatureSubtitle')}</p>
          </div>
          <Link
            href="/catalog"
            className="border-basalt text-basalt hover:bg-basalt inline-flex min-h-[44px] shrink-0 items-center justify-center border px-5 py-2.5 text-sm font-medium transition-colors hover:text-white"
          >
            {t('viewAllCatalog')}
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pieces.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </GalleryReveal>
    </section>
  );
}
