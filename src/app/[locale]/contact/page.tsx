import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MessageCircle } from 'lucide-react';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata } from '@/lib/seo';
import { buildWhatsAppUrl, DEMO_PHONE_DISPLAY } from '@/lib/format';
import { ContactForm } from '@/components/layout/ContactForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const t = await getTranslations({ locale: typedLocale, namespace: 'Contact' });

  return buildLocaleMetadata({
    locale: typedLocale,
    path: '/contact',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);
  const t = await getTranslations({ locale: typedLocale, namespace: 'Contact' });
  const tFooter = await getTranslations({ locale: typedLocale, namespace: 'Footer' });

  const waMessage =
    typedLocale === 'ar'
      ? 'مرحباً قبس وحجر، أرغب في حجز استشارة أو الاستفسار عن قطع المعرض.'
      : 'Hello Qabas & Hajar, I would like to book a consultation or ask about showroom pieces.';

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-hairline max-w-3xl space-y-3 border-b pb-8">
        <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-5xl">
          {t('title')}
        </h1>
        <p className="text-slate text-base sm:text-lg">{t('subtitle')}</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="border-hairline bg-timber text-plaster border p-6">
            <h2 className="font-display-title text-xl font-semibold text-white">
              {t('whatsappTitle')}
            </h2>
            <p className="text-plaster/85 mt-2 text-sm">{t('whatsappBody')}</p>
            <a
              href={buildWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-bronze hover:bg-bronze-hover mt-5 inline-flex min-h-[48px] items-center gap-2 px-5 py-3 text-sm font-medium text-white"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('whatsappCta')}</span>
            </a>
          </div>

          <div className="border-hairline bg-chalk space-y-4 border p-6">
            <h2 className="text-basalt text-lg font-semibold">{t('showroomCardTitle')}</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate">{t('addressLabel')}</dt>
                <dd className="text-basalt font-medium">{tFooter('showroomAddress')}</dd>
              </div>
              <div>
                <dt className="text-slate">{t('hoursLabel')}</dt>
                <dd className="text-basalt font-medium">{tFooter('hours')}</dd>
              </div>
              <div>
                <dt className="text-slate">{t('phoneLabel')}</dt>
                <dd className="text-basalt font-medium">
                  <bdi dir="ltr">{DEMO_PHONE_DISPLAY}</bdi>
                  <span className="text-slate mt-0.5 block text-xs font-normal">
                    {tFooter('phoneDemoNote')}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="border-hairline bg-chalk border p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-display-title text-basalt mb-5 text-2xl font-semibold">
            {t('formTitle')}
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
