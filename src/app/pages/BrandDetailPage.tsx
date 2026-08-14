import { useParams, Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { PerfumeRecommendation } from '../components/PerfumeRecommendation';
import type { Perfume } from '../data/perfumes';
import { Loader2, ArrowLeft } from 'lucide-react';

interface BrandDetailPageProps {
    allPerfumes: Perfume[];
    loading: boolean;
    error: string | null;
}

export default function BrandDetailPage({ allPerfumes, loading, error }: BrandDetailPageProps) {
    const { brandSlug } = useParams<{ brandSlug: string }>();
    const brandName = brandSlug ? decodeURIComponent(brandSlug) : '';
    const brandPerfumes = allPerfumes.filter((p) => p.brand === brandName);

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/30 to-amber-50">
            <Header />
            <main className="container mx-auto px-4 py-12 max-w-7xl">
                <Link
                    to="/brands"
                    className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-900 mb-6 text-sm"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to all brands
                </Link>

                <h1 className="text-3xl font-bold text-amber-900 mb-8 text-center">{brandName}</h1>

                {loading ? (
                    <div className="flex justify-center py-16 text-amber-700/60 gap-3">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Loading perfumes…</span>
                    </div>
                ) : error ? (
                    <div className="text-center py-12 text-red-700 bg-red-50 rounded-lg border border-red-200 p-6">
                        {error}
                    </div>
                ) : (
                    <PerfumeRecommendation
                        perfumes={brandPerfumes}
                        title={`Perfumes by ${brandName}`}
                        emptyMessage="No perfumes found for this brand yet."
                        countLabel={(n) => `${n} ${n === 1 ? 'Perfume' : 'Perfumes'}`}
                    />
                )}
            </main>
        </div>
    );
}