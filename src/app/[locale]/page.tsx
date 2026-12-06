import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link, routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const t = await getTranslations({ locale: typedLocale, namespace: 'Meta' });

  return buildLocaleMetadata({
    locale: typedLocale,
    path: '/',
    title: t('defaultTitle'),
    description: t('defaultDescription'),
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);
  const t = await getTranslations({ locale: typedLocale, namespace: 'Home' });

  return (
    <section className="mx-auto flex min-h-[70svh] max-w-7xl flex-col justify-center gap-6 px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl space-y-5">
        <h1 className="font-display-title text-basalt text-4xl font-semibold sm:text-5xl">
          {t('heroTitle')}
        </h1>
        <p className="text-slate text-base sm:text-lg">{t('heroSubtitle')}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/catalog"
            className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[44px] items-center justify-center px-6 py-3 text-sm font-medium text-white transition-colors"
          >
            {t('heroPrimaryCta')}
          </Link>
          <Link
            href="/about"
            className="border-hairline bg-chalk text-basalt hover:border-bronze inline-flex min-h-[44px] items-center justify-center border px-6 py-3 text-sm font-medium transition-colors"
          >
            {t('heroSecondaryCta')}
          </Link>
        </div>
        <p className="text-slate text-sm">{t('heroNote')}</p>
      </div>
    </section>
  );
}
