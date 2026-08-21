import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { LoginModal } from '../components/auth/LoginModal';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { subscribeToUserDocument } from '../data/users';
import type { UserDocument } from '../data/users';
import { Loader2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, loading: authLoading, signOutUser } = useAuth();
  const { wishlistIds } = useWishlist();
  const [profile, setProfile] = useState<UserDocument | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    return subscribeToUserDocument(user.uid, setProfile, (err) =>
      console.error('Failed to load profile:', err)
    );
  }, [user]);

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
          <h1 className="font-serif font-light text-[32px] m-0">Sign in to view your profile.</h1>
          <p className="text-[14px] opacity-55 mt-3">
            Your account, learned preferences and wishlist all live here.
          </p>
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

  const initial = (user.displayName || user.email || '?').trim().charAt(0).toUpperCase();
  const prefs = profile?.preferences;
  const hasPrefs = !!prefs && (prefs.likedNotes.length > 0 || prefs.dislikedNotes.length > 0 || prefs.likedBrands.length > 0);

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-10 pb-24 max-w-[720px] mx-auto">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-ink text-cream font-serif text-2xl flex items-center justify-center overflow-hidden flex-shrink-0">
            {user.photoURL ? (
              <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
            ) : (
              initial
            )}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif font-light text-[30px] leading-[1.1] truncate m-0">
              {user.displayName || 'Your account'}
            </h1>
            <p className="text-[13.5px] opacity-50 truncate mt-1">{user.email}</p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-ink/10 flex items-baseline justify-between">
          <h2 className="font-serif font-light text-[22px] m-0">Wishlist</h2>
          <Link to="/wishlist" className="text-[13px] text-red hover:text-red-dark transition-colors">
            {wishlistIds.size} saved ⟶
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-ink/10">
          <h2 className="font-serif font-light text-[22px] m-0 mb-4">What we've learned from your chats</h2>
          {hasPrefs && prefs ? (
            <div className="grid gap-4">
              {prefs.likedNotes.length > 0 && <PrefRow label="Notes you like" values={prefs.likedNotes} />}
              {prefs.dislikedNotes.length > 0 && <PrefRow label="Notes you avoid" values={prefs.dislikedNotes} />}
              {prefs.likedBrands.length > 0 && <PrefRow label="Brands you like" values={prefs.likedBrands} />}
            </div>
          ) : (
            <p className="text-[14px] leading-relaxed opacity-50">
              Nothing yet — chat with the Perfume Assistant and we'll start remembering what you like.
            </p>
          )}
        </div>

        <button
          onClick={() => signOutUser().catch((err) => console.error('Sign out failed:', err))}
          className="mt-10 cursor-pointer border border-ink/20 bg-transparent px-5 py-2.5 text-[13.5px] transition-colors hover:border-red hover:text-red"
        >
          Sign out
        </button>
      </main>
    </div>
  );
}

function PrefRow({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <div className="text-[12px] opacity-40 mb-1.5">{label}</div>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <span key={v} className="text-[13px] bg-white px-3 py-1.5">
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}
