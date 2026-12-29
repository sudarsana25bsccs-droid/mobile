import { useState } from 'react';
import { BookPlus, Building2, CheckCircle2, XCircle } from 'lucide-react';
import { COVER_GRADIENTS, GENRE_STYLES } from '../data/mockData';
import type { AuthAccount, Genre, LibraryCatalogBook } from '../types';
import { BookCover } from './BookCover';

interface LibraryDashboardProps {
  account: AuthAccount;
  catalog: LibraryCatalogBook[];
  onToggleAvailability: (catalogId: string) => void;
  onAddCatalogBook: (book: Omit<LibraryCatalogBook, 'id'>) => void;
}

const GENRES: Genre[] = [
  'Fantasy',
  'Sci-Fi',
  'Mystery',
  'Graphic Novel',
  'Science',
  'Adventure',
  'Biography',
  'Realistic Fiction',
];

export function LibraryDashboard({
  account,
  catalog,
  onToggleAvailability,
  onAddCatalogBook,
}: LibraryDashboardProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState<Genre>('Fantasy');
  const [totalPages, setTotalPages] = useState(220);
  const [gradeLevel, setGradeLevel] = useState('Grades 4–7');
  const [description, setDescription] = useState('');

  const availableCount = catalog.filter((b) => b.available).length;
  const checkedOutCount = catalog.length - availableCount;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCatalogBook({
      title: title.trim(),
      author: author.trim() || 'School Library Author',
      genre,
      totalPages: Math.max(20, totalPages),
      gradeLevel: gradeLevel.trim() || 'Grades 4–7',
      description:
        description.trim() ||
        'Added to the school library collection for ReadQuest readers.',
      coverGradient:
        COVER_GRADIENTS[catalog.length % COVER_GRADIENTS.length].value,
      coverEmoji: '📚',
      available: true,
    });
    setTitle('');
    setAuthor('');
    setDescription('');
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Library Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 sm:p-8 text-white shadow-xl shadow-orange-500/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              Library Portal • {account.libraryCode ?? 'LIB-01'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              {account.school} 🏛️
            </h1>
            <p className="text-amber-50 text-sm mt-1">
              Signed in as <span className="font-bold">{account.name}</span> —
              Manage catalog titles and book availability.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-4 text-center">
              <div className="font-display text-2xl font-bold">
                {availableCount}
              </div>
              <div className="text-xs font-semibold text-amber-50">
                In Library
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-4 text-center">
              <div className="font-display text-2xl font-bold">
                {checkedOutCount}
              </div>
              <div className="text-xs font-semibold text-amber-50">
                Checked Out
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Add Book to Catalog */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <BookPlus className="w-5 h-5 text-orange-500" />
          Add New Book to School Catalog
        </h2>
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book title *"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value as Genre)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={20}
              value={totalPages}
              onChange={(e) => setTotalPages(Number(e.target.value))}
              placeholder="Pages"
              className="w-24 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <input
              type="text"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              placeholder="Grades"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-sm font-bold shadow-sm hover:opacity-95 cursor-pointer"
          >
            + Add to Catalog
          </button>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short book summary (optional)"
            className="sm:col-span-2 lg:col-span-5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </form>
      </section>

      {/* Catalog Availability Manager */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {catalog.map((item) => {
          const gStyle = GENRE_STYLES[item.genre];
          return (
            <div
              key={item.id}
              className="quest-card rounded-3xl bg-white border border-amber-100 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex gap-3.5">
                <BookCover
                  title={item.title}
                  emoji={item.coverEmoji}
                  gradient={item.coverGradient}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                  >
                    {item.genre}
                  </span>
                  <h3 className="font-display font-bold text-slate-800 mt-1 truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500">{item.author}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleAvailability(item.id)}
                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  item.available
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {item.available ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    In Library (Click to Check Out)
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    Checked Out (Click to Return)
                  </>
                )}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
