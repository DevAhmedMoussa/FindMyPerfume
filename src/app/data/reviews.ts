// src/app/data/reviews.ts
import { collection, doc, getDocs, setDoc, serverTimestamp, type Timestamp } from "firebase/firestore";
import { db } from "../../firebase/config";

export interface Review {
  id: string;
  uid: string;
  displayName: string;
  rating: number;
  comment: string;
  createdAt: Timestamp | null;
}

// Reviews live at perfumes/{perfumeId}/reviews/{reviewId}. The review doc ID
// is the reviewing user's uid — this makes "one review per user per perfume"
// a structural guarantee (resubmitting is just overwriting your own doc)
// instead of a query-then-branch that could race. Security rules still
// verify ownership via the `uid` field, as specified, so this is just an
// implementation detail and doesn't change what the rules check.
export async function fetchReviews(perfumeId: string): Promise<Review[]> {
  const snapshot = await getDocs(collection(db, "perfumes", perfumeId, "reviews"));
  const reviews = snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      uid: data.uid,
      displayName: data.displayName,
      rating: data.rating,
      comment: data.comment ?? "",
      createdAt: data.createdAt ?? null,
    } as Review;
  });
  reviews.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  return reviews;
}

export async function submitReview(
  perfumeId: string,
  uid: string,
  displayName: string,
  rating: number,
  comment: string
): Promise<void> {
  const ref = doc(db, "perfumes", perfumeId, "reviews", uid);
  await setDoc(ref, {
    uid,
    displayName,
    rating: Math.round(rating),
    comment,
    createdAt: serverTimestamp(),
  });
}

export function findUserReview(reviews: Review[], uid: string): Review | undefined {
  return reviews.find((r) => r.uid === uid);
}

export function getAverageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
}
