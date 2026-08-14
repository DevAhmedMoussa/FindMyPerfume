import { useState, useRef, useEffect } from 'react';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';

interface NoteSelectorProps {
  selectedNotes: string[];
  onNotesChange: (notes: string[]) => void;
  availableNotes: string[]; // all real note names fetched from Firestore
}

export function NoteSelector({ selectedNotes, onNotesChange, availableNotes }: NoteSelectorProps) {
  const [inputValue, setInputValue] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter: starts-with match, excludes already-selected notes, capped for perf
  const suggestions = inputValue.trim()
    ? availableNotes
      .filter(
        (n) =>
          n.toLowerCase().startsWith(inputValue.trim().toLowerCase()) &&
          !selectedNotes.map((s) => s.toLowerCase()).includes(n.toLowerCase())
      )
      .slice(0, 8)
    : [];

  // Close dropdown on outside click / tap
  useEffect(() => {
    function handleClickOutside(e: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const selectNote = (note: string) => {
    if (!selectedNotes.map((n) => n.toLowerCase()).includes(note.toLowerCase())) {
      onNotesChange([...selectedNotes, note]);
    }
    setInputValue('');
    setIsOpen(false);
    setHighlightedIndex(0);
  };

  const handleRemoveNote = (note: string) => {
    onNotesChange(selectedNotes.filter((n) => n !== note));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      selectNote(suggestions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div ref={containerRef} className="relative">
        <label className="block text-sm font-medium text-amber-900 mb-2">
          Add Perfume Notes
        </label>
        <Input
          type="text"
          inputMode="search"
          autoComplete="off"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Start typing a note (e.g., Rose, Amber…)"
          className="h-12 text-base border-amber-200 focus:border-amber-400 focus:ring-amber-400/20"
        />

        {/* Dropdown suggestions — touch-friendly row height */}
        {isOpen && inputValue.trim() && (
          <div className="absolute z-20 mt-1 w-full max-h-64 overflow-y-auto bg-white border border-amber-200 rounded-lg shadow-lg">
            {suggestions.length > 0 ? (
              suggestions.map((note, i) => (
                <button
                  key={note}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()} // keep input focused on desktop
                  onClick={() => selectNote(note)}
                  className={`w-full text-left px-4 py-3 text-base sm:text-sm sm:py-2 transition-colors ${i === highlightedIndex
                      ? 'bg-amber-100 text-amber-900'
                      : 'text-gray-700 active:bg-amber-50 sm:hover:bg-amber-50'
                    }`}
                >
                  {note}
                </button>
              ))
            ) : (
              <div className="px-4 py-3 text-sm text-gray-400">
                No matching notes found
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Notes */}
      {selectedNotes.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-amber-900 mb-2">
            Selected Notes ({selectedNotes.length})
          </label>
          <div className="flex flex-wrap gap-2">
            {selectedNotes.map((note) => (
              <Badge
                key={note}
                variant="secondary"
                className="bg-amber-100 text-amber-900 border border-amber-300 pr-1 pl-3 py-2 text-sm"
              >
                {note}
                <button
                  onClick={() => handleRemoveNote(note)}
                  className="ml-2 hover:bg-amber-300 active:bg-amber-300 rounded-full p-1 transition-colors"
                  aria-label={`Remove ${note}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}