import type { Metadata } from 'next';
import type { AppLocale } from '@/i18n/routing';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://qabas-hajar.pages.dev'
).replace(/\/+$/, '');

export function normalizeRoutePath(path: string): string {
  if (!path || path === '/') {
    return '/';
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  return clean.endsWith('/') ? clean : `${clean}/`;
}

export function buildLocaleMetadata({
  locale,
  path,
  title,
  description,
  imagePath,
}: {
  locale: AppLocale;
  path: string;
  title: string;
  description: string;
  imagePath?: string;
}): Metadata {
  const normalized = normalizeRoutePath(path);
  const canonicalPath = `/${locale}${normalized === '/' ? '/' : normalized}`;
  const arUrl = `${SITE_URL}/ar${normalized === '/' ? '/' : normalized}`;
  const enUrl = `${SITE_URL}/en${normalized === '/' ? '/' : normalized}`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${canonicalPath}`,
      languages: {
        ar: arUrl,
        en: enUrl,
        'x-default': arUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      siteName: locale === 'ar' ? 'قبس وحجر' : 'Qabas & Hajar',
      locale: locale === 'ar' ? 'ar_JO' : 'en_JO',
      type: 'website',
      ...(imagePath ? { images: [{ url: `${SITE_URL}${imagePath}` }] } : {}),
    },
  };
}
