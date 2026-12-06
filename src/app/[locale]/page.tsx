import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata, SITE_URL } from '@/lib/seo';
import { ShowroomHero } from '@/components/home/ShowroomHero';
import { FeaturedCollections } from '@/components/home/FeaturedCollections';
import { SignaturePieces } from '@/components/home/SignaturePieces';
import { CraftsmanshipSection } from '@/components/home/CraftsmanshipSection';
import { LifestyleLookbook } from '@/components/home/LifestyleLookbook';
import { NewsletterSection } from '@/components/home/NewsletterSection';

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
    imagePath: '/images/hero-showroom.webp',
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: typedLocale === 'ar' ? 'قبس وحجر' : 'Qabas & Hajar',
    url: `${SITE_URL}/${typedLocale}/`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Al-Maari Terrace, Abdoun',
      addressLocality: 'Amman',
      addressCountry: 'JO',
    },
    priceRange: 'JOD',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
      />
      <ShowroomHero />
      <FeaturedCollections />
      <SignaturePieces />
      <CraftsmanshipSection />
      <LifestyleLookbook />
      <NewsletterSection />
    </>
  );
}
