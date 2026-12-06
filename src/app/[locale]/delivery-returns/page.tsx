import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildLocaleMetadata } from '@/lib/seo';
import { formatJod } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD_JOD, JORDAN_GOVERNORATES } from '@/data/governorates';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const t = await getTranslations({ locale: typedLocale, namespace: 'DeliveryReturns' });

  return buildLocaleMetadata({
    locale: typedLocale,
    path: '/delivery-returns',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default async function DeliveryReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);
  const t = await getTranslations({ locale: typedLocale, namespace: 'DeliveryReturns' });

  const policies = [
    { title: t('policy1Title'), body: t('policy1Body') },
    { title: t('policy2Title'), body: t('policy2Body') },
    { title: t('policy3Title'), body: t('policy3Body') },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-hairline max-w-3xl space-y-3 border-b pb-8">
        <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-5xl">
          {t('title')}
        </h1>
        <p className="text-slate text-base sm:text-lg">{t('subtitle')}</p>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display-title text-basalt text-2xl font-semibold">
            {t('tableTitle')}
          </h2>
          <span className="border-bronze/40 bg-chalk text-bronze border px-3 py-1.5 text-xs font-medium">
            {t('freeOverThreshold', {
              threshold: formatJod(FREE_SHIPPING_THRESHOLD_JOD, typedLocale),
            })}
          </span>
        </div>

        <div className="border-hairline bg-chalk overflow-x-auto border">
          <table className="w-full min-w-[540px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-hairline bg-plaster border-b">
                <th className="text-basalt p-4 text-start font-semibold">{t('govCol')}</th>
                <th className="border-hairline text-basalt border-s p-4 text-start font-semibold">
                  {t('standardCol')}
                </th>
                <th className="border-hairline text-basalt border-s p-4 text-start font-semibold">
                  {t('whiteGloveCol')}
                </th>
                <th className="border-hairline text-basalt border-s p-4 text-start font-semibold">
                  {t('etaCol')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-hairline divide-y">
              {JORDAN_GOVERNORATES.map((gov) => (
                <tr key={gov.id}>
                  <td className="text-basalt p-4 font-medium">{gov.name[typedLocale]}</td>
                  <td className="border-hairline text-basalt border-s p-4">
                    <bdi dir="ltr">{formatJod(gov.standardFeeJod, typedLocale)}</bdi>
                  </td>
                  <td className="border-hairline text-slate border-s p-4">
                    {gov.whiteGloveFeeJod !== null ? (
                      <bdi dir="ltr" className="text-basalt">
                        {formatJod(gov.whiteGloveFeeJod, typedLocale)}
                      </bdi>
                    ) : (
                      t('unavailable')
                    )}
                  </td>
                  <td className="border-hairline text-slate border-s p-4">
                    {t('daysLabel', { days: gov.etaDays })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {policies.map((policy) => (
          <div key={policy.title} className="border-hairline bg-chalk border p-6">
            <h2 className="text-basalt text-lg font-semibold">{policy.title}</h2>
            <p className="text-slate mt-2 text-sm">{policy.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
