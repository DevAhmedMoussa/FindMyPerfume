import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { getUniqueBrands } from '../data/perfumes';
import type { Perfume } from '../data/perfumes';
import { Loader2, Store } from 'lucide-react';
import { optimizeImage } from '../utils/cloudinary';

interface BrandsPageProps {
    allPerfumes: Perfume[];
    loading: boolean;
    error: string | null;
}

export default function BrandsPage({ allPerfumes, loading, error }: BrandsPageProps) {
    const brands = getUniqueBrands(allPerfumes);

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/30 to-amber-50">
            <Header />
            <main className="container mx-auto px-4 py-12 max-w-6xl">
                <h1 className="text-3xl font-bold text-amber-900 mb-8 text-center">Our Brands</h1>

                {loading ? (
                    <div className="flex justify-center py-16 text-amber-700/60 gap-3">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Loading brands…</span>
                    </div>
                ) : error ? (
                    <div className="text-center py-12 text-red-700 bg-red-50 rounded-lg border border-red-200 p-6">
                        {error}
                    </div>
                ) : brands.length === 0 ? (
                    <p className="text-center text-amber-700/60">No brands found yet.</p>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                        {brands.map((b) => (
                            <Link
                                key={b.brand}
                                to={`/brands/${encodeURIComponent(b.brand)}`}
                                className="flex flex-col items-center gap-3 p-6 bg-white rounded-xl border border-amber-200 hover:shadow-lg hover:-translate-y-1 transition-all"
                            >
                                <div className="w-20 h-20 rounded-full overflow-hidden border border-amber-300 bg-white flex items-center justify-center p-2">
                                    {b.brandUrl ? (
                                        <img
                                            src={optimizeImage(b.brandUrl, 160)}
                                            alt={b.brand}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-contain"
                                        />
                                    ) : (
                                        <Store className="w-8 h-8 text-amber-400/50" />
                                    )}
                                </div>
                                <span className="text-sm font-semibold text-amber-900 text-center">{b.brand}</span>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}