import { Star } from 'lucide-react';

interface StarRatingDisplayProps {
  rating: number; // 0-5, fractional values (e.g. 4.3) render partial fill
  size?: number;
}

// Read-only star display. Each star is an empty outline with a filled star
// layered on top, clipped to the star's fill fraction — this renders any
// fractional rating (half stars, 4.3, etc.), not just whole numbers.
export function StarRatingDisplay({ rating, size = 16 }: StarRatingDisplayProps) {
  return (
    <div className="flex items-center gap-[2px]" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fillFraction = Math.max(0, Math.min(1, rating - (i - 1)));
        return (
          <span key={i} className="relative inline-block flex-shrink-0" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-ink/20" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fillFraction * 100}%` }}>
              <Star size={size} className="text-red" fill="#ce1126" />
            </span>
          </span>
        );
      })}
    </div>
  );
}
