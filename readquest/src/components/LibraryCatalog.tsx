import { useState } from 'react';
import { BookmarkPlus, Check, Play, Search } from 'lucide-react';
import { GENRE_STYLES, LIBRARY_CATALOG } from '../data/mockData';
import type { Book, Genre, LibraryCatalogBook } from '../types';
import { BookCover } from './BookCover';

interface LibraryCatalogProps {
  userBooks: Book[];
  catalog?: LibraryCatalogBook[];
  onAddFromCatalog: (
    item: LibraryCatalogBook,
    targetStatus: 'reading' | 'wishlist'
  ) => void;
}

const ALL_GENRES: ('All' | Genre)[] = [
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

export function LibraryCatalog({
  userBooks,
  catalog = LIBRARY_CATALOG,
  onAddFromCatalog,
}: LibraryCatalogProps) {
  const [selectedGenre, setSelectedGenre] = useState<'All' | Genre>('All');
  const [query, setQuery] = useState('');

  const filtered = catalog.filter((item) => {
    const matchesGenre =
      selectedGenre === 'All' || item.genre === selectedGenre;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesGenre && matchesQuery;
  });

  return (
    <div className="space-y-5 animate-pop">
      <div className="quest-card rounded-3xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">
            🏫 School Library Catalog
          </h2>
          <p className="text-sky-100 text-sm mt-0.5">
            Discover teacher-picked books and add them straight to your reading
            shelf!
          </p>
        </div>
        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search library books..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
          />
        </div>
      </div>

      {/* Genre Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {ALL_GENRES.map((genre) => {
          const active = selectedGenre === genre;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-amber-100 hover:bg-amber-50'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const existing = userBooks.find(
            (b) => b.title.toLowerCase() === item.title.toLowerCase()
          );
          const gStyle = GENRE_STYLES[item.genre];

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
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                    >
                      {item.genre}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.available
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.available ? '● In Library' : 'Checked Out'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-800 mt-1.5 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500">{item.author}</p>
                  <p className="text-[11px] font-semibold text-indigo-600 mt-1">
                    {item.gradeLevel} • {item.totalPages} pages
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {item.description}
              </p>

              {existing ? (
                <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  <Check className="w-4 h-4" />
                  <span>On Your Shelf ({existing.status})</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onAddFromCatalog(item, 'reading')}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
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
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
