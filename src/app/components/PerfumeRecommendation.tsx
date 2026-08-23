import { useMemo, useState, type MouseEvent } from 'react';
import { Droplet, Check } from 'lucide-react';
import { getAllNoteNames, parsePriceValue } from '../data/perfumes';
import type { Perfume, Strength } from '../data/perfumes';
import { Link } from 'react-router-dom';
import { optimizeImage } from '../utils/cloudinary';
import { SortFilterBar, type SortOption } from './SortFilterBar';
import { useCompare } from '../context/CompareContext';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

const STRENGTH_STEPS: Record<string, number> = { Light: 1, Medium: 2, Strong: 3 };
const STRENGTH_LABEL_KEYS: Record<string, TranslationKey> = {
  Light: 'strength_light',
  Medium: 'strength_medium',
  Strong: 'strength_strong',
};

function StrengthBars({ strength }: { strength: string }) {
  const step = STRENGTH_STEPS[strength] || 0;
  return (
    <div className="flex gap-[3px] items-end">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            width: 4,
            height: 6 + i * 4,
            background: i <= step ? '#ce1126' : 'rgba(14,14,14,.16)',
          }}
        />
      ))}
    </div>
  );
}

// Small unobtrusive "add to compare" toggle overlaid on each card. Stops
// propagation so it never triggers the card's own click-to-view-details Link.
function CompareToggle({ perfume }: { perfume: Perfume }) {
  const { t } = useLanguage();
  const { isInCompare, toggleCompare } = useCompare();
  const [showMaxMessage, setShowMaxMessage] = useState(false);
  const active = isInCompare(perfume.id);

  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleCompare(perfume);
    if (!added) {
      setShowMaxMessage(true);
      setTimeout(() => setShowMaxMessage(false), 2000);
    }
  };

  return (
    <div className="absolute top-2 end-2 z-10">
      <button
        onClick={handleClick}
        aria-label={active ? `Remove ${perfume.name} from comparison` : `Add ${perfume.name} to comparison`}
        aria-pressed={active}
        className={`flex items-center gap-1 cursor-pointer border px-2 py-1 text-[10.5px] transition-colors ${
          active
            ? 'bg-ink border-ink text-cream hover:bg-red hover:border-red'
            : 'bg-white/90 border-ink/20 text-ink hover:border-ink'
        }`}
      >
        {active && <Check className="w-2.5 h-2.5 flex-shrink-0" />}
        {active ? t('card_comparing') : t('card_compare')}
      </button>
      {showMaxMessage && (
        <div className="absolute top-full end-0 mt-1.5 bg-ink text-cream text-[11px] leading-none px-2.5 py-2 whitespace-nowrap">
          {t('card_max_perfumes')}
        </div>
      )}
    </div>
  );
}

interface PerfumeRecommendationProps {
  perfumes: Perfume[];
  title?: string;
  emptyMessage?: string;
  countLabel?: (n: number) => string;
  selectedNotes?: string[];
}

export function PerfumeRecommendation({
  perfumes,
  title,
  emptyMessage,
  countLabel,
  selectedNotes = [],
}: PerfumeRecommendationProps) {
  const { t } = useLanguage();
  const resolvedTitle = title ?? t('home_recommended');
  const resolvedEmptyMessage = emptyMessage ?? t('perfumes_default_empty');
  const resolvedCountLabel =
    countLabel ??
    ((n: number) => `${n} ${n === 1 ? t('perfumes_match_singular') : t('perfumes_match_plural')}`);
  const [sort, setSort] = useState<SortOption>('default');
  const [selectedStrengths, setSelectedStrengths] = useState<Set<Strength>>(new Set());
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  const hasMatchScore = perfumes.some((p) => typeof p.matchScore === 'number' && p.matchScore > 0);

  const priceBounds = useMemo(() => {
    if (perfumes.length === 0) return { min: 0, max: 0 };
    const values = perfumes.map((p) => parsePriceValue(p.price));
    return { min: Math.min(...values), max: Math.max(...values) };
  }, [perfumes]);

  const hasActiveFilters =
    selectedStrengths.size > 0 || priceMin.trim() !== '' || priceMax.trim() !== '';

  const toggleStrength = (strength: Strength) => {
    setSelectedStrengths((prev) => {
      const next = new Set(prev);
      if (next.has(strength)) next.delete(strength);
      else next.add(strength);
      return next;
    });
  };

  const clearFilters = () => {
    setSelectedStrengths(new Set());
    setPriceMin('');
    setPriceMax('');
  };

  const visiblePerfumes = useMemo(() => {
    let list = perfumes;

    if (selectedStrengths.size > 0) {
      list = list.filter((p) => selectedStrengths.has(p.strength));
    }

    const min = priceMin.trim() ? parseFloat(priceMin) : null;
    const max = priceMax.trim() ? parseFloat(priceMax) : null;
    if (min !== null || max !== null) {
      list = list.filter((p) => {
        const value = parsePriceValue(p.price);
        if (min !== null && value < min) return false;
        if (max !== null && value > max) return false;
        return true;
      });
    }

    const sorted = [...list];
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => parsePriceValue(a.price) - parsePriceValue(b.price));
        break;
      case 'price-desc':
        sorted.sort((a, b) => parsePriceValue(b.price) - parsePriceValue(a.price));
        break;
      case 'strength-asc':
        sorted.sort((a, b) => (STRENGTH_STEPS[a.strength] ?? 0) - (STRENGTH_STEPS[b.strength] ?? 0));
        break;
      case 'strength-desc':
        sorted.sort((a, b) => (STRENGTH_STEPS[b.strength] ?? 0) - (STRENGTH_STEPS[a.strength] ?? 0));
        break;
      case 'match':
        sorted.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
        break;
      default:
        break;
    }
    return sorted;
  }, [perfumes, selectedStrengths, priceMin, priceMax, sort]);

  if (perfumes.length === 0) {
    return (
      <div className="text-center py-16 opacity-45">
        <Droplet className="w-12 h-12 mx-auto mb-4 opacity-60" />
        <p className="text-lg font-serif font-light">{resolvedEmptyMessage}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-6 pb-[22px] border-b border-ink/10">
        <h2 className="font-serif font-light text-[33px] tracking-tight m-0">{resolvedTitle}</h2>
        <span className="text-[13.5px] opacity-45 whitespace-nowrap">
          {resolvedCountLabel(visiblePerfumes.length)}
        </span>
      </div>

      <div className="pt-[30px]">
        <SortFilterBar
          sort={sort}
          onSortChange={setSort}
          hasMatchScore={hasMatchScore}
          selectedStrengths={selectedStrengths}
          onToggleStrength={toggleStrength}
          priceMin={priceMin}
          priceMax={priceMax}
          onPriceMinChange={setPriceMin}
          onPriceMaxChange={setPriceMax}
          priceBounds={priceBounds}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {visiblePerfumes.length === 0 ? (
          <div className="text-center py-16 opacity-45">
            <Droplet className="w-12 h-12 mx-auto mb-4 opacity-60" />
            <p className="text-lg font-serif font-light">{t('filters_no_match')}</p>
            <button
              onClick={clearFilters}
              className="mt-4 cursor-pointer bg-transparent border-0 text-[13.5px] text-red hover:text-red-dark transition-colors"
            >
              {t('filters_clear')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8">
            {visiblePerfumes.map((perfume) => {
              const noteNames = getAllNoteNames(perfume);
              const matchedLine = noteNames.filter((n) =>
                selectedNotes.some((s) => n.toLowerCase().includes(s.toLowerCase()))
              );
              const line = (matchedLine.length ? matchedLine : noteNames.slice(0, 3)).join(' · ');

              return (
                <Link
                  key={perfume.id}
                  to={`/perfume/${perfume.id}`}
                  className="group relative cursor-pointer block transition-transform duration-300 hover:-translate-y-1"
                >
                  <CompareToggle perfume={perfume} />
                  <div className="relative bg-white aspect-[4/5] flex items-center justify-center overflow-hidden">
                    {perfume.imageUrl ? (
                      <img
                        src={optimizeImage(perfume.imageUrl, 420)}
                        alt={perfume.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain p-4"
                      />
                    ) : (
                      <div className="w-14 h-[108px] bg-sand flex items-end justify-center pb-2 text-[9px] opacity-40">
                        {perfume.name}
                      </div>
                    )}
                    {typeof perfume.matchScore === 'number' && perfume.matchScore > 0 && (
                      <div className="absolute top-0 start-0 bg-red text-white px-2 py-1 text-[10.5px]">
                        {perfume.matchScore}{t('card_match_suffix')}
                      </div>
                    )}
                    <div className="absolute end-2 bottom-2">
                      <StrengthBars strength={perfume.strength} />
                    </div>
                  </div>
                  <div className="flex justify-between items-baseline gap-2 mt-2.5">
                    <div className="min-w-0">
                      <div className="font-serif text-base leading-[1.2] truncate">{perfume.name}</div>
                      <div className="text-[11px] opacity-45 mt-0.5 truncate">
                        {perfume.brand} · {t(STRENGTH_LABEL_KEYS[perfume.strength] ?? 'strength_medium')}
                      </div>
                    </div>
                    <div className="font-serif text-[13.5px] whitespace-nowrap flex-shrink-0">
                      {perfume.price}
                    </div>
                  </div>
                  <div className="text-[11.5px] leading-[1.4] opacity-55 mt-1 line-clamp-2">{line}</div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
