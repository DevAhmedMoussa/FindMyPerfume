import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { addToWishlist, removeFromWishlist, subscribeToWishlist } from "../data/wishlist";
import { useAuth } from "./AuthContext";

export interface WishlistContextValue {
  wishlistIds: Set<string>;
  loading: boolean;
  isSaved: (perfumeId: string) => boolean;
  toggleWishlist: (perfumeId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setWishlistIds(new Set());
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToWishlist(
      user.uid,
      (ids) => {
        setWishlistIds(ids);
        setLoading(false);
      },
      (err) => {
        console.error("Failed to load wishlist:", err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user]);

  const isSaved = (perfumeId: string) => wishlistIds.has(perfumeId);

  const toggleWishlist = async (perfumeId: string) => {
    if (!user) {
      throw new Error("Must be signed in to use the wishlist.");
    }
    if (wishlistIds.has(perfumeId)) {
      await removeFromWishlist(user.uid, perfumeId);
    } else {
      await addToWishlist(user.uid, perfumeId);
    }
  };

  const value: WishlistContextValue = { wishlistIds, loading, isSaved, toggleWishlist };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
