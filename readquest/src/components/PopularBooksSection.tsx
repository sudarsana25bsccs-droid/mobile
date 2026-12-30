import { Flame, Star, TrendingUp } from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type { Book, BookReview, LibraryCatalogBook } from '../types';
import { computePopularBooks } from '../utils/popularBooks';
import { BookCover } from './BookCover';

interface PopularBooksSectionProps {
  catalog: LibraryCatalogBook[];
  userBooks: Book[];
  reviews: BookReview[];
  limit?: number;
  onBorrowBook?: (item: LibraryCatalogBook) => void;
}

export function PopularBooksSection({
  catalog,
  userBooks,
  reviews,
  limit = 4,
  onBorrowBook,
}: PopularBooksSectionProps) {
  const popular = computePopularBooks(catalog, userBooks, reviews).slice(
    0,
    limit
  );

  if (popular.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-rose-500" />
            <span>🔥 Popular Library Books</span>
          </h2>
          <p className="text-xs text-slate-500">
            Ranked by student star ratings and borrowing activity
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {popular.map((entry, idx) => {
          const item = entry.catalogBook;
          const gStyle = GENRE_STYLES[item.genre];
          const alreadyOnShelf = userBooks.some(
            (b) => b.title.toLowerCase() === item.title.toLowerCase()
          );

          return (
            <div
              key={item.id}
              className="quest-card quest-card-hover rounded-3xl bg-white border border-amber-100 p-4 flex flex-col justify-between gap-3 relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                    idx === 0
                      ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-white'
                      : 'bg-indigo-50 text-indigo-700'
                  }`}
                >
                  <Flame className="w-3 h-3" />#{idx + 1} Popular
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                >
                  {item.genre}
                </span>
              </div>

              <div className="flex gap-3 items-center">
                <BookCover
                  title={item.title}
                  emoji={item.coverEmoji}
                  gradient={item.coverGradient}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-sm text-slate-800 line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {item.author}
                  </p>
                </div>
              </div>

              {/* Rating & Borrowing Stats */}
              <div className="flex items-center justify-between text-xs font-bold pt-2 border-t border-slate-100">
                <span className="inline-flex items-center gap-1 text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {entry.avgRating}
                  <span className="text-[10px] font-semibold text-slate-400">
                    ({entry.ratingCount})
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-indigo-600">
                  {entry.borrowCount}{' '}
                  {entry.borrowCount === 1 ? 'borrow' : 'borrows'}
                </span>
              </div>

              {onBorrowBook && (
                <button
                  type="button"
                  disabled={alreadyOnShelf || !item.available}
                  onClick={() => onBorrowBook(item)}
                  className="w-full py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 disabled:bg-slate-100 text-indigo-700 disabled:text-slate-400 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {alreadyOnShelf
                    ? 'On Your Shelf ✓'
                    : item.available
                      ? 'Borrow Book'
                      : 'Checked Out'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
