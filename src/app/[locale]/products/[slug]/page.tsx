import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { CATALOG_PRODUCTS, getProductBySlug, isProductInStock } from '@/data/catalog';
import { buildLocaleMetadata, SITE_URL } from '@/lib/seo';
import { ProductDetailView } from '@/components/product/ProductDetailView';

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    CATALOG_PRODUCTS.map((product) => ({
      locale,
      slug: product.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  const product = getProductBySlug(slug);
  if (!product) {
    return {};
  }

  return buildLocaleMetadata({
    locale: typedLocale,
    path: `/products/${product.slug}`,
    title: product.name[typedLocale],
    description: product.description[typedLocale],
    imagePath: product.variants[0]?.posterSrc,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const typedLocale: AppLocale = hasLocale(routing.locales, locale) ? locale : 'ar';
  setRequestLocale(typedLocale);

  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name[typedLocale],
    description: product.description[typedLocale],
    sku: product.variants[0]?.sku,
    image: `${SITE_URL}${product.variants[0]?.posterSrc ?? ''}`,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'JOD',
      price: product.priceJod.toFixed(3),
      availability: isProductInStock(product)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailView product={product} />
    </>
  );
}
