import type { Metadata } from 'next';
import { Suspense } from 'react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata } from '@/lib/seo';
import { CatalogView } from '@/components/catalog/CatalogView';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const t = await getTranslations({ locale: typedLocale, namespace: 'Catalog' });

  return buildLocaleMetadata({
    locale: typedLocale,
    path: '/catalog',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default async function CatalogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);
  const tCommon = await getTranslations({ locale: typedLocale, namespace: 'Common' });

  return (
    <Suspense
      fallback={
        <div className="text-slate mx-auto max-w-7xl px-4 py-16 text-sm sm:px-6 lg:px-8">
          {tCommon('loading')}
        </div>
      }
    >
      <CatalogView />
    </Suspense>
  );
}
