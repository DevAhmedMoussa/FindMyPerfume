import { Header } from '../components/Header';
import { NoteSelector } from '../components/NoteSelector';
import { PerfumeRecommendation } from '../components/PerfumeRecommendation';
import { getRecommendedPerfumes, getAllUniqueNoteNames } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Card } from '../components/ui/card';
import { Loader2 } from 'lucide-react';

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
    const recommendedPerfumes = getRecommendedPerfumes(allPerfumes, selectedNotes);
    const availableNotes = getAllUniqueNoteNames(allPerfumes);

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/30 to-amber-50">
            <Header />

            <main className="container mx-auto px-4 py-12">
                <div className="text-center mb-12">
                    <div className="inline-block mb-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-0.5 bg-gradient-to-r from-transparent to-amber-400"></div>
                            <div className="w-2 h-2 rotate-45 bg-amber-400"></div>
                            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-800 via-orange-700 to-amber-800 bg-clip-text text-transparent">
                                Discover Your Signature Scent
                            </h2>
                            <div className="w-2 h-2 rotate-45 bg-amber-400"></div>
                            <div className="w-8 h-0.5 bg-gradient-to-l from-transparent to-amber-400"></div>
                        </div>
                    </div>
                    <p className="text-lg text-amber-800/70 max-w-2xl mx-auto">
                        Select your favorite perfume notes and let us recommend the perfect Egyptian fragrance crafted by local artisans
                    </p>
                </div>

                <div className="max-w-4xl mx-auto mb-12">
                    <Card className="border-amber-200 shadow-xl">
                        <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 rounded-t-lg"></div>
                        <div className="p-8">
                            <NoteSelector
                                selectedNotes={selectedNotes}
                                onNotesChange={setSelectedNotes}
                                availableNotes={availableNotes}
                            />
                        </div>
                    </Card>
                </div>

                {selectedNotes.length > 0 && (
                    <div className="max-w-7xl mx-auto">
                        {loading ? (
                            <div className="flex justify-center items-center py-16 text-amber-700/60 gap-3">
                                <Loader2 className="w-6 h-6 animate-spin" />
                                <span>Loading perfumes from Firestore…</span>
                            </div>
                        ) : error ? (
                            <div className="text-center py-12 text-red-700 bg-red-50 rounded-lg border border-red-200 p-6">
                                <p className="font-medium mb-1">Could not load perfumes</p>
                                <p className="text-sm opacity-70 mb-2">{error}</p>
                            </div>
                        ) : (
                            <PerfumeRecommendation perfumes={recommendedPerfumes} />
                        )}
                    </div>
                )}

                {selectedNotes.length === 0 && (
                    <div className="flex justify-center items-center gap-2 mt-16 opacity-30">
                        {[...Array(7)].map((_, i) => (
                            <div
                                key={i}
                                className={`${i % 2 === 0 ? 'w-3 h-3' : 'w-2 h-2'} rotate-45 bg-amber-400/60 border border-amber-600/40`}
                            ></div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}