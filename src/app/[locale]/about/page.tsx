import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link, routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata } from '@/lib/seo';
import { CRAFT_GALLERY_PHOTOS } from '@/data/lifestyle';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const t = await getTranslations({ locale: typedLocale, namespace: 'About' });

  return buildLocaleMetadata({
    locale: typedLocale,
    path: '/about',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);
  const t = await getTranslations({ locale: typedLocale, namespace: 'About' });

  const pillars = [
    { title: t('pillar1Title'), body: t('pillar1Body') },
    { title: t('pillar2Title'), body: t('pillar2Body') },
    { title: t('pillar3Title'), body: t('pillar3Body') },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-hairline max-w-3xl space-y-3 border-b pb-8">
        <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-5xl">
          {t('title')}
        </h1>
        <p className="text-slate text-base sm:text-lg">{t('subtitle')}</p>
      </div>

      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <h2 className="font-display-title text-basalt text-2xl font-semibold sm:text-3xl">
            {t('storyTitle')}
          </h2>
          <p className="text-slate text-base">{t('storyP1')}</p>
          <p className="text-slate text-base">{t('storyP2')}</p>
        </div>
        <div className="border-hairline bg-plinth overflow-hidden border lg:col-span-6">
          <img
            src={CRAFT_GALLERY_PHOTOS.showroom}
            alt={t('storyTitle')}
            width={1280}
            height={853}
            fetchPriority="high"
            className="aspect-[16/10] h-full w-full object-cover"
          />
        </div>
      </section>

      <section className="border-hairline space-y-6 border-t pt-12">
        <h2 className="font-display-title text-basalt text-2xl font-semibold sm:text-3xl">
          {t('pillarsTitle')}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="border-hairline bg-chalk border p-6">
              <h3 className="text-basalt text-lg font-semibold">{pillar.title}</h3>
              <p className="text-slate mt-2 text-sm">{pillar.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-hairline bg-plinth flex flex-col justify-between gap-6 border p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1.5">
          <h2 className="font-display-title text-basalt text-2xl font-semibold">
            {t('visitTitle')}
          </h2>
          <p className="text-slate text-sm">{t('visitBody')}</p>
        </div>
        <Link
          href="/contact"
          className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[48px] shrink-0 items-center justify-center px-6 py-3 text-sm font-medium text-white"
        >
          {t('visitCta')}
        </Link>
      </section>
    </div>
  );
}
