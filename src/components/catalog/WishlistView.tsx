'use client';

import { useTranslations } from 'next-intl';
import { Heart } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { getProductBySlug } from '@/data/catalog';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import { ProductCard } from '@/components/ui/ProductCard';

export function WishlistView() {
  const t = useTranslations('Wishlist');
  const hydrated = useHasHydrated();
  const wishlist = useShowroomStore((s) => s.wishlist);

  const products = (hydrated ? wishlist : [])
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-hairline border-b pb-6">
        <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-4xl">
          {t('title')}
        </h1>
        <p className="text-slate mt-2 text-sm sm:text-base">{t('subtitle')}</p>
      </div>

      {products.length === 0 ? (
        <div className="border-hairline bg-chalk mt-10 flex flex-col items-center justify-center gap-4 border px-6 py-16 text-center">
          <Heart className="text-slate h-9 w-9" aria-hidden="true" />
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
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
