import { useState } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import type { Strength } from '../data/perfumes';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

export type SortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'strength-asc'
  | 'strength-desc'
  | 'match';

const ALL_STRENGTHS: Strength[] = ['Light', 'Medium', 'Strong'];

const STRENGTH_LABEL_KEYS: Record<Strength, TranslationKey> = {
  Light: 'strength_light',
  Medium: 'strength_medium',
  Strong: 'strength_strong',
};

const SORT_LABEL_KEYS: Record<SortOption, TranslationKey> = {
  default: 'sort_featured',
  'price-asc': 'sort_price_asc',
  'price-desc': 'sort_price_desc',
  'strength-asc': 'sort_strength_asc',
  'strength-desc': 'sort_strength_desc',
  match: 'sort_match',
};

interface SortFilterBarProps {
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  hasMatchScore: boolean;
  selectedStrengths: Set<Strength>;
  onToggleStrength: (strength: Strength) => void;
  priceMin: string;
  priceMax: string;
  onPriceMinChange: (value: string) => void;
  onPriceMaxChange: (value: string) => void;
  priceBounds: { min: number; max: number };
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function SortFilterBar({
  sort,
  onSortChange,
  hasMatchScore,
  selectedStrengths,
  onToggleStrength,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  priceBounds,
  hasActiveFilters,
  onClearFilters,
}: SortFilterBarProps) {
  const { t } = useLanguage();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const sortOptions: SortOption[] = (
    ['default', 'price-asc', 'price-desc', 'strength-asc', 'strength-desc', 'match'] as SortOption[]
  ).filter((opt) => opt !== 'match' || hasMatchScore);

  const activeFilterCount =
    selectedStrengths.size + (priceMin.trim() ? 1 : 0) + (priceMax.trim() ? 1 : 0);

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2.5 text-[13px]">
          <span className="opacity-45 hidden sm:inline">{t('sort_label')}</span>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="border border-ink/20 bg-white px-3 py-2 text-[13.5px] cursor-pointer outline-none focus:border-ink transition-colors"
          >
            {sortOptions.map((opt) => (
              <option key={opt} value={opt}>
                {t(SORT_LABEL_KEYS[opt])}
              </option>
            ))}
          </select>
        </label>

        <button
          onClick={() => setFiltersOpen((v) => !v)}
          className="flex items-center gap-2 cursor-pointer border border-ink/20 bg-white px-3 py-2 text-[13.5px] transition-colors hover:border-ink"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {t('filters_label')}
          {activeFilterCount > 0 && (
            <span className="bg-red text-white text-[11px] leading-none rounded-full w-[18px] h-[18px] flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${filtersOpen ? 'rotate-180' : ''}`} />
        </button>

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="cursor-pointer bg-transparent border-0 text-[13px] text-red hover:text-red-dark transition-colors"
          >
            {t('filters_clear')}
          </button>
        )}
      </div>

      {filtersOpen && (
        <div
          className="mt-4 p-5 bg-white border border-ink/10 grid gap-6 sm:grid-cols-2"
          style={{ animation: 'panelIn .2s cubic-bezier(.2,.7,.2,1) both' }}
        >
          <div>
            <div className="text-[12px] opacity-45 mb-2.5">{t('filters_strength')}</div>
            <div className="flex flex-wrap gap-2">
              {ALL_STRENGTHS.map((s) => {
                const on = selectedStrengths.has(s);
                return (
                  <button
                    key={s}
                    onClick={() => onToggleStrength(s)}
                    className="cursor-pointer border-0 px-3.5 py-2 text-[13px] transition-colors"
                    style={{
                      background: on ? '#0e0e0e' : '#fbfaf9',
                      color: on ? '#fbfaf9' : '#0e0e0e',
                    }}
                  >
                    {t(STRENGTH_LABEL_KEYS[s])}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[12px] opacity-45 mb-2.5">
              {t('filters_price_range')}{' '}
              {priceBounds.max > 0 && (
                <span className="opacity-60">
                  — {priceBounds.min.toLocaleString()}–{priceBounds.max.toLocaleString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 max-w-[280px]">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={priceMin}
                onChange={(e) => onPriceMinChange(e.target.value)}
                placeholder={String(priceBounds.min || 0)}
                className="w-full border border-ink/20 bg-cream px-3 py-2 text-[13.5px] outline-none focus:border-ink transition-colors"
              />
              <span className="opacity-40 text-[13px]">–</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={priceMax}
                onChange={(e) => onPriceMaxChange(e.target.value)}
                placeholder={String(priceBounds.max || 0)}
                className="w-full border border-ink/20 bg-cream px-3 py-2 text-[13.5px] outline-none focus:border-ink transition-colors"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
