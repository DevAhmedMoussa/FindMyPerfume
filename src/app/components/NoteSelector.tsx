import { useState } from 'react';
import { noteTint } from '../utils/noteColor';
import { useLanguage } from '../context/LanguageContext';

interface NoteSelectorProps {
  selectedNotes: string[];
  onNotesChange: (notes: string[]) => void;
  availableNotes: string[]; // all real note names fetched from Firestore
  popularNotes: string[]; // curated subset shown by default
  query: string;
  onQueryChange: (q: string) => void;
}

export function NoteSelector({
  selectedNotes,
  onNotesChange,
  availableNotes,
  popularNotes,
  query,
  onQueryChange,
}: NoteSelectorProps) {
  const { t } = useLanguage();
  const [showAll, setShowAll] = useState(false);
  const q = query.trim().toLowerCase();
  const isFiltering = q.length > 0;

  const shownNotes = isFiltering
    ? availableNotes.filter((n) => n.toLowerCase().includes(q))
    : showAll
      ? availableNotes
      : popularNotes;

  const toggleNote = (note: string) => {
    onNotesChange(
      selectedNotes.includes(note)
        ? selectedNotes.filter((n) => n !== note)
        : selectedNotes.concat(note)
    );
  };

  return (
    <div className="grid md:grid-cols-[1fr_300px] gap-10 md:gap-[52px]">
      <div>
        <div className="flex items-center gap-4 py-3.5 border-b-2 border-ink max-w-[560px]">
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t('notes_search_placeholder')}
            className="flex-1 border-0 bg-transparent outline-none text-[17px] min-w-0"
          />
          <span className="text-[12.5px] opacity-40 whitespace-nowrap">
            {isFiltering ? `${shownNotes.length} ${t('notes_label')}` : showAll ? `${availableNotes.length} ${t('notes_label')}` : t('notes_popular')}
          </span>
        </div>

        <div className="flex flex-wrap gap-[2px] mt-6">
          {shownNotes.map((n) => {
            const on = selectedNotes.includes(n);
            return (
              <button
                key={n}
                onClick={() => toggleNote(n)}
                className="cursor-pointer border-0 flex items-center gap-2.5 px-4 py-[11px] text-sm transition-colors"
                style={{
                  background: on ? '#0e0e0e' : '#fff',
                  color: on ? '#fbfaf9' : '#0e0e0e',
                }}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                  style={{ background: noteTint(n) }}
                />
                {n}
              </button>
            );
          })}
          {shownNotes.length === 0 && (
            <p className="text-sm opacity-40 py-4">{t('notes_no_matching')}</p>
          )}
        </div>

        {!isFiltering && !showAll && availableNotes.length > popularNotes.length && (
          <button
            onClick={() => setShowAll(true)}
            className="cursor-pointer bg-transparent border-0 mt-5 text-[13px] text-red hover:text-red-dark transition-colors"
          >
            {t('notes_show_all')} {availableNotes.length} {t('notes_show_all_suffix')}
          </button>
        )}
        {!isFiltering && showAll && (
          <button
            onClick={() => setShowAll(false)}
            className="cursor-pointer bg-transparent border-0 mt-5 text-[13px] opacity-45 hover:opacity-100 hover:text-red transition-colors"
          >
            {t('notes_show_popular_only')}
          </button>
        )}
      </div>

      <aside className="md:sticky md:top-24 self-start">
        <div className="text-[13px] opacity-40 mb-3.5">
          {t('notes_your_notes')} · {selectedNotes.length}
        </div>
        {selectedNotes.length > 0 ? (
          <>
            <div className="grid gap-[2px]">
              {selectedNotes.map((n) => (
                <div
                  key={n}
                  className="grid grid-cols-[26px_1fr_auto] gap-3 items-center bg-ink text-cream px-3 py-2.5"
                >
                  <span
                    className="w-[18px] h-[18px] rounded-full"
                    style={{ background: noteTint(n) }}
                  />
                  <span className="text-sm">{n}</span>
                  <button
                    onClick={() => toggleNote(n)}
                    className="bg-transparent border-0 text-cream/50 hover:text-red hover:opacity-100 text-[15px] leading-none cursor-pointer"
                    aria-label={`Remove ${n}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => onNotesChange([])}
              className="cursor-pointer bg-transparent border-0 pt-3.5 text-[13px] opacity-45 hover:opacity-100 hover:text-red transition-colors"
            >
              {t('notes_clear_all')}
            </button>
          </>
        ) : (
          <p className="text-sm leading-relaxed opacity-50">
            {t('notes_none_picked')}
          </p>
        )}
      </aside>
    </div>
  );
}
