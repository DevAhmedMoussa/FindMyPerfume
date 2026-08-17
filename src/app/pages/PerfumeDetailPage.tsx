import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchPerfumeById } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Badge } from '../components/ui/badge';
import { Loader2, ArrowLeft, Droplet } from 'lucide-react';
import { NoteChip } from '../components/NoteChip';
import { optimizeImage } from '../utils/cloudinary';


export default function PerfumeDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [perfume, setPerfume] = useState<Perfume | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        fetchPerfumeById(id)
            .then((data) => setPerfume(data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50/30 to-amber-50">
                <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
            </div>
        );
    }

    if (error || !perfume) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-amber-50 via-orange-50/30 to-amber-50">
                <p className="text-amber-800">Perfume not found.</p>
                <Link to="/" className="text-amber-700 underline">← Back to home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/30 to-amber-50">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-900 mb-6 text-sm"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>

                <div className="bg-white rounded-xl border border-amber-200 shadow-lg overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400"></div>

                    {perfume.imageUrl ? (
                        <div className="w-full h-80 bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center overflow-hidden">
                            <img
                                src={optimizeImage(perfume.imageUrl, 800)}
                                alt={perfume.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain p-8"
                            />
                        </div>
                    ) : (
                        <div className="w-full h-80 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                            <Droplet className="w-16 h-16 text-amber-400/50" />
                        </div>
                    )}

                    <div className="p-8">
                        <h1 className="text-3xl font-bold text-amber-900 mb-1">{perfume.name}</h1>
                        <p className="text-amber-700/80 mb-4">{perfume.brand}</p>
                        <p className="text-gray-600 mb-6">{perfume.description}</p>

                        <div className="flex items-center gap-6 mb-8 pb-6 border-b border-amber-100">
                            <div>
                                <p className="text-xs text-amber-700/60 mb-0.5">Price</p>
                                <p className="text-2xl font-bold text-amber-900">{perfume.price}</p>
                            </div>
                            <div>
                                <p className="text-xs text-amber-700/60 mb-0.5">Strength</p>
                                <Badge variant="secondary" className="bg-amber-100 text-amber-900 border-amber-300">
                                    {perfume.strength}
                                </Badge>
                            </div>
                        </div>

                        {/* Full note breakdown by tier — this is the detail page, so we show it all */}
                        {perfume.notes.topNotes.length > 0 && (
                            <div className="mb-6">
                                <p className="text-sm font-semibold text-amber-900 mb-3">Top Notes</p>
                                <div className="flex flex-wrap gap-3">
                                    {perfume.notes.topNotes.map((n) => (
                                        <NoteChip key={n.noteName} name={n.noteName} imageUrl={n.noteUrl} size="md" />
                                    ))}
                                </div>
                            </div>
                        )}

                        {perfume.notes.middleNotes.length > 0 && (
                            <div className="mb-6">
                                <p className="text-sm font-semibold text-amber-900 mb-3">Middle Notes</p>
                                <div className="flex flex-wrap gap-3">
                                    {perfume.notes.middleNotes.map((n) => (
                                        <NoteChip key={n.noteName} name={n.noteName} imageUrl={n.noteUrl} size="md" />
                                    ))}
                                </div>
                            </div>
                        )}

                        {perfume.notes.baseNotes.length > 0 && (
                            <div>
                                <p className="text-sm font-semibold text-amber-900 mb-3">Base Notes</p>
                                <div className="flex flex-wrap gap-3">
                                    {perfume.notes.baseNotes.map((n) => (
                                        <NoteChip key={n.noteName} name={n.noteName} imageUrl={n.noteUrl} size="md" />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}