import { useParams, Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { PerfumeRecommendation } from '../components/PerfumeRecommendation';
import { getAllNoteNames } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Loader2 } from 'lucide-react';
import { optimizeImage } from '../utils/cloudinary';
import { noteTint } from '../utils/noteColor';
import { useLanguage } from '../context/LanguageContext';

interface BrandDetailPageProps {
  allPerfumes: Perfume[];
  loading: boolean;
  error: string | null;
}

export default function BrandDetailPage({ allPerfumes, loading, error }: BrandDetailPageProps) {
  const { t } = useLanguage();
  const { brandSlug } = useParams<{ brandSlug: string }>();
  const brandName = brandSlug ? decodeURIComponent(brandSlug) : '';
  const brandPerfumes = allPerfumes.filter((p) => p.brand === brandName);
  const brandUrl = brandPerfumes.find((p) => p.brandUrl)?.brandUrl;

  const noteCounts = new Map<string, number>();
  brandPerfumes.forEach((p) => getAllNoteNames(p).forEach((n) => noteCounts.set(n, (noteCounts.get(n) || 0) + 1)));
  const topNotes = Array.from(noteCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const priceNums = brandPerfumes
    .map((p) => parseInt(p.price.replace(/[^0-9]/g, ''), 10) || 0)
    .sort((a, b) => a - b);
  const priceRange = priceNums.length
    ? `${priceNums[0].toLocaleString()}–${priceNums[priceNums.length - 1].toLocaleString()} EGP`
    : '—';

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-8 pb-24">
        <Link
          to="/brands"
          className="text-[13.5px] opacity-45 hover:opacity-100 hover:text-red transition-colors"
        >
          {t('brands_back_all')}
        </Link>

        {loading ? (
          <div className="flex justify-center py-16 opacity-50 gap-3">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>{t('brands_loading_perfumes')}</span>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red">{error}</div>
        ) : (
          <>
            <div className="grid grid-cols-[100px_1fr] sm:grid-cols-[130px_1fr] gap-6 sm:gap-10 items-end pt-7 pb-[30px] border-b border-ink/10">
              <div className="bg-white aspect-square flex items-center justify-center">
                {brandUrl ? (
                  <img src={optimizeImage(brandUrl, 160)} alt={brandName} className="w-full h-full object-contain p-3" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-sand" />
                )}
              </div>
              <div>
                <h1 className="font-serif font-light text-[36px] sm:text-[56px] lg:text-[80px] leading-none tracking-tight m-0">
                  {brandName}
                </h1>
                <div className="flex gap-6 sm:gap-10 mt-5 text-[13.5px] opacity-45 flex-wrap">
                  <span>
                    <span className="font-serif text-2xl text-ink opacity-100">{brandPerfumes.length}</span>{' '}
                    {brandPerfumes.length === 1 ? t('perfumes_singular') : t('perfumes_plural')}
                  </span>
                  <span>
                    <span className="font-serif text-2xl text-ink opacity-100">{noteCounts.size}</span> {t('notes_label')}
                  </span>
                  <span className="font-serif text-2xl text-ink opacity-100">{priceRange}</span>
                </div>
              </div>
            </div>

            {topNotes.length > 0 && (
              <div className="flex flex-wrap gap-5 pt-6">
                <div className="text-[13px] opacity-40 w-full">{t('brands_common_notes')}</div>
                {topNotes.map(([n, c]) => (
                  <div key={n} className="flex items-center gap-2.5 text-sm">
                    <span className="w-[18px] h-[18px] rounded-full" style={{ background: noteTint(n) }} />
                    {n}
                    <span className="opacity-40 text-[12.5px]">×{c}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-11">
              <PerfumeRecommendation
                perfumes={brandPerfumes}
                title={`${t('brands_perfumes_by')} ${brandName}`}
                emptyMessage={t('brands_none_for_brand')}
                countLabel={(n) => `${n} ${n === 1 ? t('perfumes_singular') : t('perfumes_plural')}`}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
