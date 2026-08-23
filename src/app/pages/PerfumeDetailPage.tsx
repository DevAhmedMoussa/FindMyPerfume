import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchPerfumeById, fetchPerfumes, getAllNoteNames } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Loader2 } from 'lucide-react';
import { NoteChip } from '../components/NoteChip';
import { Header } from '../components/Header';
import { LoginModal } from '../components/auth/LoginModal';
import { ReviewsSection } from '../components/reviews/ReviewsSection';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImage } from '../utils/cloudinary';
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

export default function PerfumeDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isSaved, toggleWishlist } = useWishlist();
  const [perfume, setPerfume] = useState<Perfume | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [reviewSummary, setReviewSummary] = useState<{ average: number; count: number } | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setReviewSummary(null);
    fetchPerfumeById(id)
      .then((data) => setPerfume(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream text-ink font-sans">
        <Header />
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-red" />
        </div>
      </div>
    );
  }

  if (error || !perfume) {
    return (
      <div className="min-h-screen bg-cream text-ink font-sans">
        <Header />
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <p className="opacity-60">{t('detail_not_found')}</p>
          <Link to="/" className="text-red">{t('detail_back_home')}</Link>
        </div>
      </div>
    );
  }

  const tiers = [
    { label: t('detail_top_notes'), notes: perfume.notes.topNotes },
    { label: t('detail_heart_notes'), notes: perfume.notes.middleNotes },
    { label: t('detail_base_notes'), notes: perfume.notes.baseNotes },
  ];

  const saved = isSaved(perfume.id);

  const handleSaveClick = async () => {
    if (!user) {
      setLoginOpen(true);
      return;
    }
    setSavingWishlist(true);
    try {
      await toggleWishlist(perfume.id);
    } catch (err) {
      console.error('Wishlist toggle failed:', err);
    } finally {
      setSavingWishlist(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-8 pb-24">
        <button
          onClick={() => navigate(-1)}
          className="cursor-pointer bg-transparent border-0 p-0 text-[13.5px] opacity-45 hover:opacity-100 hover:text-red transition-colors"
        >
          {t('detail_back')}
        </button>

        <div className="grid md:grid-cols-[.95fr_1.05fr] gap-10 md:gap-[60px] pt-6 items-start">
          <div className="md:sticky md:top-[100px]">
            <div className="bg-white aspect-[4/5] flex items-center justify-center">
              {perfume.imageUrl ? (
                <img
                  src={optimizeImage(perfume.imageUrl, 800)}
                  alt={perfume.name}
                  className="w-full h-full object-contain p-8"
                />
              ) : (
                <div className="w-[146px] h-[280px] bg-sand" />
              )}
            </div>
            <button
              onClick={handleSaveClick}
              disabled={savingWishlist}
              className={`w-full mt-5 cursor-pointer py-[15px] text-[13.5px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                saved
                  ? 'border-0 bg-ink text-cream hover:bg-red'
                  : 'border border-ink/20 bg-transparent hover:border-red hover:text-red'
              }`}
            >
              {savingWishlist ? t('detail_saving') : saved ? t('detail_saved') : t('detail_save')}
            </button>
          </div>

          <div>
            <Link to={`/brands/${encodeURIComponent(perfume.brand)}`} className="text-[13.5px] text-red">
              {perfume.brand} ⟶
            </Link>
            <h1 className="font-serif font-light text-[44px] sm:text-[58px] lg:text-[70px] leading-[.98] tracking-tight mt-3 mb-0">
              {perfume.name}
            </h1>
            <div className="flex items-baseline gap-5 mt-6 pb-6 border-b border-ink/10 flex-wrap">
              <span className="font-serif text-[31px]">{perfume.price}</span>
              <div className="flex items-center gap-2.5">
                <StrengthBars strength={perfume.strength} />
                <span className="text-[13.5px] opacity-50">
                  {t('detail_strength_label')} · {t(STRENGTH_LABEL_KEYS[perfume.strength] ?? 'strength_medium')}
                </span>
              </div>
              {reviewSummary && reviewSummary.count > 0 && (
                <button
                  onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
                  className="cursor-pointer bg-transparent border-0 p-0 text-[13.5px] text-red hover:text-red-dark transition-colors"
                >
                  {reviewSummary.average.toFixed(1)} ★ · {reviewSummary.count}{' '}
                  {reviewSummary.count === 1 ? t('detail_review_suffix_one') : t('detail_review_suffix_many')}
                </button>
              )}
            </div>
            <p className="text-lg leading-[1.72] mt-7 max-w-[56ch] opacity-80">
              {perfume.description}
            </p>

            <div className="mt-12">
              <div className="text-[13px] opacity-40 pb-4 border-b border-ink/10">{t('detail_notes_heading')}</div>
              <div className="grid gap-8 pt-[26px]">
                {tiers.map(
                  (tier) =>
                    tier.notes.length > 0 && (
                      <div key={tier.label} className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 sm:gap-[26px] items-start">
                        <div>
                          <div className="font-serif text-[22px] leading-[1.1]">{tier.label}</div>
                          <div className="text-[12.5px] opacity-40 mt-[3px]">
                            {tier.notes.length} {t('detail_notes_count')}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-5">
                          {tier.notes.map((n) => (
                            <NoteChip key={n.noteName} name={n.noteName} imageUrl={n.noteUrl} size="md" />
                          ))}
                        </div>
                      </div>
                    )
                )}
              </div>
            </div>

            <ReviewsSection perfumeId={perfume.id} onSummaryChange={setReviewSummary} />

            <SimilarPerfumes current={perfume} />
          </div>
        </div>
      </main>
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

function SimilarPerfumes({ current }: { current: Perfume }) {
  const { t } = useLanguage();
  const [all, setAll] = useState<Perfume[]>([]);

  useEffect(() => {
    fetchPerfumes().then(setAll);
  }, []);

  const currentNotes = getAllNoteNames(current);
  const similar = all
    .filter((p) => p.id !== current.id)
    .map((p) => {
      const shared = getAllNoteNames(p).filter((n) => currentNotes.includes(n));
      return { p, shared };
    })
    .sort((a, b) => b.shared.length - a.shared.length)
    .slice(0, 3);

  if (similar.length === 0) return null;

  return (
    <div className="mt-14">
      <div className="flex items-baseline justify-between pb-5 border-b border-ink/10">
        <h3 className="font-serif font-light text-[30px] tracking-tight m-0">{t('detail_similar')}</h3>
        <span className="text-[13px] opacity-40 hidden sm:inline">{t('detail_similar_hint')}</span>
      </div>
      {similar.map(({ p, shared }) => (
        <Link
          key={p.id}
          to={`/perfume/${p.id}`}
          className="grid grid-cols-[56px_1fr_auto] sm:grid-cols-[56px_1fr_auto_auto] gap-4 sm:gap-6 items-center py-[18px] border-b border-ink/10 cursor-pointer transition-[padding] hover:ps-3"
        >
          <div className="h-14 bg-white flex items-center justify-center">
            {p.imageUrl ? (
              <img src={optimizeImage(p.imageUrl, 100)} alt={p.name} className="w-full h-full object-contain p-1" />
            ) : (
              <div className="w-[17px] h-[33px] bg-sand" />
            )}
          </div>
          <div>
            <div className="font-serif text-[22px] leading-[1.1]">{p.name}</div>
            <div className="text-[13px] opacity-45 mt-[3px]">
              {p.brand} · {p.price}
            </div>
          </div>
          <span className="text-[13px] opacity-55 max-w-[30ch] hidden sm:inline truncate">
            {shared.join(' · ') || t('detail_similar_strength')}
          </span>
          <span className="font-serif text-[21px] text-red">
            {Math.round((shared.length / Math.max(currentNotes.length, 1)) * 100)}%
          </span>
        </Link>
      ))}
    </div>
  );
}
