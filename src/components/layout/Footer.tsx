'use client';

import { useLocale, useTranslations } from 'next-intl';
import { MessageCircle } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { buildWhatsAppUrl, DEMO_PHONE_DISPLAY } from '@/lib/format';

export function Footer() {
  const t = useTranslations('Footer');
  const tNav = useTranslations('Nav');
  const tMeta = useTranslations('Meta');
  const locale = useLocale();

  const whatsappMessage =
    locale === 'ar'
      ? 'مرحباً قبس وحجر، أود الاستفسار عن إحدى قطع الأثاث أو الإضاءة.'
      : 'Hello Qabas & Hajar, I would like to inquire about a furniture or lighting piece.';

  return (
    <footer className="no-print border-hairline bg-plinth text-basalt border-t">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="font-display-title text-basalt text-xl font-semibold">
              {tMeta('brandName')}
            </p>
            <p className="text-slate text-sm">{t('showroomTitle')}</p>
            <p className="text-slate text-sm">{t('showroomAddress')}</p>
            <p className="text-slate text-sm">{t('hours')}</p>
          </div>

          <div className="space-y-2">
            <h2 className="text-basalt text-sm font-semibold">{t('linksTitle')}</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/catalog"
                  className="text-slate hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center"
                >
                  {tNav('catalog')}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-slate hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center"
                >
                  {tNav('about')}
                </Link>
              </li>
              <li>
                <Link
                  href="/compare"
                  className="text-slate hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center"
                >
                  {tNav('compare')}
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="text-slate hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center"
                >
                  {tNav('wishlist')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="text-basalt text-sm font-semibold">{t('serviceTitle')}</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/delivery-returns"
                  className="text-slate hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center"
                >
                  {tNav('delivery')}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-slate hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center"
                >
                  {tNav('contact')}
                </Link>
              </li>
              <li className="text-slate pt-1 text-sm">
                <span>{t('phoneLabel')}: </span>
                <bdi dir="ltr" className="text-basalt font-medium">
                  {DEMO_PHONE_DISPLAY}
                </bdi>
                <span className="text-slate block text-xs">{t('phoneDemoNote')}</span>
              </li>
              <li className="pt-2">
                <a
                  href={buildWhatsAppUrl(whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-medium text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('whatsappCta')}</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-basalt text-sm font-semibold">{t('creditsTitle')}</h2>
            <p className="text-slate text-sm">{t('demoNotice')}</p>
            <ul className="text-slate space-y-2 text-sm">
              <li>
                <a
                  href="https://polyhaven.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="decoration-hairline hover:text-bronze inline-flex min-h-[44px] items-center underline underline-offset-4"
                >
                  {t('poweredByPolyHaven')}
                </a>
              </li>
              <li>
                <a
                  href="https://pixabay.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="decoration-hairline hover:text-bronze inline-flex min-h-[44px] items-center underline underline-offset-4"
                >
                  {t('pixabayCredit')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-hairline text-slate mt-10 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center">
          <p>{t('madeBy')}</p>
          <p>{tMeta('brandEnglish')} — Amman</p>
        </div>
      </div>
    </footer>
  );
}
