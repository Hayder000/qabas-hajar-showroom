import type { AppLocale } from '@/i18n/routing';

export const DEMO_PHONE_DISPLAY = '+962 79 000 0000';
export const DEMO_PHONE_E164 = '962790000000';

export function formatJod(amount: number, locale: AppLocale): string {
  const intlLocale = locale === 'ar' ? 'ar-JO' : 'en-JO';
  return new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency: 'JOD',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    numberingSystem: 'latn',
  }).format(amount);
}

export function formatDateLocalized(isoDate: string, locale: AppLocale): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    numberingSystem: 'latn',
  }).format(parsed);
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${DEMO_PHONE_E164}?text=${encodeURIComponent(message)}`;
}
