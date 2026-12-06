'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, type AppLocale } from '@/i18n/routing';
import { LIFESTYLE_ROOMS } from '@/data/lifestyle';
import { getProductBySlug } from '@/data/catalog';
import { GalleryReveal } from '@/components/ui/ShowroomMotion';

export function LifestyleLookbook() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Home');

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <GalleryReveal>
        <div className="border-hairline space-y-1.5 border-b pb-6">
          <h2 className="font-display-title text-basalt text-2xl font-semibold sm:text-3xl">
            {t('lookbookTitle')}
          </h2>
          <p className="text-slate max-w-2xl text-sm sm:text-base">{t('lookbookSubtitle')}</p>
        </div>

        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-2 lg:gap-6 lg:overflow-visible lg:pb-0">
          {LIFESTYLE_ROOMS.map((room) => (
            <article
              key={room.id}
              className="border-hairline bg-chalk w-[86vw] shrink-0 snap-start border sm:w-[70vw] lg:w-auto"
            >
              <div className="bg-plinth aspect-[16/10] overflow-hidden">
                <img
                  src={room.imageSrc}
                  alt={room.title[locale]}
                  width={1280}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-3 p-5">
                <div>
                  <p className="text-bronze text-xs font-medium">{room.neighborhood[locale]}</p>
                  <h3 className="text-basalt mt-0.5 text-lg font-semibold">{room.title[locale]}</h3>
                  <p className="text-slate mt-1 text-sm">{room.caption[locale]}</p>
                </div>
                <div className="border-hairline border-t pt-3">
                  <p className="text-slate mb-2 text-xs">{t('lookbookFeatured')}</p>
                  <div className="flex flex-wrap gap-2">
                    {room.featuredSlugs.map((slug) => {
                      const item = getProductBySlug(slug);
                      if (!item) return null;
                      return (
                        <Link
                          key={slug}
                          href={`/products/${slug}`}
                          className="border-hairline bg-plaster text-basalt hover:border-bronze hover:text-bronze inline-flex min-h-[44px] items-center border px-3 py-1.5 text-xs font-medium transition-colors"
                        >
                          {item.name[locale]}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </GalleryReveal>
    </section>
  );
}
