import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X, Loader2 } from 'lucide-react';
import { searchPerfumesByText } from '../../data/perfumes';
import type { Perfume } from '../../data/perfumes';
import { optimizeImage } from '../../utils/cloudinary';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  perfumes: Perfume[];
  loading: boolean;
}

const DEBOUNCE_MS = 250;

export function SearchModal({ open, onClose, perfumes, loading }: SearchModalProps) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [term, setTerm] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input and lock page scroll while the modal is open — full-screen
  // on mobile, so a scrolled-through body behind it would be jarring.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Reset on close so reopening starts from a blank search.
  useEffect(() => {
    if (open) return;
    setDraft('');
    setTerm('');
  }, [open]);

  useEffect(() => {
    const t = setTimeout(() => setTerm(draft), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [draft]);

  if (!open) return null;

  const query = term.trim();
  const results = query ? searchPerfumesByText(perfumes, query) : [];

  const goToPerfume = (id: string) => {
    onClose();
    navigate(`/perfume/${id}`);
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-ink/50 backdrop-blur-sm flex items-start justify-center sm:pt-[10vh] px-0 sm:px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search perfumes"
        className="w-full h-[100dvh] sm:h-auto sm:max-h-[76vh] sm:max-w-[560px] bg-cream text-ink flex flex-col overflow-hidden"
        style={{
          animation: 'panelIn .25s cubic-bezier(.2,.7,.2,1) both',
          boxShadow: '0 30px 70px -30px rgba(14,14,14,.5)',
        }}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-ink/10 flex-shrink-0">
          <SearchIcon className="w-5 h-5 opacity-40 flex-shrink-0" />
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="search by name or brand…"
            inputMode="search"
            autoComplete="off"
            className="flex-1 border-0 bg-transparent outline-none text-[17px] min-w-0"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="cursor-pointer bg-transparent border-0 p-1 -mr-1 opacity-50 hover:opacity-100 hover:text-red transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 opacity-50">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Loading catalogue…</span>
            </div>
          ) : !query ? (
            <p className="px-5 py-14 text-sm opacity-45 text-center">
              Start typing a perfume or brand name.
            </p>
          ) : results.length === 0 ? (
            <p className="px-5 py-14 text-sm opacity-45 text-center">
              No perfumes match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div>
              {results.map((p) => (
                <button
                  key={p.id}
                  onClick={() => goToPerfume(p.id)}
                  className="w-full flex items-center gap-4 px-5 py-3.5 border-b border-ink/10 text-left cursor-pointer bg-transparent border-x-0 border-t-0 hover:bg-white transition-colors"
                >
                  <div className="w-12 h-12 bg-white flex items-center justify-center flex-shrink-0">
                    {p.imageUrl ? (
                      <img
                        src={optimizeImage(p.imageUrl, 96)}
                        alt={p.name}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <div className="w-4 h-8 bg-sand" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-serif text-[18px] leading-[1.1] truncate">{p.name}</div>
                    <div className="text-[12.5px] opacity-45 mt-0.5 truncate">
                      {p.brand} · {p.price}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
