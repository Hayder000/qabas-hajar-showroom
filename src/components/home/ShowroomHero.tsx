'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Box } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { getProductBySlug, getVariantPriceJod } from '@/data/catalog';

export function ShowroomHero() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Home');
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const spotlight = getProductBySlug('mid_century_lounge_chair')!;
  const [activeVariantId, setActiveVariantId] = useState(spotlight.variants[0]!.id);
  const [hasInteracted, setHasInteracted] = useState(false);

  const activeVariant =
    spotlight.variants.find((v) => v.id === activeVariantId) ?? spotlight.variants[0]!;
  const displaySrc = hasInteracted ? activeVariant.posterSrc : '/images/hero-showroom.webp';

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });

  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, shouldReduceMotion ? 1 : 1.06]);
  const mediaY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : -18]);

  return (
    <section ref={stageRef} className="border-hairline bg-plaster border-b">
      <div className="mx-auto grid min-h-[calc(100svh-7.5rem)] max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-14">
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <h1 className="font-display-title text-basalt text-[1.85rem] leading-[1.18] font-semibold sm:text-5xl lg:text-[3.35rem] rtl:leading-[1.45]">
              {t('heroTitle')}
            </h1>
            <p className="text-slate max-w-xl text-base sm:text-lg">{t('heroSubtitle')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/catalog"
              className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-sm font-medium text-white transition-colors"
            >
              {t('heroPrimaryCta')}
            </Link>
            <Link
              href="/about"
              className="border-hairline bg-chalk text-basalt hover:border-bronze inline-flex min-h-[48px] items-center justify-center border px-6 py-3 text-sm font-medium transition-colors"
            >
              {t('heroSecondaryCta')}
            </Link>
          </div>

          <div className="border-hairline border-t pt-5">
            <div className="text-slate flex items-center justify-between gap-2 text-xs">
              <span>{t('heroSpotlightLabel')}</span>
              <bdi dir="ltr" className="text-basalt font-semibold">
                {formatJod(getVariantPriceJod(spotlight, activeVariant), locale)}
              </bdi>
            </div>
            <p className="text-basalt mt-1 text-base font-medium">{spotlight.name[locale]}</p>
            <p className="text-slate mt-0.5 text-xs">{t('heroFinishPrompt')}</p>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {spotlight.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <motion.button
                    key={variant.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setActiveVariantId(variant.id);
                      setHasInteracted(true);
                    }}
                    aria-pressed={selected}
                    className={`inline-flex min-h-[44px] items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-bronze bg-chalk text-basalt'
                        : 'border-hairline bg-plinth/60 text-slate hover:border-bronze hover:text-basalt'
                    }`}
                  >
                    <span
                      className="border-basalt/20 h-3.5 w-3.5 rounded-full border"
                      style={{ backgroundColor: variant.swatchHex }}
                      aria-hidden="true"
                    />
                    <span>{variant.name[locale]}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border-hairline bg-plinth relative overflow-hidden border">
            <motion.div
              style={{ scale: mediaScale, y: mediaY }}
              className="aspect-square w-full sm:aspect-[6/5]"
            >
              <motion.div
                key={displaySrc}
                initial={hasInteracted && !shouldReduceMotion ? { opacity: 0.45 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full"
              >
                <img
                  src={displaySrc}
                  alt={`${spotlight.name[locale]} — ${activeVariant.name[locale]}`}
                  width={1200}
                  height={1200}
                  fetchPriority="high"
                  loading="eager"
                  decoding="sync"
                  className="h-full w-full object-contain"
                />
              </motion.div>
            </motion.div>

            <div className="border-hairline bg-chalk/90 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 backdrop-blur-sm sm:px-5">
              <div className="text-slate text-xs sm:text-sm">
                <span className="text-basalt font-medium">{activeVariant.name[locale]}</span>
              </div>
              <Link
                href={`/products/${spotlight.slug}`}
                className="border-basalt bg-basalt hover:bg-timber inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-xs font-medium text-white transition-colors sm:text-sm"
              >
                <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('heroInspect3d')}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
