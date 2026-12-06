'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { CRAFT_GALLERY_PHOTOS } from '@/data/lifestyle';
import { GalleryReveal } from '@/components/ui/ShowroomMotion';

export function CraftsmanshipSection() {
  const t = useTranslations('Home');

  const pillars = [
    { title: t('craftPoint1Title'), body: t('craftPoint1Body') },
    { title: t('craftPoint2Title'), body: t('craftPoint2Body') },
    { title: t('craftPoint3Title'), body: t('craftPoint3Body') },
  ];

  return (
    <section className="bg-timber text-plaster">
      <GalleryReveal className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="space-y-6 lg:col-span-6">
          <h2 className="font-display-title text-plaster text-3xl font-semibold sm:text-4xl">
            {t('craftTitle')}
          </h2>
          <p className="text-plaster/85 max-w-xl text-base">{t('craftBody')}</p>

          <dl className="divide-plaster/15 border-plaster/15 divide-y border-y">
            {pillars.map((pillar) => (
              <div key={pillar.title} className="py-4">
                <dt className="text-sm font-semibold text-white">{pillar.title}</dt>
                <dd className="text-plaster/80 mt-1 text-sm">{pillar.body}</dd>
              </div>
            ))}
          </dl>

          <div>
            <Link
              href="/about"
              className="border-plaster/40 bg-plaster text-basalt hover:bg-plinth inline-flex min-h-[44px] items-center justify-center border px-6 py-3 text-sm font-medium transition-colors"
            >
              {t('craftCta')}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          <div className="border-plaster/15 overflow-hidden border">
            <img
              src={CRAFT_GALLERY_PHOTOS.joinery}
              alt={t('craftPoint1Title')}
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] h-full w-full object-cover"
            />
          </div>
          <div className="border-plaster/15 mt-8 overflow-hidden border">
            <img
              src={CRAFT_GALLERY_PHOTOS.lighting}
              alt={t('craftPoint3Title')}
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] h-full w-full object-cover"
            />
          </div>
        </div>
      </GalleryReveal>
    </section>
  );
}
