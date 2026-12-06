import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata } from '@/lib/seo';
import { OrderConfirmationView } from '@/components/checkout/OrderConfirmationView';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const t = await getTranslations({ locale: typedLocale, namespace: 'OrderConfirmation' });

  return buildLocaleMetadata({
    locale: typedLocale,
    path: '/order-confirmation',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);

  return <OrderConfirmationView />;
}
