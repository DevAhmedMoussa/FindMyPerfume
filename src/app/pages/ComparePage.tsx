import { Link } from 'react-router-dom';
import { Droplet } from 'lucide-react';
import { Header } from '../components/Header';
import { NoteChip } from '../components/NoteChip';
import { useCompare } from '../context/CompareContext';
import { getAllNoteNames } from '../data/perfumes';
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

const TIERS = [
  { key: 'topNotes', label: 'Top notes' },
  { key: 'middleNotes', label: 'Heart notes' },
  { key: 'baseNotes', label: 'Base notes' },
] as const;

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  if (compareList.length < 2) {
    return (
      <div className="min-h-screen bg-cream text-ink font-sans">
        <Header />
        <main className="px-5 sm:px-[52px] pt-16 pb-24 max-w-[520px] mx-auto text-center">
          <Droplet className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <h1 className="font-serif font-light text-[32px] leading-[1.15] m-0">
            Pick at least two perfumes to compare.
          </h1>
          <p className="text-[14px] opacity-55 mt-3 leading-relaxed">
            Tap the compare toggle (top-right of any perfume card) while browsing, then come back
            here.
          </p>
          <Link
            to="/"
            className="inline-block mt-7 cursor-pointer border-0 bg-red text-white px-6 py-3 text-[14px] transition-colors hover:bg-ink"
          >
            Browse perfumes
          </Link>
        </main>
      </div>
    );
  }

  // A note counts as "shared" once 2+ of the selected perfumes carry it,
  // regardless of which tier it sits in for each.
  const perfumeCounts = new Map<string, number>();
  compareList.forEach((p) => {
    new Set(getAllNoteNames(p)).forEach((name) => {
      perfumeCounts.set(name, (perfumeCounts.get(name) ?? 0) + 1);
    });
  });
  const sharedNotes = new Set(
    Array.from(perfumeCounts.entries())
      .filter(([, count]) => count > 1)
      .map(([name]) => name)
  );

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-8 pb-24">
        <div className="flex items-baseline justify-between gap-6 flex-wrap">
          <h1 className="font-serif font-light text-[36px] sm:text-[48px] tracking-tight m-0">
            Compare
          </h1>
          <button
            onClick={clearCompare}
            className="cursor-pointer bg-transparent border-0 text-[13.5px] text-red hover:text-red-dark transition-colors"
          >
            Clear all
          </button>
        </div>

        {sharedNotes.size > 0 && (
          <p className="text-[13px] opacity-55 mt-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red flex-shrink-0" />
            Red highlights mark notes shared by more than one of these perfumes.
          </p>
        )}

        <div className="mt-8 overflow-x-auto pb-2 -mx-5 px-5 sm:mx-0 sm:px-0">
          <div
            className="grid gap-6 min-w-[640px] sm:min-w-0"
            style={{ gridTemplateColumns: `repeat(${compareList.length}, minmax(220px, 1fr))` }}
          >
            {compareList.map((perfume) => (
              <div key={perfume.id} className="min-w-0">
                <div className="relative bg-white aspect-[4/5] flex items-center justify-center overflow-hidden">
                  {perfume.imageUrl ? (
                    <img
                      src={optimizeImage(perfume.imageUrl, 400)}
                      alt={perfume.name}
                      className="w-full h-full object-contain p-6"
                    />
                  ) : (
                    <div className="w-16 h-[130px] bg-sand" />
                  )}
                  <button
                    onClick={() => removeFromCompare(perfume.id)}
                    aria-label={`Remove ${perfume.name} from comparison`}
                    className="absolute top-2 right-2 cursor-pointer bg-ink/80 text-cream w-7 h-7 flex items-center justify-center text-sm leading-none transition-colors hover:bg-red"
                  >
                    ×
                  </button>
                </div>

                <Link to={`/perfume/${perfume.id}`} className="block mt-4">
                  <div className="font-serif text-xl leading-[1.15] hover:text-red transition-colors">
                    {perfume.name}
                  </div>
                </Link>
                <div className="text-[12.5px] opacity-45 mt-1">{perfume.brand}</div>

                <div className="mt-4 pt-4 border-t border-ink/10">
                  <div className="text-[11.5px] opacity-40">Price</div>
                  <div className="font-serif text-lg mt-0.5">{perfume.price}</div>
                </div>

                <div className="mt-4 pt-4 border-t border-ink/10">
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
      </main>
    </div>
  );
}
