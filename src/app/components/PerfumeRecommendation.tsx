import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Sparkles, Droplet } from 'lucide-react';
import { getAllNotes } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Link } from 'react-router-dom';
import { NoteChip } from './NoteChip';
import { optimizeImage } from '../utils/cloudinary';


interface PerfumeRecommendationProps {
  perfumes: Perfume[];
  title?: string;
  emptyMessage?: string;
  countLabel?: (n: number) => string;
}

export function PerfumeRecommendation({
  perfumes,
  title = 'Recommended for You',
  emptyMessage = 'Select some notes to discover your perfect fragrance',
  countLabel = (n) => `${n} ${n === 1 ? 'Match' : 'Matches'}`,
}: PerfumeRecommendationProps) {
  if (perfumes.length === 0) {
    return (
      <div className="text-center py-12 text-amber-700/60">
        <Droplet className="w-16 h-16 mx-auto mb-4 opacity-40" />
        <p className="text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-amber-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-600" />
          {title}
        </h2>
        <Badge variant="secondary" className="bg-amber-100 text-amber-900 border-amber-300">
          {countLabel(perfumes.length)}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {perfumes.map((perfume) => (
          <Link key={perfume.id} to={`/perfume/${perfume.id}`}>
            <Card className="overflow-hidden border-amber-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400"></div>

              {perfume.imageUrl ? (
                <div className="w-full h-56 bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center overflow-hidden">
                  <img
                    src={optimizeImage(perfume.imageUrl, 500)}
                    alt={perfume.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain p-4"
                  />
                </div>
              ) : (
                <div className="w-full h-56 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                  <Droplet className="w-12 h-12 text-amber-400/50" />
                </div>
              )}

              <div className="p-6">
                {perfume.matchScore && (
                  <div className="mb-3">
                    <Badge className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
                      {perfume.matchScore}% Match
                    </Badge>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-xl font-bold text-amber-900 mb-1">{perfume.name}</h3>
                  <p className="text-sm text-amber-700/80 mb-2">{perfume.brand}</p>
                  <p className="text-sm text-gray-600 line-clamp-2">{perfume.description}</p>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-medium text-amber-800 mb-2">Star Notes:</p>
                  <div className="flex flex-wrap gap-2">
                    {getAllNotes(perfume).slice(0, 6).map((note) => (
                      <NoteChip key={note.noteName} name={note.noteName} imageUrl={note.noteUrl} />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-amber-100">
                  <div>
                    <p className="text-xs text-amber-700/60 mb-0.5">Price</p>
                    <p className="text-lg font-bold text-amber-900">{perfume.price}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-amber-700/60 mb-0.5">Strength</p>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${perfume.strength === 'Strong'
                        ? 'bg-orange-100 text-orange-900 border-orange-300'
                        : perfume.strength === 'Medium'
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-yellow-100 text-yellow-900 border-yellow-300'
                        }`}
                    >
                      {perfume.strength}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}