'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Play,
  Pause,
  RotateCcw,
  Ruler,
  Smartphone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AppLocale } from '@/i18n/routing';
import { GALLERY_EASE } from '@/components/ui/ShowroomMotion';
import type { DimensionHotspot, Product, ProductVariant } from '@/types/showroom';
import type { ModelViewerElementInstance } from '@/types/model-viewer';

interface LazyModelViewerProps {
  product: Product;
  variant: ProductVariant;
}

interface StoredMaterialBaseline {
  baseColor: [number, number, number, number];
  roughness: number;
}

function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function LazyModelViewer({ product, variant }: LazyModelViewerProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Product');
  const isRtl = locale === 'ar';

  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElementInstance | null>(null);
  const materialBaselinesRef = useRef<Map<number, StoredMaterialBaseline>>(new Map());

  const [viewerActivated, setViewerActivated] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [orbitDeg, setOrbitDeg] = useState({ theta: 34, phi: 76, radiusPct: 105 });

  const applyVariantToLoadedModel = useCallback(
    (viewer: ModelViewerElementInstance, currentVariant: ProductVariant) => {
      const materials = viewer.model?.materials;
      if (!materials || materials.length === 0) return;

      const tintRgb = hexToRgbUnit(currentVariant.tintHex || '#ffffff');
      const metalRgb = currentVariant.metalHex ? hexToRgbUnit(currentVariant.metalHex) : null;

      materials.forEach((mat, index) => {
        const pbr = mat.pbrMetallicRoughness;
        if (!pbr) return;

        let baseline = materialBaselinesRef.current.get(index);
        if (!baseline) {
          const factor = pbr.baseColorFactor ?? [1, 1, 1, 1];
          baseline = {
            baseColor: [factor[0], factor[1], factor[2], factor[3]],
            roughness: typeof pbr.roughnessFactor === 'number' ? pbr.roughnessFactor : 0.6,
          };
          materialBaselinesRef.current.set(index, baseline);
        }

        const matName = mat.name || '';
        if (matName.includes('opal_diffuser')) return;

        if (metalRgb && matName.includes('primary_metal')) {
          pbr.setBaseColorFactor([metalRgb[0], metalRgb[1], metalRgb[2], baseline.baseColor[3]]);
        } else {
          pbr.setBaseColorFactor([
            baseline.baseColor[0] * tintRgb[0],
            baseline.baseColor[1] * tintRgb[1],
            baseline.baseColor[2] * tintRgb[2],
            baseline.baseColor[3],
          ]);
        }

        const nextRoughness = Math.min(
          1,
          Math.max(0.08, baseline.roughness * (currentVariant.roughnessMul || 1)),
        );
        pbr.setRoughnessFactor(nextRoughness);
      });
    },
    [],
  );

  // Lazy load model-viewer ONLY when user taps Activate 3D or scrolls container into view
  const loadModelViewerModule = useCallback(async () => {
    if (!detectWebGLSupport()) {
      setWebglUnavailable(true);
      return;
    }
    setViewerActivated(true);
    try {
      const globalSelf = globalThis as unknown as {
        ModelViewerElement?: { dracoDecoderLocation?: string };
      };
      await import('@google/model-viewer');
      if (globalSelf.ModelViewerElement) {
        globalSelf.ModelViewerElement.dracoDecoderLocation = '/decoders/draco/';
      }
      setScriptLoaded(true);
    } catch {
      setWebglUnavailable(true);
    }
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || viewerActivated || webglUnavailable) return;

    let observer: IntersectionObserver | null = null;
    let isVisible = false;
    let armed = false;
    const armTimer = window.setTimeout(() => {
      armed = true;
    }, 350);

    const tryAutoLoadOnScroll = () => {
      if (armed && isVisible && window.scrollY > 140) {
        cleanup();
        void loadModelViewerModule();
      }
    };

    const cleanup = () => {
      window.clearTimeout(armTimer);
      window.removeEventListener('scroll', tryAutoLoadOnScroll);
      observer?.disconnect();
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (armed && isVisible && window.scrollY > 140) {
            cleanup();
            void loadModelViewerModule();
          }
        },
        { threshold: 0.25 },
      );
      observer.observe(node);
    }

    window.addEventListener('scroll', tryAutoLoadOnScroll, { passive: true });
    return cleanup;
  }, [viewerActivated, webglUnavailable, loadModelViewerModule]);

  // Attach model-viewer load & variant sync listeners
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!scriptLoaded || !viewer) return;

    const handleLoad = () => {
      materialBaselinesRef.current.clear();
      setModelReady(true);
      applyVariantToLoadedModel(viewer, variant);
    };

    const handleError = () => {
      setWebglUnavailable(true);
    };

    viewer.addEventListener('load', handleLoad);
    viewer.addEventListener('error', handleError);
    return () => {
      viewer.removeEventListener('load', handleLoad);
      viewer.removeEventListener('error', handleError);
    };
  }, [scriptLoaded, applyVariantToLoadedModel, variant]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (modelReady && viewer) {
      applyVariantToLoadedModel(viewer, variant);
    }
  }, [modelReady, variant, applyVariantToLoadedModel]);

  function adjustOrbit(dTheta: number, dPhi: number, dRadiusPct: number) {
    setOrbitDeg((prev) => {
      const next = {
        theta: prev.theta + dTheta,
        phi: Math.min(105, Math.max(25, prev.phi + dPhi)),
        radiusPct: Math.min(145, Math.max(70, prev.radiusPct + dRadiusPct)),
      };
      if (viewerRef.current) {
        viewerRef.current.cameraOrbit = `${next.theta}deg ${next.phi}deg ${next.radiusPct}%`;
      }
      return next;
    });
  }

  function resetCamera() {
    const base = { theta: 34, phi: 76, radiusPct: 105 };
    setOrbitDeg(base);
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = `${base.theta}deg ${base.phi}deg ${base.radiusPct}%`;
      viewerRef.current.cameraTarget = 'auto auto auto';
    }
  }

  function toggleAutoRotateSafe() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAutoRotate(false);
      return;
    }
    setAutoRotate((prev) => !prev);
  }

  const cameraOrbitStr = `${orbitDeg.theta}deg ${orbitDeg.phi}deg ${orbitDeg.radiusPct}%`;

  return (
    <div ref={containerRef} className="space-y-3">
      <div
        className="border-hairline bg-plinth relative aspect-[5/6] w-full overflow-hidden border"
        data-webgl-fallback={webglUnavailable ? 'true' : 'false'}
      >
        {!scriptLoaded || webglUnavailable ? (
          <div className="relative h-full w-full">
            <motion.div
              key={variant.posterSrc}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.28, ease: GALLERY_EASE }}
              className="h-full w-full"
            >
              <img
                src={variant.posterSrc}
                alt={`${product.name[locale]} — ${variant.name[locale]}`}
                width={1000}
                height={1200}
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <div className="absolute inset-x-4 top-3.5 flex flex-wrap items-center justify-between gap-2 sm:top-auto sm:bottom-4">
              {webglUnavailable ? (
                <p
                  role="status"
                  className="border-hairline bg-chalk/95 text-basalt border px-3.5 py-2 text-xs"
                >
                  {t('webglFallbackNotice')}
                </p>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => void loadModelViewerModule()}
                  className="border-basalt bg-chalk/95 text-basalt hover:bg-basalt inline-flex min-h-[44px] scroll-mb-28 items-center gap-2 border px-4 py-2 text-xs font-medium transition-colors hover:text-white"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>{viewerActivated ? t('loading3d') : t('inspect3dButton')}</span>
                </motion.button>
              )}
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.36, ease: GALLERY_EASE }}
            className="h-full w-full"
          >
            <model-viewer
              ref={(el) => {
                viewerRef.current = el;
              }}
              src={product.modelSrc}
              poster={variant.posterSrc}
              alt={`${product.name[locale]} — ${variant.name[locale]}`}
              ar
              ar-modes="webxr scene-viewer quick-look"
              camera-controls
              touch-action="pan-y"
              auto-rotate={autoRotate || undefined}
              environment-image="/hdri/studio_small_09_1k.hdr"
              shadow-intensity="0.85"
              shadow-softness="0.7"
              exposure="1.06"
              tone-mapping="aces"
              camera-orbit={cameraOrbitStr}
              interaction-prompt="none"
              className="bg-plinth h-full w-full"
            >
              {showHotspots
                ? product.hotspots.map((hotspot: DimensionHotspot) => (
                    <button
                      key={hotspot.id}
                      type="button"
                      slot={`hotspot-${hotspot.id}`}
                      data-position={hotspot.position}
                      data-normal={hotspot.normal}
                      className="border-basalt bg-chalk/95 text-basalt border px-2.5 py-1 text-[11px] font-semibold shadow-sm"
                    >
                      <bdi dir="ltr">
                        {hotspot.valueCm} {t('cmUnit')}
                      </bdi>
                    </button>
                  ))
                : null}

              <button
                type="button"
                slot="ar-button"
                className="bg-bronze hover:bg-bronze-hover absolute end-4 bottom-4 inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-medium text-white shadow-md transition-colors"
              >
                <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('viewInRoom')}</span>
              </button>
            </model-viewer>
          </motion.div>
        )}
      </div>

      {/* Accessible RTL-aware keyboard controls & dimension pin toggles */}
      <div className="border-hairline bg-chalk flex flex-wrap items-center justify-between gap-2 border p-2.5">
        <div
          className="flex flex-wrap items-center gap-1"
          role="toolbar"
          aria-label={t('inspect3dButton')}
        >
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => adjustOrbit(isRtl ? 30 : -30, 0, 0)}
            aria-label={t('rotateLeft')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            {isRtl ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => adjustOrbit(isRtl ? -30 : 30, 0, 0)}
            aria-label={t('rotateRight')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            {isRtl ? (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => adjustOrbit(0, -12, 0)}
            aria-label={t('tiltUp')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => adjustOrbit(0, 12, 0)}
            aria-label={t('tiltDown')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => adjustOrbit(0, 0, -14)}
            aria-label={t('zoomIn')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => adjustOrbit(0, 0, 14)}
            aria-label={t('zoomOut')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={resetCamera}
            aria-label={t('resetView')}
            className="border-hairline bg-plaster text-basalt hover:border-bronze inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={() => setShowHotspots((v) => !v)}
            aria-pressed={showHotspots}
            aria-label={t('toggleHotspots')}
            className={`inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 border px-3 text-xs font-medium disabled:opacity-40 ${
              showHotspots
                ? 'border-bronze bg-plinth text-bronze'
                : 'border-hairline bg-plaster text-basalt'
            }`}
          >
            <Ruler className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('toggleHotspots')}</span>
          </button>

          <button
            type="button"
            disabled={!scriptLoaded || webglUnavailable}
            onClick={toggleAutoRotateSafe}
            aria-pressed={autoRotate}
            aria-label={t('toggleAutoRotate')}
            className={`inline-flex h-11 w-11 items-center justify-center border disabled:opacity-40 ${
              autoRotate
                ? 'border-bronze bg-plinth text-bronze'
                : 'border-hairline bg-plaster text-basalt'
            }`}
          >
            {autoRotate ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="text-slate flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>{t('arHint')}</span>
        <span>{t('modelWeightNote', { kb: product.modelSizeKb })}</span>
      </div>
    </div>
  );
}
