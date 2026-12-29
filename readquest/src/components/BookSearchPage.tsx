import { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  MessageSquare,
  Play,
  RotateCcw,
  Search,
  User,
  XCircle,
} from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type { Book, BookReview, Genre, LibraryCatalogBook } from '../types';
import { BookCover } from './BookCover';
import type { ReviewTargetBook } from './BookReviewsModal';

interface BookSearchPageProps {
  catalog: LibraryCatalogBook[];
  userBooks: Book[];
  reviews: BookReview[];
  canBorrow?: boolean;
  onAddFromCatalog: (
    item: LibraryCatalogBook,
    targetStatus: 'reading' | 'wishlist'
  ) => void;
  onOpenReviews: (book: ReviewTargetBook) => void;
}

const CATEGORIES: ('All' | Genre)[] = [
  'All',
  'Fantasy',
  'Sci-Fi',
  'Mystery',
  'Graphic Novel',
  'Science',
  'Adventure',
  'Biography',
  'Realistic Fiction',
];

type AvailabilityFilter = 'all' | 'available' | 'checked_out';

export function BookSearchPage({
  catalog,
  userBooks,
  reviews,
  canBorrow = true,
  onAddFromCatalog,
  onOpenReviews,
}: BookSearchPageProps) {
  const [titleQuery, setTitleQuery] = useState('');
  const [authorQuery, setAuthorQuery] = useState('');
  const [category, setCategory] = useState<'All' | Genre>('All');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');

  const hasFilters =
    titleQuery.trim() !== '' ||
    authorQuery.trim() !== '' ||
    category !== 'All' ||
    availability !== 'all';

  const results = catalog.filter((item) => {
    const tq = titleQuery.trim().toLowerCase();
    const aq = authorQuery.trim().toLowerCase();

    const matchesTitle = !tq || item.title.toLowerCase().includes(tq);
    const matchesAuthor = !aq || item.author.toLowerCase().includes(aq);
    const matchesCategory = category === 'All' || item.genre === category;
    const matchesAvailability =
      availability === 'all' ||
      (availability === 'available' && item.available) ||
      (availability === 'checked_out' && !item.available);

    return (
      matchesTitle &&
      matchesAuthor &&
      matchesCategory &&
      matchesAvailability
    );
  });

  function clearFilters() {
    setTitleQuery('');
    setAuthorQuery('');
    setCategory('All');
    setAvailability('all');
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Search Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 p-6 sm:p-8 text-white shadow-xl shadow-sky-500/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
              <Search className="w-7 h-7 text-amber-300" />
              Book Search
            </h1>
            <p className="text-sky-100 text-sm mt-1">
              Search the school library by book title, author, category, and
              availability.
            </p>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 text-sm font-bold w-fit">
            Showing {results.length} of {catalog.length} books
          </div>
        </div>
      </section>

      {/* Search Filters Card */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Book Title */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Book Title
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={titleQuery}
                onChange={(e) => setTitleQuery(e.target.value)}
                placeholder="e.g. Wild Robot, Wonder..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          {/* Author */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Author
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={authorQuery}
                onChange={(e) => setAuthorQuery(e.target.value)}
                placeholder="e.g. Peter Brown, R.J. Palacio..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'All' | Genre)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Availability */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Availability
            </label>
            <select
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as AvailabilityFilter)
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="all">All Books</option>
              <option value="available">Available in Library</option>
              <option value="checked_out">Checked Out</option>
            </select>
          </div>
        </div>

        {hasFilters && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Search Filters
            </button>
          </div>
        )}
      </section>

      {/* Search Results */}
      {results.length === 0 ? (
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-10 text-center space-y-2">
          <p className="text-3xl">🔍</p>
          <h3 className="font-display text-lg font-bold text-slate-800">
            No matching books found
          </h3>
          <p className="text-sm text-slate-500">
            Try clearing or adjusting your title, author, category, or
            availability filters.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((item) => {
            const gStyle = GENRE_STYLES[item.genre];
            const existing = userBooks.find(
              (b) => b.title.toLowerCase() === item.title.toLowerCase()
            );

            return (
              <div
                key={item.id}
                className="quest-card quest-card-hover rounded-3xl bg-white border border-amber-100 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex gap-4">
                  <BookCover
                    title={item.title}
                    emoji={item.coverEmoji}
                    gradient={item.coverGradient}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                      >
                        {item.genre}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          item.available
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.available ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            Available
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            Checked Out
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-slate-800 mt-1.5 line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      by {item.author}
                    </p>
                    <p className="text-[11px] font-semibold text-indigo-600 mt-1">
                      {item.gradeLevel} • {item.totalPages} pages
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {item.description}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    onOpenReviews({
                      title: item.title,
                      author: item.author,
                      coverGradient: item.coverGradient,
                      coverEmoji: item.coverEmoji,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700 w-fit cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>
                    Reviews &amp; Comments (
                    {
                      reviews.filter(
                        (r) =>
                          r.bookTitle.toLowerCase() === item.title.toLowerCase()
                      ).length
                    }
                    )
                  </span>
                </button>

                {canBorrow &&
                  (existing ? (
                    <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <Check className="w-4 h-4" />
                      <span>On Your Shelf ({existing.status})</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={!item.available}
                        onClick={() => onAddFromCatalog(item, 'reading')}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start Reading
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddFromCatalog(item, 'wishlist')}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Wishlist
                      </button>
                    </div>
                  ))}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
