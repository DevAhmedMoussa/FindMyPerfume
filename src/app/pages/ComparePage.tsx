import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Droplet, Search as SearchIcon, Loader2 } from 'lucide-react';
import { Header } from '../components/Header';
import { NoteChip } from '../components/NoteChip';
import { useCompare } from '../context/CompareContext';
import { getAllNoteNames, searchPerfumesByText } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { optimizeImage } from '../utils/cloudinary';

const STRENGTH_STEPS: Record<string, number> = { Light: 1, Medium: 2, Strong: 3 };
const DEBOUNCE_MS = 250;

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

const TIERS = [
  { key: 'topNotes', label: 'Top notes' },
  { key: 'middleNotes', label: 'Heart notes' },
  { key: 'baseNotes', label: 'Base notes' },
] as const;

interface ComparePageProps {
  allPerfumes: Perfume[];
  loading: boolean;
  error: string | null;
}

export default function ComparePage({ allPerfumes, loading, error }: ComparePageProps) {
  const { compareList, isInCompare, toggleCompare, removeFromCompare, clearCompare } = useCompare();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [maxMessage, setMaxMessage] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setResultsOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const term = debouncedQuery.trim();
  const searchResults = useMemo(
    () => (term ? searchPerfumesByText(allPerfumes, term).slice(0, 8) : []),
    [allPerfumes, term]
  );

  const handleAdd = (perfume: Perfume) => {
    const ok = toggleCompare(perfume);
    if (!ok) {
      setMaxMessage(true);
      setTimeout(() => setMaxMessage(false), 2000);
    }
  };

  const sharedNotes = useMemo(() => {
    if (compareList.length < 2) return new Set<string>();
    const counts = new Map<string, number>();
    compareList.forEach((p) => {
      new Set(getAllNoteNames(p)).forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
    });
    return new Set(
      Array.from(counts.entries())
        .filter(([, count]) => count > 1)
        .map(([name]) => name)
    );
  }, [compareList]);

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-8 pb-24">
        <div className="flex items-baseline justify-between gap-6 flex-wrap">
          <h1 className="font-serif font-light text-[36px] sm:text-[48px] tracking-tight m-0">
            Compare
          </h1>
          {compareList.length > 0 && (
            <button
              onClick={clearCompare}
              className="cursor-pointer bg-transparent border-0 text-[13.5px] text-red hover:text-red-dark transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
        <p className="text-[14.5px] opacity-55 mt-2">
          Search for perfumes below and add up to three to compare.
        </p>

        {/* Search */}
        <div ref={searchBoxRef} className="relative mt-6 max-w-[480px]">
          <div className="flex items-center gap-3 py-3 border-b-2 border-ink">
            <SearchIcon className="w-4 h-4 opacity-40 flex-shrink-0" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setResultsOpen(true);
              }}
              onFocus={() => setResultsOpen(true)}
              placeholder="search by name or brand…"
              className="flex-1 border-0 bg-transparent outline-none text-[16px] min-w-0"
            />
            {loading && allPerfumes.length === 0 ? (
              <Loader2 className="w-4 h-4 animate-spin opacity-40 flex-shrink-0" />
            ) : (
              query.length > 0 && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="cursor-pointer bg-transparent border-0 text-[12px] opacity-40 hover:opacity-100 hover:text-red transition-colors flex-shrink-0"
                >
                  clear
                </button>
              )
            )}
          </div>

          {error && <p className="text-[12.5px] text-red mt-2">Couldn't load the catalogue: {error}</p>}

          {resultsOpen && term && (
            <div
              className="absolute z-20 left-0 right-0 mt-1 bg-white border border-ink/10 max-h-[360px] overflow-y-auto"
              style={{ boxShadow: '0 20px 50px -20px rgba(14,14,14,.4)' }}
            >
              {searchResults.length === 0 ? (
                <p className="px-4 py-6 text-[13.5px] opacity-45 text-center">
                  No perfumes match &ldquo;{term}&rdquo;.
                </p>
              ) : (
                searchResults.map((p) => {
                  const added = isInCompare(p.id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 px-4 py-3 border-b border-ink/10 last:border-b-0"
                    >
                      <div className="w-10 h-10 bg-cream flex items-center justify-center flex-shrink-0">
                        {p.imageUrl ? (
                          <img
                            src={optimizeImage(p.imageUrl, 80)}
                            alt={p.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <div className="w-3 h-6 bg-sand" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-serif text-[16px] leading-[1.15] truncate">{p.name}</div>
                        <div className="text-[12px] opacity-45 truncate">
                          {p.brand} · {p.price}
                        </div>
                      </div>
                      <button
                        onClick={() => handleAdd(p)}
                        className={`flex-shrink-0 cursor-pointer px-3 py-1.5 text-[12.5px] transition-colors ${
                          added
                            ? 'bg-ink text-cream hover:bg-red'
                            : 'border border-ink/20 hover:border-ink'
                        }`}
                      >
                        {added ? '✓ Added' : 'Compare'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {maxMessage && <p className="mt-2 text-[12.5px] text-red">Max 3 perfumes.</p>}
        </div>

        {/* Selected so far */}
        {compareList.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6">
            {compareList.map((p) => (
              <div key={p.id} className="flex items-center gap-2 bg-ink text-cream pl-3 pr-2 py-1.5 text-[13px]">
                {p.name}
                <button
                  onClick={() => removeFromCompare(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="cursor-pointer bg-transparent border-0 opacity-60 hover:opacity-100 hover:text-red transition-colors leading-none"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Comparison grid, or a prompt while fewer than 2 are selected */}
        {compareList.length < 2 ? (
          <div className="text-center py-16 opacity-45">
            <Droplet className="w-12 h-12 mx-auto mb-4 opacity-60" />
            <p className="text-lg font-serif font-light">
              {compareList.length === 0
                ? 'Search above and add at least two perfumes to compare.'
                : 'Add one more perfume to start comparing.'}
            </p>
          </div>
        ) : (
          <div className="mt-10">
            {sharedNotes.size > 0 && (
              <p className="text-[13px] opacity-55 mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red flex-shrink-0" />
                Red highlights mark notes shared by more than one of these perfumes.
              </p>
            )}
            <div className="overflow-x-auto pb-2 -mx-5 px-5 sm:mx-0 sm:px-0">
              <div
                className="grid gap-6 min-w-[640px] sm:min-w-0"
                style={{ gridTemplateColumns: `repeat(${compareList.length}, minmax(220px, 1fr))` }}
              >
                {compareList.map((perfume) => (
                  <div key={perfume.id} className="min-w-0">
                    <div className="flex items-center gap-3 pb-4 border-b border-ink/10">
                      <div className="relative bg-white w-[120px] h-[120px] flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {perfume.imageUrl ? (
                          <img
                            src={optimizeImage(perfume.imageUrl, 240)}
                            alt={perfume.name}
                            className="w-full h-full object-contain p-3"
                          />
                        ) : (
                          <div className="w-8 h-16 bg-sand" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link to={`/perfume/${perfume.id}`} className="block">
                          <div className="font-serif text-lg leading-[1.15] hover:text-red transition-colors truncate">
                            {perfume.name}
                          </div>
                        </Link>
                        <div className="text-[12px] opacity-45 mt-0.5 truncate">{perfume.brand}</div>
                        <div className="font-serif text-base mt-2">{perfume.price}</div>
                      </div>
                      <button
                        onClick={() => removeFromCompare(perfume.id)}
                        aria-label={`Remove ${perfume.name} from comparison`}
                        className="cursor-pointer bg-ink/80 text-cream w-6 h-6 flex-shrink-0 flex items-center justify-center text-sm leading-none transition-colors hover:bg-red self-start"
                      >
                        ×
                      </button>
                    </div>

                    <div className="mt-4 pb-4 border-b border-ink/10">
                      <div className="text-[11.5px] opacity-40 mb-1.5">Strength</div>
                      <div className="flex items-center gap-2">
                        <StrengthBars strength={perfume.strength} />
                        <span className="text-[13px]">{perfume.strength}</span>
                      </div>
                    </div>

                    {TIERS.map(({ key, label }) => {
                      const notes = perfume.notes[key];
                      if (!notes || notes.length === 0) return null;
                      return (
                        <div key={key} className="mt-5 pt-4 border-t border-ink/10">
                          <div className="text-[11.5px] opacity-40 mb-2.5">{label}</div>
                          <div className="flex flex-wrap gap-3">
                            {notes.map((n) => (
                              <NoteChip
                                key={n.noteName}
                                name={n.noteName}
                                imageUrl={n.noteUrl}
                                highlighted={sharedNotes.has(n.noteName)}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
