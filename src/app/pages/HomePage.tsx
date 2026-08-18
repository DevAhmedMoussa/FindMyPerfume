import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { NoteSelector } from '../components/NoteSelector';
import { PerfumeRecommendation } from '../components/PerfumeRecommendation';
import {
  getRecommendedPerfumes,
  getAllUniqueNoteNames,
  getUniqueBrands,
} from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Loader2 } from 'lucide-react';
import { optimizeImage } from '../utils/cloudinary';

interface HomePageProps {
  allPerfumes: Perfume[];
  loading: boolean;
  error: string | null;
  selectedNotes: string[];
  setSelectedNotes: (notes: string[]) => void;
}

export default function HomePage({
  allPerfumes,
  loading,
  error,
  selectedNotes,
  setSelectedNotes,
}: HomePageProps) {
  const [noteQuery, setNoteQuery] = useState('');
  const recommendedPerfumes = getRecommendedPerfumes(allPerfumes, selectedNotes);
  const availableNotes = getAllUniqueNoteNames(allPerfumes);
  const brands = getUniqueBrands(allPerfumes);
  const hero = allPerfumes[0];

  const openAssistant = () => window.dispatchEvent(new CustomEvent('open-chat-widget'));

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />

      {loading ? (
        <div className="flex justify-center items-center py-24 opacity-50 gap-3">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading perfumes…</span>
        </div>
      ) : error ? (
        <div className="max-w-2xl mx-auto text-center py-16 text-red">
          <p className="font-medium mb-1">Could not load perfumes</p>
          <p className="text-sm opacity-70">{error}</p>
        </div>
      ) : (
        <main>
          {/* Hero */}
          <section className="grid md:grid-cols-[1.1fr_.9fr] gap-10 md:gap-[60px] items-center px-5 sm:px-[52px] pt-12 pb-14 sm:pt-[74px] sm:pb-[76px]">
            <div>
              <h1 className="fade-up font-serif font-light text-[50px] sm:text-[76px] lg:text-[102px] leading-[.96] tracking-tight m-0 max-w-[16ch]">
                Find it by what it actually <span className="italic text-red">smells of.</span>
              </h1>
              <p className="fade-up max-w-[44ch] text-[17.5px] leading-[1.7] opacity-60 mt-[30px]">
                Every fragrance in the index is broken down into its real top, heart and base
                notes. Pick the notes you love and the catalogue reorders itself around them.
              </p>
              <div className="fade-up flex gap-8 sm:gap-9 mt-8 text-[13.5px] opacity-45 flex-wrap">
                <span>
                  <span className="font-serif text-[25px] text-ink opacity-100">
                    {allPerfumes.length}
                  </span>{' '}
                  perfumes
                </span>
                <span>
                  <span className="font-serif text-[25px] text-ink opacity-100">
                    {brands.length}
                  </span>{' '}
                  local brands
                </span>
                <span>
                  <span className="font-serif text-[25px] text-ink opacity-100">
                    {availableNotes.length}
                  </span>{' '}
                  notes
                </span>
              </div>
            </div>

            {hero && (
              <Link to={`/perfume/${hero.id}`} className="relative block cursor-pointer group">
                <div className="absolute right-0 top-[34px] w-[68%] h-[76%] bg-red" />
                <div className="relative bg-white aspect-[4/5] flex items-center justify-center mr-8 sm:mr-[50px] transition-transform duration-500 group-hover:-translate-y-1.5">
                  {hero.imageUrl ? (
                    <img
                      src={optimizeImage(hero.imageUrl, 500)}
                      alt={hero.name}
                      className="w-full h-full object-contain p-8"
                    />
                  ) : (
                    <div className="w-[120px] h-[230px] bg-sand" />
                  )}
                  <div className="absolute left-0 bottom-0 bg-ink text-cream px-5 py-3.5">
                    <div className="font-serif text-[26px] leading-[1.06]">{hero.name}</div>
                    <div className="text-[12.5px] opacity-55 mt-[3px]">
                      {hero.brand} · {hero.price}
                    </div>
                  </div>
                </div>
              </Link>
            )}
          </section>

          {/* Note selector */}
          <section className="px-5 sm:px-[52px]">
            <div className="flex items-baseline justify-between gap-6 pb-5 border-b border-ink/10">
              <h2 className="font-serif font-light text-[33px] tracking-tight m-0">
                Choose your notes
              </h2>
              <span className="text-[13.5px] opacity-45 hidden sm:inline">
                Match score updates as you pick
              </span>
            </div>
            <div className="pt-[30px]">
              <NoteSelector
                selectedNotes={selectedNotes}
                onNotesChange={setSelectedNotes}
                availableNotes={availableNotes}
                query={noteQuery}
                onQueryChange={setNoteQuery}
              />
            </div>
          </section>

          {/* Recommendations */}
          {selectedNotes.length > 0 && (
            <section className="px-5 sm:px-[52px] pt-[76px]">
              <PerfumeRecommendation
                perfumes={recommendedPerfumes}
                title="Recommended for you"
                selectedNotes={selectedNotes}
              />
            </section>
          )}

          {/* Brands preview */}
          {brands.length > 0 && (
            <section className="px-5 sm:px-[52px] pt-20">
              <div className="flex items-baseline justify-between gap-6 pb-[22px] border-b border-ink/10">
                <h2 className="font-serif font-light text-[33px] tracking-tight m-0">
                  Local brands
                </h2>
                <Link to="/brands" className="text-[13.5px] text-red hover:text-red-dark">
                  All brands
                </Link>
              </div>
              {brands.slice(0, 4).map((b, i) => (
                <Link
                  key={b.brand}
                  to={`/brands/${encodeURIComponent(b.brand)}`}
                  className="grid grid-cols-[40px_54px_1fr_auto_auto] sm:grid-cols-[54px_64px_1fr_auto_auto] gap-4 sm:gap-7 items-center py-[22px] border-b border-ink/10 cursor-pointer transition-[padding] hover:pl-3"
                >
                  <span className="font-serif text-[21px] opacity-30">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="h-16 bg-white flex items-center justify-center">
                    {b.brandUrl && (
                      <img
                        src={optimizeImage(b.brandUrl, 128)}
                        alt={b.brand}
                        className="w-full h-full object-contain p-2"
                      />
                    )}
                  </div>
                  <div className="font-serif text-xl sm:text-[29px] leading-[1.08] truncate">
                    {b.brand}
                  </div>
                  <span className="text-[13px] opacity-45 whitespace-nowrap hidden sm:inline">
                    {allPerfumes.filter((p) => p.brand === b.brand).length} perfumes
                  </span>
                  <span className="text-red text-base">⟶</span>
                </Link>
              ))}
            </section>
          )}

          {/* Assistant CTA */}
          <section
            onClick={openAssistant}
            className="mt-20 sm:mt-[88px] bg-ink text-cream px-5 sm:px-[52px] py-16 sm:py-20 relative overflow-hidden cursor-pointer"
          >
            <div
              className="absolute right-[6%] -bottom-[190px] w-[420px] h-[420px] rounded-full bg-red opacity-50 pointer-events-none"
              style={{ filter: 'blur(120px)' }}
            />
            <div className="relative max-w-[1180px]">
              <div className="flex items-center gap-2.5 text-[13px] opacity-60">
                <span className="w-[5px] h-[5px] rounded-full bg-red" style={{ animation: 'pulseDot 2.6s infinite' }} />
                Perfume Assistant · online
              </div>
              <h2 className="font-serif font-light text-[38px] sm:text-[56px] lg:text-[72px] leading-[1.02] tracking-tight mt-4 max-w-[24ch]">
                Say it in a sentence and <span className="italic text-[#ff5f6d]">it reads the catalogue for you.</span>
              </h2>
              <div className="flex items-end justify-between gap-10 mt-7 flex-wrap">
                <p className="max-w-[48ch] text-[16.5px] leading-[1.72] opacity-70 m-0">
                  Likes, dislikes, budget, occasion, the weather — in English or Arabic. It only
                  ever recommends perfumes that exist in this catalogue.
                </p>
                <span className="text-[14.5px] text-[#ff5f6d]">Start a conversation ⟶</span>
              </div>
            </div>
          </section>

          <footer className="px-5 sm:px-[52px] py-10 flex justify-between items-baseline text-[13px] opacity-40">
            <span>An index of Egyptian perfumery</span>
            <span className="font-arabic">عطور مصرية</span>
          </footer>
        </main>
      )}
    </div>
  );
}
