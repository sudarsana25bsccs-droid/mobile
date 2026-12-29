import { useState } from 'react';
import { MessageSquare, Send, Trash2, X } from 'lucide-react';
import type { BookReview } from '../types';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';

export interface ReviewTargetBook {
  title: string;
  author: string;
  coverGradient: string;
  coverEmoji: string;
}

interface BookReviewsModalProps {
  book: ReviewTargetBook;
  reviews: BookReview[];
  currentUserName: string;
  onClose: () => void;
  onAddReview: (payload: {
    bookTitle: string;
    rating: number;
    comment: string;
  }) => void;
  onDeleteReview: (reviewId: string) => void;
}

export function BookReviewsModal({
  book,
  reviews,
  currentUserName,
  onClose,
  onAddReview,
  onDeleteReview,
}: BookReviewsModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const bookReviews = reviews.filter(
    (r) => r.bookTitle.toLowerCase() === book.title.toLowerCase()
  );

  const avgRating =
    bookReviews.length > 0
      ? (
          bookReviews.reduce((s, r) => s + r.rating, 0) / bookReviews.length
        ).toFixed(1)
      : null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddReview({
      bookTitle: book.title,
      rating,
      comment: comment.trim(),
    });
    setComment('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="animate-pop w-full max-w-lg rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-300" />
            <h2 className="font-display text-lg font-bold">
              Book Reviews &amp; Comments
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Book Summary */}
          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
            <BookCover
              title={book.title}
              emoji={book.coverEmoji}
              gradient={book.coverGradient}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-display font-bold text-slate-800 truncate">
                {book.title}
              </h3>
              <p className="text-xs text-slate-500">by {book.author}</p>
              <div className="flex items-center gap-2 mt-1">
                {avgRating ? (
                  <>
                    <StarRating rating={Math.round(Number(avgRating))} size="sm" />
                    <span className="text-xs font-bold text-amber-700">
                      {avgRating} ({bookReviews.length}{' '}
                      {bookReviews.length === 1 ? 'review' : 'reviews'})
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-medium text-slate-400">
                    No reviews yet — be the first!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Write a Review Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-indigo-900">
                Write a Review or Comment (+25 XP)
              </span>
              <StarRating
                rating={rating}
                onChange={setRating}
                size="md"
                showLabel
              />
            </div>

            <textarea
              rows={2}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you liked, your favorite character, or whether you recommend this book..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-xs font-bold shadow-sm hover:opacity-95 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Post Review
              </button>
            </div>
          </form>

          {/* Existing Reviews List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Student Reviews ({bookReviews.length})
            </h4>

            {bookReviews.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">
                No comments yet. Share your thoughts above!
              </p>
            ) : (
              bookReviews.map((rev) => {
                const isOwn =
                  rev.authorName.toLowerCase() ===
                  currentUserName.toLowerCase();
                return (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{rev.authorAvatar}</span>
                        <div>
                          <div className="text-xs font-bold text-slate-800">
                            {rev.authorName}
                          </div>
                          <div className="text-[10px] font-medium text-slate-400">
                            {rev.date}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating rating={rev.rating} size="sm" />
                        {isOwn && (
                          <button
                            type="button"
                            onClick={() => onDeleteReview(rev.id)}
                            title="Delete your review"
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
