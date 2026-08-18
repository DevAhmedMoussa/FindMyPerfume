import { Droplet } from 'lucide-react';
import { getAllNoteNames } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Link } from 'react-router-dom';
import { optimizeImage } from '../utils/cloudinary';

const STRENGTH_STEPS: Record<string, number> = { Light: 1, Medium: 2, Strong: 3 };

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

interface PerfumeRecommendationProps {
  perfumes: Perfume[];
  title?: string;
  emptyMessage?: string;
  countLabel?: (n: number) => string;
  selectedNotes?: string[];
}

export function PerfumeRecommendation({
  perfumes,
  title = 'Recommended for you',
  emptyMessage = 'Select some notes to discover your perfect fragrance',
  countLabel = (n) => `${n} ${n === 1 ? 'match' : 'matches'}`,
  selectedNotes = [],
}: PerfumeRecommendationProps) {
  if (perfumes.length === 0) {
    return (
      <div className="text-center py-16 opacity-45">
        <Droplet className="w-12 h-12 mx-auto mb-4 opacity-60" />
        <p className="text-lg font-serif font-light">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-6 pb-[22px] border-b border-ink/10">
        <h2 className="font-serif font-light text-[33px] tracking-tight m-0">{title}</h2>
        <span className="text-[13.5px] opacity-45 whitespace-nowrap">{countLabel(perfumes.length)}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[30px] pt-[30px]">
        {perfumes.map((perfume) => {
          const noteNames = getAllNoteNames(perfume);
          const matchedLine = noteNames.filter((n) =>
            selectedNotes.some((s) => n.toLowerCase().includes(s.toLowerCase()))
          );
          const line = (matchedLine.length ? matchedLine : noteNames.slice(0, 3)).join(' · ');

          return (
            <Link
              key={perfume.id}
              to={`/perfume/${perfume.id}`}
              className="group cursor-pointer block transition-transform duration-300 hover:-translate-y-[7px]"
            >
              <div className="relative bg-white aspect-[4/5] flex items-center justify-center overflow-hidden">
                {perfume.imageUrl ? (
                  <img
                    src={optimizeImage(perfume.imageUrl, 500)}
                    alt={perfume.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain p-6"
                  />
                ) : (
                  <div className="w-20 h-[154px] bg-sand flex items-end justify-center pb-2 text-[10px] opacity-40">
                    {perfume.name}
                  </div>
                )}
                {typeof perfume.matchScore === 'number' && perfume.matchScore > 0 && (
                  <div className="absolute top-0 left-0 bg-red text-white px-[11px] py-1.5 text-[12.5px]">
                    {perfume.matchScore}% match
                  </div>
                )}
                <div className="absolute right-3 bottom-3">
                  <StrengthBars strength={perfume.strength} />
                </div>
              </div>
              <div className="flex justify-between items-baseline gap-3 mt-3.5">
                <div>
                  <div className="font-serif text-2xl leading-[1.1]">{perfume.name}</div>
                  <div className="text-[13px] opacity-45 mt-1">
                    {perfume.brand} · {perfume.strength}
                  </div>
                </div>
                <div className="font-serif text-[19px] whitespace-nowrap">{perfume.price}</div>
              </div>
              <div className="text-[13px] leading-[1.55] opacity-55 mt-2">{line}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
