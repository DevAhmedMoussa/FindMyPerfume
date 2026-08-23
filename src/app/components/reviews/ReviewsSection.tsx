import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LoginModal } from '../auth/LoginModal';
import { StarRatingInput } from './StarRatingInput';
import { StarRatingDisplay } from './StarRatingDisplay';
import { fetchReviews, submitReview, findUserReview, getAverageRating, type Review } from '../../data/reviews';

interface ReviewsSectionProps {
  perfumeId: string;
  onSummaryChange?: (summary: { average: number; count: number }) => void;
}

function timeAgo(date: Date): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} hour${diffHour === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth} month${diffMonth === 1 ? '' : 's'} ago`;
  const diffYear = Math.floor(diffMonth / 12);
  return `${diffYear} year${diffYear === 1 ? '' : 's'} ago`;
}

export function ReviewsSection({ perfumeId, onSummaryChange }: ReviewsSectionProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formPrefilled, setFormPrefilled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchReviews(perfumeId)
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message ?? 'Failed to load reviews.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [perfumeId]);

  const count = reviews.length;
  const average = getAverageRating(reviews);

  useEffect(() => {
    onSummaryChange?.({ average, count });
    // onSummaryChange intentionally excluded: parents pass an inline setter,
    // and including it would just re-run this on every parent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [average, count]);

  const existingReview = user ? findUserReview(reviews, user.uid) : undefined;

  // Pre-fill once reviews have loaded, without clobbering an in-progress edit.
  useEffect(() => {
    if (!loading && existingReview && !formPrefilled) {
      setRating(existingReview.rating);
      setComment(existingReview.comment);
      setFormPrefilled(true);
    }
  }, [loading, existingReview, formPrefilled]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || rating < 1) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const displayName = user.displayName?.trim() || user.email || 'Anonymous';
      await submitReview(perfumeId, user.uid, displayName, rating, comment.trim());
      const refreshed = await fetchReviews(perfumeId);
      setReviews(refreshed);
      setJustSubmitted(true);
      setTimeout(() => setJustSubmitted(false), 2500);
    } catch (err) {
      console.error('Failed to submit review:', err);
      setSubmitError('Could not save your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="reviews" className="mt-14">
      <div className="flex items-baseline justify-between pb-5 border-b border-ink/10">
        <h3 className="font-serif font-light text-[30px] tracking-tight m-0">Reviews</h3>
        {count > 0 && (
          <span className="text-[13px] opacity-45 whitespace-nowrap">
            {average.toFixed(1)} ★ · {count} review{count === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <div className="pt-6 pb-8 border-b border-ink/10">
        {!user ? (
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-[14px] opacity-60 m-0">Sign in to leave a review.</p>
            <button
              onClick={() => setLoginOpen(true)}
              className="cursor-pointer border-0 bg-red text-white px-5 py-2.5 text-[13.5px] transition-colors hover:bg-ink"
            >
              Sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 max-w-[520px]">
            <div>
              <label className="block text-[12.5px] opacity-50 mb-2">Your rating</label>
              <StarRatingInput value={rating} onChange={setRating} disabled={submitting} />
            </div>
            <div>
              <label className="block text-[12.5px] opacity-50 mb-1.5">Your review (optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you think?"
                rows={3}
                disabled={submitting}
                className="w-full border border-ink/20 bg-white px-3 py-2.5 text-[14.5px] outline-none focus:border-ink transition-colors resize-none disabled:opacity-50"
              />
            </div>

            {submitError && <p className="text-[13px] text-red m-0">{submitError}</p>}
            {justSubmitted && !submitError && (
              <p className="text-[13px] text-red m-0">Thanks — your review has been saved.</p>
            )}

            <button
              type="submit"
              disabled={submitting || rating < 1}
              className="justify-self-start cursor-pointer border-0 bg-ink text-cream px-6 py-2.5 text-[13.5px] transition-colors hover:bg-red disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving…' : existingReview ? 'Update review' : 'Submit review'}
            </button>
          </form>
        )}
      </div>

      <div className="pt-6">
        {loading ? (
          <div className="flex items-center gap-3 py-8 opacity-50">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-[14px]">Loading reviews…</span>
          </div>
        ) : error ? (
          <p className="text-[14px] text-red py-4">{error}</p>
        ) : reviews.length === 0 ? (
          <p className="text-[14px] opacity-50 py-4">No reviews yet — be the first!</p>
        ) : (
          <div className="grid gap-6">
            {reviews.map((r) => (
              <div key={r.id} className="grid gap-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <StarRatingDisplay rating={r.rating} size={14} />
                  <span className="font-serif text-[15px]">{r.displayName}</span>
                  <span className="text-[12px] opacity-40">
                    {r.createdAt ? timeAgo(r.createdAt.toDate()) : ''}
                  </span>
                </div>
                {r.comment && (
                  <p className="text-[14px] leading-relaxed opacity-75 m-0 max-w-[60ch]">{r.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}
