import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingInputProps {
  value: number; // 0 (none selected) to 5
  onChange: (rating: number) => void;
  size?: number;
  disabled?: boolean;
}

export function StarRatingInput({ value, onChange, size = 26, disabled = false }: StarRatingInputProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const display = hoverValue ?? value;

  return (
    <div
      className="flex items-center gap-1"
      onMouseLeave={() => setHoverValue(null)}
      role="radiogroup"
      aria-label="Rating"
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          onClick={() => onChange(i)}
          onMouseEnter={() => setHoverValue(i)}
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} star${i === 1 ? '' : 's'}`}
          className="cursor-pointer bg-transparent border-0 p-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Star size={size} className={display >= i ? 'text-red' : 'text-ink/20'} fill={display >= i ? '#ce1126' : 'none'} />
        </button>
      ))}
    </div>
  );
}
