'use client';

import { useTranslations } from 'next-intl';
import { CATEGORY_LIST } from '@/data/catalog';
import type { CategoryId, ColorFamily, MaterialId } from '@/types/showroom';

export type PriceBand = 'any' | '250' | '500' | '900';

export interface CatalogFilterState {
  category: CategoryId | 'all';
  priceMax: PriceBand;
  material: MaterialId | 'all';
  color: ColorFamily | 'all';
  inStockOnly: boolean;
}

interface CatalogFilterControlsProps {
  filters: CatalogFilterState;
  onChange: (next: CatalogFilterState) => void;
  onReset: () => void;
}

const MATERIALS: MaterialId[] = ['wood', 'stone', 'leather', 'metal', 'glass'];
const COLORS: Array<{ id: ColorFamily; hex: string }> = [
  { id: 'walnut', hex: '#594131' },
  { id: 'oak', hex: '#B68A5C' },
  { id: 'cognac', hex: '#7A4928' },
  { id: 'stone', hex: '#D5C7B0' },
  { id: 'brass', hex: '#A8824F' },
  { id: 'charcoal', hex: '#3B3936' },
];

export function CatalogFilterControls({ filters, onChange, onReset }: CatalogFilterControlsProps) {
  const t = useTranslations('Catalog');
  const tCat = useTranslations('Categories');
  const tMat = useTranslations('Materials');
  const tCol = useTranslations('Colors');

  const priceBands: Array<{ id: PriceBand; label: string }> = [
    { id: 'any', label: t('priceAny') },
    { id: '250', label: t('priceUnder250') },
    { id: '500', label: t('priceUnder500') },
    { id: '900', label: t('priceUnder900') },
  ];

  return (
    <div className="space-y-6">
      <fieldset className="space-y-2.5">
        <legend className="text-basalt text-sm font-semibold">{t('categoryLabel')}</legend>
        <div className="flex flex-wrap gap-2">
          {(['all', ...CATEGORY_LIST] as const).map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChange({ ...filters, category: cat })}
                aria-pressed={active}
                className={`min-h-[44px] border px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-bronze bg-bronze text-white'
                    : 'border-hairline bg-chalk text-basalt hover:border-bronze'
                }`}
              >
                {tCat(cat)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="text-basalt text-sm font-semibold">{t('priceLabel')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {priceBands.map((band) => {
            const active = filters.priceMax === band.id;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => onChange({ ...filters, priceMax: band.id })}
                aria-pressed={active}
                className={`min-h-[44px] border px-3 py-2 text-start text-sm font-medium transition-colors ${
                  active
                    ? 'border-bronze bg-plinth text-bronze'
                    : 'border-hairline bg-chalk text-basalt hover:border-bronze'
                }`}
              >
                {band.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="text-basalt text-sm font-semibold">{t('materialLabel')}</legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...filters, material: 'all' })}
            aria-pressed={filters.material === 'all'}
            className={`min-h-[44px] border px-3 py-2 text-sm transition-colors ${
              filters.material === 'all'
                ? 'border-bronze bg-plinth text-bronze font-medium'
                : 'border-hairline bg-chalk text-basalt hover:border-bronze'
            }`}
          >
            {t('materialAll')}
          </button>
          {MATERIALS.map((mat) => {
            const active = filters.material === mat;
            return (
              <button
                key={mat}
                type="button"
                onClick={() => onChange({ ...filters, material: mat })}
                aria-pressed={active}
                className={`min-h-[44px] border px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'border-bronze bg-plinth text-bronze font-medium'
                    : 'border-hairline bg-chalk text-basalt hover:border-bronze'
                }`}
              >
                {tMat(mat)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="text-basalt text-sm font-semibold">{t('colorLabel')}</legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...filters, color: 'all' })}
            aria-pressed={filters.color === 'all'}
            className={`min-h-[44px] border px-3 py-2 text-sm transition-colors ${
              filters.color === 'all'
                ? 'border-bronze bg-plinth text-bronze font-medium'
                : 'border-hairline bg-chalk text-basalt hover:border-bronze'
            }`}
          >
            {tCol('all')}
          </button>
          {COLORS.map((col) => {
            const active = filters.color === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onChange({ ...filters, color: col.id })}
                aria-pressed={active}
                className={`inline-flex min-h-[44px] items-center gap-2 border px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'border-bronze bg-plinth text-bronze font-medium'
                    : 'border-hairline bg-chalk text-basalt hover:border-bronze'
                }`}
              >
                <span
                  className="border-basalt/20 h-3.5 w-3.5 rounded-full border"
                  style={{ backgroundColor: col.hex }}
                  aria-hidden="true"
                />
                <span>{tCol(col.id)}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="border-hairline border-t pt-4">
        <label className="text-basalt flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
            className="accent-bronze h-5 w-5"
          />
          <span>{t('inStockLabel')}</span>
        </label>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="border-hairline bg-plaster text-basalt hover:border-bronze min-h-[44px] w-full border px-4 py-2 text-sm font-medium"
      >
        {t('resetFilters')}
      </button>
    </div>
  );
}
