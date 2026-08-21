// src/app/data/wishlist.ts
import {
  collection,
  doc,
  deleteDoc,
  setDoc,
  serverTimestamp,
  onSnapshot,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../../firebase/config";

// One document per saved perfume at users/{uid}/wishlist/{perfumeId} — the
// perfume ID is used as the doc ID directly, so "is it saved" is just a
// membership check and there's no risk of duplicate entries.
export interface WishlistItem {
  perfumeId: string;
  addedAt: Timestamp;
}

// Live-subscribes to a user's wishlist and reports the current set of saved
// perfume IDs on every change (including the optimistic local write before
// the server round-trip completes).
export function subscribeToWishlist(
  uid: string,
  onChange: (perfumeIds: Set<string>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const ref = collection(db, "users", uid, "wishlist");
  return onSnapshot(
    ref,
    (snapshot) => onChange(new Set(snapshot.docs.map((d) => d.id))),
    (err) => onError(err)
  );
}

export async function addToWishlist(uid: string, perfumeId: string): Promise<void> {
  await setDoc(doc(db, "users", uid, "wishlist", perfumeId), {
    perfumeId,
    addedAt: serverTimestamp(),
  });
}

export async function removeFromWishlist(uid: string, perfumeId: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "wishlist", perfumeId));
}
