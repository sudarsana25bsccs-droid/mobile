import { useState } from 'react';
import {
  BookOpen,
  BookPlus,
  Calendar,
  Clock,
  Edit3,
  MessageSquare,
  Search,
  Trash2,
} from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type { Book, BookReview, BookStatus, ReadingLogEntry } from '../types';
import { BookCover } from './BookCover';
import type { ReviewTargetBook } from './BookReviewsModal';
import { StarRating } from './StarRating';

interface ReadingLogViewProps {
  books: Book[];
  logs: ReadingLogEntry[];
  reviews: BookReview[];
  onRateBook: (bookId: string, rating: number) => void;
  onStartWishlistBook: (bookId: string) => void;
  onDeleteLog: (logId: string) => void;
  onLogForBook: (bookId: string) => void;
  onOpenAddBook: () => void;
  onEditBook: (book: Book) => void;
  onOpenReviews: (book: ReviewTargetBook) => void;
}

export function ReadingLogView({
  books,
  logs,
  reviews,
  onRateBook,
  onStartWishlistBook,
  onDeleteLog,
  onLogForBook,
  onOpenAddBook,
  onEditBook,
  onOpenReviews,
}: ReadingLogViewProps) {
  const [viewMode, setViewMode] = useState<'books' | 'journal'>('books');
  const [statusFilter, setStatusFilter] = useState<'all' | BookStatus>('all');
  const [query, setQuery] = useState('');

  const filteredBooks = books.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.genre.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const sortedLogs = [...logs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((l) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      const book = books.find((b) => b.id === l.bookId);
      return (
        l.note.toLowerCase().includes(q) ||
        (book?.title.toLowerCase().includes(q) ?? false)
      );
    });

  return (
    <div className="space-y-5 animate-pop">
      {/* Encouraging Reading Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-100 via-rose-50 to-indigo-100 border border-amber-200 px-4 py-3 flex items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-bold text-slate-700">
          ✨ <span className="text-indigo-700">Every book you log brings a new adventure!</span>{' '}
          Keep adding your reading sessions to level up and unlock shiny badges.
        </p>
        <span className="text-lg shrink-0">📖</span>
      </div>

      {/* Top Controls */}
      <div className="quest-card rounded-3xl bg-white border border-amber-100 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-amber-50 p-1 rounded-2xl border border-amber-100 w-fit">
          <button
            type="button"
            onClick={() => setViewMode('books')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              viewMode === 'books'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            📚 My Bookshelf ({books.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('journal')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              viewMode === 'journal'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            ✍️ Session Journal ({logs.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {viewMode === 'books' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'reading', label: 'Reading' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'wishlist', label: 'Wishlist' },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setStatusFilter(chip.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === chip.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author, note..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAddBook}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <BookPlus className="w-3.5 h-3.5" />
            Add Book
          </button>
        </div>
      </div>

      {viewMode === 'books' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => {
            const pct = Math.min(
              100,
              Math.round((book.pagesRead / Math.max(1, book.totalPages)) * 100)
            );
            const gStyle = GENRE_STYLES[book.genre];
            return (
              <div
                key={book.id}
                className="quest-card quest-card-hover rounded-3xl bg-white border border-amber-100 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex gap-4">
                  <BookCover
                    title={book.title}
                    emoji={book.coverEmoji}
                    gradient={book.coverGradient}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                      >
                        {book.genre}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          book.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : book.status === 'reading'
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {book.status}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-800 mt-1.5 line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {book.author}
                    </p>
                    {(book.startedAt || book.completedAt) && (
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-medium text-slate-400 mt-1">
                        {book.startedAt && (
                          <span>Started: {book.startedAt}</span>
                        )}
                        {book.completedAt && (
                          <span className="text-emerald-600 font-semibold">
                            Finished: {book.completedAt}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Star Rating for completed books */}
                    {book.status === 'completed' && (
                      <div className="mt-2">
                        <StarRating
                          rating={book.rating ?? 0}
                          onChange={(star) => onRateBook(book.id, star)}
                          size="sm"
                          showLabel
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                      <span>
                        {book.pagesRead} / {book.totalPages} pages
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${book.coverGradient}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {book.status === 'wishlist' ? (
                      <button
                        type="button"
                        onClick={() => onStartWishlistBook(book.id)}
                        className="flex-1 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Start Reading
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onLogForBook(book.id)}
                        className="flex-1 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        + Log Session
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onOpenReviews({
                          title: book.title,
                          author: book.author,
                          coverGradient: book.coverGradient,
                          coverEmoji: book.coverEmoji,
                        })
                      }
                      title="Write or read book reviews"
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {
                          reviews.filter(
                            (r) =>
                              r.bookTitle.toLowerCase() ===
                              book.title.toLowerCase()
                          ).length
                        }
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditBook(book)}
                      title="Edit book title, author, or reading dates"
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {sortedLogs.length === 0 ? (
            <div className="quest-card rounded-3xl bg-white border border-amber-100 p-10 text-center text-slate-500">
              No reading log entries match your search.
            </div>
          ) : (
            sortedLogs.map((entry) => {
              const book = books.find((b) => b.id === entry.bookId);
              return (
                <div
                  key={entry.id}
                  className="quest-card rounded-2xl bg-white border border-amber-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <BookCover
                      title={book?.title ?? 'Book'}
                      emoji={book?.coverEmoji ?? '📖'}
                      gradient={
                        book?.coverGradient ?? 'from-indigo-500 to-purple-500'
                      }
                      size="sm"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display font-bold text-slate-800">
                          {book?.title ?? 'Unknown Book'}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                          +{entry.xpEarned} XP
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {entry.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {entry.minutes} mins
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" />
                          {entry.pagesRead} pages
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-sm text-slate-600 mt-2 bg-amber-50/70 px-3 py-2 rounded-xl border border-amber-100">
                          &ldquo;{entry.note}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteLog(entry.id)}
                    title="Delete log entry"
                    className="self-end sm:self-center p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
