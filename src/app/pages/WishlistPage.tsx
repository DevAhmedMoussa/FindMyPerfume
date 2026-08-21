import { useState } from 'react';
import { Header } from '../components/Header';
import { LoginModal } from '../components/auth/LoginModal';
import { PerfumeRecommendation } from '../components/PerfumeRecommendation';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import type { Perfume } from '../data/perfumes';
import { Loader2 } from 'lucide-react';

interface WishlistPageProps {
  allPerfumes: Perfume[];
  loading: boolean;
  error: string | null;
}

export default function WishlistPage({ allPerfumes, loading, error }: WishlistPageProps) {
  const { user, loading: authLoading } = useAuth();
  const { wishlistIds, loading: wishlistLoading } = useWishlist();
  const [loginOpen, setLoginOpen] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream text-ink font-sans">
        <Header />
        <div className="flex justify-center py-24">
          <Loader2 className="w-6 h-6 animate-spin text-red" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-cream text-ink font-sans">
        <Header />
        <main className="px-5 sm:px-[52px] pt-16 pb-24 max-w-[520px] mx-auto text-center">
          <h1 className="font-serif font-light text-[32px] m-0">Sign in to see your wishlist.</h1>
          <p className="text-[14px] opacity-55 mt-3">Tap Save on any perfume to keep it here.</p>
          <button
            onClick={() => setLoginOpen(true)}
            className="mt-7 cursor-pointer border-0 bg-red text-white px-6 py-3 text-[14px] transition-colors hover:bg-ink"
          >
            Sign in
          </button>
        </main>
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    );
  }

  const savedPerfumes = allPerfumes.filter((p) => wishlistIds.has(p.id));
  const busy = loading || wishlistLoading;

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-10 pb-24">
        <h1 className="font-serif font-light text-[36px] sm:text-[52px] tracking-tight m-0 mb-2">
          Your wishlist
        </h1>
        <p className="text-[15px] opacity-55 mb-10">Perfumes you've saved, synced across your devices.</p>

        {busy ? (
          <div className="flex justify-center py-16 opacity-50 gap-3">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading…</span>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red">{error}</div>
        ) : (
          <PerfumeRecommendation
            perfumes={savedPerfumes}
            title="Saved perfumes"
            emptyMessage="Nothing saved yet — browse perfumes and tap Save to keep them here."
            countLabel={(n) => `${n} ${n === 1 ? 'perfume' : 'perfumes'}`}
          />
        )}
      </main>
    </div>
  );
}
