import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Perfume } from '../data/perfumes';
import { optimizeImage } from '../utils/cloudinary';

interface FeaturedCarouselProps {
  perfumes: Perfume[];
}

export function FeaturedCarousel({ perfumes }: FeaturedCarouselProps) {
  const [index, setIndex] = useState(0);
  const items = perfumes.slice(0, 10);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);

  if (items.length === 0) return null;

  const perfume = items[index % items.length];
  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <div className="relative">
      <Link to={`/perfume/${perfume.id}`} className="relative block cursor-pointer group">
        <div className="absolute right-0 top-[34px] w-[68%] h-[76%] bg-red" />
        <div className="relative bg-white aspect-[4/5] flex items-center justify-center mr-8 sm:mr-[50px] transition-transform duration-500 group-hover:-translate-y-1.5 overflow-hidden">
          {perfume.imageUrl ? (
            <img
              key={perfume.id}
              src={optimizeImage(perfume.imageUrl, 500)}
              alt={perfume.name}
              className="w-full h-full object-contain p-8"
            />
          ) : (
            <div className="w-[120px] h-[230px] bg-sand" />
          )}
          <div className="absolute left-0 bottom-0 bg-ink text-cream px-5 py-3.5">
            <div className="font-serif text-[26px] leading-[1.06]">{perfume.name}</div>
            <div className="text-[12.5px] opacity-55 mt-[3px]">
              {perfume.brand} · {perfume.price}
            </div>
          </div>
        </div>
      </Link>

      {items.length > 1 && (
        <>
          <div className="flex gap-6 mt-4 mr-8 sm:mr-[50px] justify-end">
            <button
              onClick={(e) => {
                e.preventDefault();
                prev();
              }}
              aria-label="Previous perfume"
              className="cursor-pointer bg-transparent border-0 text-lg opacity-45 hover:opacity-100 hover:text-red transition-colors"
            >
              ←
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                next();
              }}
              aria-label="Next perfume"
              className="cursor-pointer bg-transparent border-0 text-lg opacity-45 hover:opacity-100 hover:text-red transition-colors"
            >
              →
            </button>
          </div>
          <div className="flex gap-1.5 mt-2 mr-8 sm:mr-[50px] justify-end">
            {items.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setIndex(i)}
                aria-label={`Show ${p.name}`}
                className="cursor-pointer border-0 p-0 w-[6px] h-[6px] rounded-full transition-colors"
                style={{ background: i === index ? '#ce1126' : 'rgba(14,14,14,.18)' }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
