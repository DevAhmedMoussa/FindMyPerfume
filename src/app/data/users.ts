// src/app/data/users.ts
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  onSnapshot,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "../../firebase/config";

export interface UserPreferences {
  likedNotes: string[];
  dislikedNotes: string[];
  likedBrands: string[];
}

export interface UserDocument {
  displayName: string;
  email: string;
  photoURL: string | null;
  createdAt: Timestamp;
  preferences: UserPreferences;
}

export const EMPTY_PREFERENCES: UserPreferences = {
  likedNotes: [],
  dislikedNotes: [],
  likedBrands: [],
};

// Creates users/{uid} on first sign-up/sign-in (email or OAuth). No-ops if
// the document already exists, so it's safe to call on every sign-in.
export async function ensureUserDocument(user: User): Promise<void> {
  const ref = doc(db, "users", user.uid);
  const snapshot = await getDoc(ref);
  if (snapshot.exists()) return;

  await setDoc(ref, {
    displayName: user.displayName ?? "",
    email: user.email ?? "",
    photoURL: user.photoURL,
    createdAt: serverTimestamp(),
    preferences: EMPTY_PREFERENCES,
  });
}

// Live-subscribes to users/{uid} — used by the Profile page so preference
// updates written by the chat function show up without a manual refresh.
export function subscribeToUserDocument(
  uid: string,
  onChange: (data: UserDocument | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, "users", uid);
  return onSnapshot(
    ref,
    (snapshot) => onChange(snapshot.exists() ? (snapshot.data() as UserDocument) : null),
    (err) => onError(err)
  );
}
