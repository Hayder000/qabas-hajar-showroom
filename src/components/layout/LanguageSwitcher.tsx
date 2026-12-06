'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Globe } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/routing';

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('Nav');
  const nextLocale = locale === 'ar' ? 'en' : 'ar';

  function handleSwitch() {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={t('switchLanguageLabel')}
      className={`border-hairline bg-chalk text-basalt hover:border-bronze hover:text-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border px-3 py-2 text-sm font-medium transition-colors ${className}`}
    >
      <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{t('switchLanguage')}</span>
    </button>
  );
}
