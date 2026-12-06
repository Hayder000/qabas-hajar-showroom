'use client';

import { useTranslations } from 'next-intl';

export function DemoBanner() {
  const t = useTranslations('DemoBanner');

  return (
    <div
      role="region"
      aria-label={t('badge')}
      className="no-print border-hairline bg-timber text-plaster border-b"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-2 text-center text-xs sm:px-6 lg:px-8">
        <span className="border-plaster/30 bg-bronze inline-flex items-center border px-2 py-0.5 font-medium text-white">
          {t('badge')}
        </span>
        <p className="text-plaster/90">{t('text')}</p>
      </div>
    </div>
  );
}
