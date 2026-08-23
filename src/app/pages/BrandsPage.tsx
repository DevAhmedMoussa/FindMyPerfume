import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { getUniqueBrands } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Loader2 } from 'lucide-react';
import { optimizeImage } from '../utils/cloudinary';
import { useLanguage } from '../context/LanguageContext';

interface BrandsPageProps {
  allPerfumes: Perfume[];
  loading: boolean;
  error: string | null;
}

export default function BrandsPage({ allPerfumes, loading, error }: BrandsPageProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const brands = getUniqueBrands(allPerfumes);
  const q = query.trim().toLowerCase();
  const shown = brands.filter((b) => !q || b.brand.toLowerCase().includes(q));

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-[50px] pb-24">
        <h1 className="font-serif font-light text-[44px] sm:text-[64px] lg:text-[84px] leading-none tracking-tight m-0 max-w-[18ch]">
          {t('brands_title_a')} <span className="italic text-red">{t('brands_title_em')}</span>
        </h1>
        <p className="max-w-[52ch] text-[17px] leading-[1.7] opacity-60 mt-[26px]">
          {t('brands_subtitle')}
        </p>

        <div className="flex items-center gap-4 py-[13px] border-b-2 border-ink mt-[38px] max-w-[420px]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('brands_search_placeholder')}
            className="flex-1 border-0 bg-transparent outline-none text-base min-w-0"
          />
          <span className="text-[12.5px] opacity-40">{brands.length}</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 opacity-50 gap-3">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>{t('brands_loading')}</span>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red">{error}</div>
        ) : shown.length === 0 ? (
          <p className="text-center opacity-50 py-12">{t('brands_none_found')}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-[2px] mt-[34px]">
            {shown.map((b) => (
              <Link
                key={b.brand}
                to={`/brands/${encodeURIComponent(b.brand)}`}
                className="group bg-white p-6 cursor-pointer ring-1 ring-inset ring-transparent transition-all hover:ring-ink/15 hover:-translate-y-1 hover:shadow-[0_18px_36px_-24px_rgba(14,14,14,.35)]"
              >
                <div className="h-24 flex items-center justify-center">
                  {b.brandUrl ? (
                    <img
                      src={optimizeImage(b.brandUrl, 160)}
                      alt={b.brand}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-sand" />
                  )}
                </div>
                <div className="font-serif text-2xl leading-[1.12] mt-5">{b.brand}</div>
                <div className="flex justify-between items-baseline mt-2.5 text-[12.5px] opacity-50">
                  <span>
                    {allPerfumes.filter((p) => p.brand === b.brand).length}{' '}
                    {allPerfumes.filter((p) => p.brand === b.brand).length === 1
                      ? t('perfumes_singular')
                      : t('perfumes_plural')}
                  </span>
                  <span className="text-red group-hover:text-red-dark transition-colors">⟶</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
