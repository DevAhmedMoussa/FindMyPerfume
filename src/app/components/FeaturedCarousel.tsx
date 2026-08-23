import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Perfume } from '../data/perfumes';
import { optimizeImage } from '../utils/cloudinary';

interface FeaturedCarouselProps {
  perfumes: Perfume[];
}

const AUTOPLAY_MS = 5000;

export function FeaturedCarousel({ perfumes }: FeaturedCarouselProps) {
  const [index, setIndex] = useState(0);
  const items = perfumes.slice(0, 8);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [items.length, index]);

  if (items.length === 0) return null;

  const current = items[index % items.length];

  return (
    <div className="w-full max-w-[400px] mx-auto md:mx-0">
      <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[.14em] opacity-45 mb-4">
        <span className="w-[5px] h-[5px] rounded-full bg-red" />
        Now in the spotlight
      </div>

      {/* Fanned card stack — overflow-hidden clips the peeking side cards so
          their rotated/translated bounding box can't push past the page
          edge and force horizontal scroll on narrow phones. */}
      <div className="relative h-[300px] sm:h-[340px] overflow-hidden" style={{ perspective: 900 }}>
        {items.map((p, i) => {
          const len = items.length;
          const diff = ((i - index + len) % len);
          const rel = diff > len / 2 ? diff - len : diff; // -.. 0 .. +..

          let style: CSSProperties;
          if (rel === 0) {
            style = { transform: 'translateX(0) rotate(0deg) scale(1)', opacity: 1, zIndex: 30 };
          } else if (rel === 1 || rel === -(len - 1)) {
            style = { transform: 'translateX(64px) rotate(7deg) scale(.86)', opacity: 0.5, zIndex: 20 };
          } else if (rel === -1 || rel === len - 1) {
            style = { transform: 'translateX(-64px) rotate(-7deg) scale(.86)', opacity: 0.5, zIndex: 20 };
          } else {
            style = { transform: 'translateX(0) scale(.6)', opacity: 0, zIndex: 0 };
          }
          const interactive = rel === 0;

          return (
            <Link
              key={p.id}
              to={`/perfume/${p.id}`}
              onClick={(e) => {
                if (!interactive) {
                  e.preventDefault();
                  setIndex(i);
                }
              }}
              className="absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out"
              style={{ ...style, pointerEvents: Math.abs(rel) <= 1 ? 'auto' : 'none' }}
            >
              <div className="relative w-[220px] sm:w-[240px] aspect-[3/4] bg-white shadow-[0_24px_48px_-24px_rgba(14,14,14,.4)] flex items-center justify-center">
                {p.imageUrl ? (
                  <img
                    src={optimizeImage(p.imageUrl, 400)}
                    alt={p.name}
                    className="w-full h-full object-contain p-7"
                  />
                ) : (
                  <div className="w-[90px] h-[170px] bg-sand" />
                )}
                {interactive && (
                  <span className="absolute top-3 left-3 bg-red text-white text-[10px] uppercase tracking-wider px-2 py-1">
                    Featured
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Title block for the active perfume */}
      <div key={current.id} className="mt-6" style={{ animation: 'fadeUp .4s ease both' }}>
        <div className="font-serif text-[26px] leading-[1.1]">{current.name}</div>
        <div className="text-[13px] opacity-50 mt-1">
          {current.brand} · {current.price}
        </div>
      </div>

      {/* Rail: numbered index + autoplay progress */}
      {items.length > 1 && (
        <div className="flex items-center gap-4 mt-5">
          <div className="flex gap-1">
            {items.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setIndex(i)}
                aria-label={`Show ${p.name}`}
                className="cursor-pointer border-0 bg-transparent p-0 relative h-[2px] w-6 overflow-hidden"
              >
                <span className="absolute inset-0 bg-ink/15" />
                {i === index && (
                  <span
                    key={index}
                    className="absolute inset-y-0 left-0 bg-red"
                    style={{ animation: `railFill ${AUTOPLAY_MS}ms linear forwards` }}
                  />
                )}
                {i < index && <span className="absolute inset-0 bg-red" />}
              </button>
            ))}
          </div>
          <span className="text-[11px] opacity-40 whitespace-nowrap">
            {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>
      )}
    </div>
  );
}
