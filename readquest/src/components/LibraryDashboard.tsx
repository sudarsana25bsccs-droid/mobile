import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  BookPlus,
  Building2,
  CheckCircle2,
  Edit3,
  Library,
  MessageSquare,
  Package,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { CLASSMATES, COVER_GRADIENTS, GENRE_STYLES } from '../data/mockData';
import type {
  AuthAccount,
  Book,
  BookReview,
  Genre,
  LibraryCatalogBook,
  ReadingLogEntry,
  StudentProfile,
} from '../types';
import { BookCover } from './BookCover';
import { CatalogBookModal } from './CatalogBookModal';
import { InventoryManagementView } from './InventoryManagementView';
import { PopularBooksSection } from './PopularBooksSection';
import { ReadingReportsView } from './ReadingReportsView';
import { StarRating } from './StarRating';

interface LibraryDashboardProps {
  account: AuthAccount;
  catalog: LibraryCatalogBook[];
  books: Book[];
  logs: ReadingLogEntry[];
  reviews: BookReview[];
  studentProfile: StudentProfile;
  onToggleAvailability: (catalogId: string) => void;
  onAddCatalogBook: (book: Omit<LibraryCatalogBook, 'id'>) => void;
  onUpdateCatalogBook: (book: LibraryCatalogBook) => void;
  onDeleteCatalogBook: (catalogId: string) => void;
  onDeleteReview: (reviewId: string) => void;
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

type LibrarianTab = 'catalog' | 'inventory' | 'circulation' | 'activity' | 'reports';

export function LibraryDashboard({
  account,
  catalog,
  books,
  logs,
  reviews,
  studentProfile,
  onToggleAvailability,
  onAddCatalogBook,
  onUpdateCatalogBook,
  onDeleteCatalogBook,
  onDeleteReview,
}: LibraryDashboardProps) {
  const [tab, setTab] = useState<LibrarianTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<'All' | Genre>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCatalogBook, setEditingCatalogBook] = useState<
    LibraryCatalogBook | undefined
  >(undefined);
  const [borrowerMap, setBorrowerMap] = useState<Record<string, string>>({
    'cat-4': 'Zoe Brooks',
    'cat-9': 'Leo Carter',
  });
  const [returnedRecords, setReturnedRecords] = useState<
    {
      id: string;
      bookId: string;
      title: string;
      coverEmoji: string;
      borrower: string;
      returnedAt: string;
    }[]
  >([
    {
      id: 'ret-1',
      bookId: 'cat-1',
      title: 'The Wild Robot',
      coverEmoji: '🤖',
      borrower: 'Noah Kim',
      returnedAt: new Date(Date.now() - 86400000 * 2)
        .toISOString()
        .slice(0, 10),
    },
    {
      id: 'ret-2',
      bookId: 'cat-3',
      title: 'The Westing Game',
      coverEmoji: '🔍',
      borrower: 'Sofia Patel',
      returnedAt: new Date(Date.now() - 86400000 * 4)
        .toISOString()
        .slice(0, 10),
    },
  ]);
  const [selectedBorrower, setSelectedBorrower] = useState<string>(
    studentProfile.name
  );

  // Add book form state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState<Genre>('Fantasy');
  const [totalPages, setTotalPages] = useState(220);
  const [gradeLevel, setGradeLevel] = useState('Grades 4–7');
  const [isbn, setIsbn] = useState('');
  const [description, setDescription] = useState('');

  const availableCount = catalog.filter((b) => b.available).length;
  const checkedOutCount = catalog.length - availableCount;
  const studentNames = [
    studentProfile.name,
    ...CLASSMATES.map((c) => c.name),
  ];

  const filteredCatalog = catalog.filter((item) => {
    const matchesGenre = genreFilter === 'All' || item.genre === genreFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      (item.isbn?.toLowerCase().includes(q) ?? false) ||
      (item.qrCode?.toLowerCase().includes(q) ?? false);
    return matchesGenre && matchesQuery;
  });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const nextQr = `RQ-LIB-${String(catalog.length + 1).padStart(3, '0')}`;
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
      isbn: isbn.trim() || undefined,
      qrCode: nextQr,
    });
    setTitle('');
    setAuthor('');
    setIsbn('');
    setDescription('');
  }

  function handleIssueOrReturn(item: LibraryCatalogBook) {
    if (item.available) {
      setBorrowerMap((prev) => ({ ...prev, [item.id]: selectedBorrower }));
    } else {
      const borrowerName = borrowerMap[item.id] ?? 'Student Reader';
      setReturnedRecords((prev) => [
        {
          id: `ret-${Date.now()}`,
          bookId: item.id,
          title: item.title,
          coverEmoji: item.coverEmoji,
          borrower: borrowerName,
          returnedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      setBorrowerMap((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
    }
    onToggleAvailability(item.id);
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Librarian Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 sm:p-8 text-white shadow-xl shadow-orange-500/15">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              Librarian Command Center • {account.libraryCode ?? 'LIB-01'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              {account.school} 🏛️
            </h1>
            <p className="text-amber-50 text-sm mt-1">
              Signed in as <span className="font-bold">{account.name}</span> —
              Manage catalog inventory, book checkouts, and student reading
              activity.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {catalog.length}
              </div>
              <div className="text-[11px] font-semibold text-amber-50">
                Catalog Titles
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {availableCount}
              </div>
              <div className="text-[11px] font-semibold text-amber-50">
                Available
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {checkedOutCount}
              </div>
              <div className="text-[11px] font-semibold text-amber-50">
                Checked Out
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {logs.length}
              </div>
              <div className="text-[11px] font-semibold text-amber-50">
                Reading Logs
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Librarian Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-amber-100 w-fit shadow-xs">
        {(
          [
            { id: 'catalog', label: 'Catalog', icon: Library },
            { id: 'inventory', label: 'Inventory System', icon: Package },
            {
              id: 'circulation',
              label: `Checkouts (${checkedOutCount})`,
              icon: RefreshCw,
            },
            {
              id: 'activity',
              label: `Activity & Reviews (${reviews.length})`,
              icon: Users,
            },
            {
              id: 'reports',
              label: 'Reading Reports',
              icon: BarChart3,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-amber-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'catalog' && (
        <div className="space-y-6">
          {/* Add Book to Catalog */}
          <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <BookPlus className="w-5 h-5 text-orange-500" />
              Add New Book to School Catalog
            </h2>
            <form
              onSubmit={handleAdd}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
            >
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Book title *"
                className="lg:col-span-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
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
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="ISBN (optional)"
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-sm font-bold shadow-sm hover:opacity-95 cursor-pointer"
              >
                + Add Book
              </button>

              <div className="flex gap-2 lg:col-span-2">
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
                  placeholder="Grades (e.g. Grades 4–7)"
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short book summary (optional)"
                className="sm:col-span-2 lg:col-span-4 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </form>
          </section>

          {/* Search & Filter Catalog */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, ISBN, or QR code..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value as 'All' | Genre)}
                className="px-3.5 py-2.5 rounded-2xl bg-white border border-amber-100 text-sm font-bold text-slate-700"
              >
                <option value="All">All Genres ({catalog.length})</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setEditingCatalogBook(undefined);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
              >
                <BookPlus className="w-4 h-4" />
                Full Book Form
              </button>
            </div>
          </div>

          {/* Catalog Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCatalog.map((item) => {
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
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                        >
                          {item.genre}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatalogBook(item);
                              setModalOpen(true);
                            }}
                            title="Edit book information"
                            className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCatalogBook(item.id)}
                            title="Delete book from catalog"
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-slate-800 mt-1 truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500">{item.author}</p>
                      {(item.qrCode || item.isbn) && (
                        <p className="text-[10px] font-semibold text-slate-400 mt-1 flex items-center gap-1">
                          <QrCode className="w-3 h-3" />
                          {item.qrCode ?? item.isbn}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleIssueOrReturn(item)}
                    className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      item.available
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {item.available ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        In Library (Mark Checked Out)
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        Checked Out (Mark Returned)
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {tab === 'inventory' && (
        <InventoryManagementView
          catalog={catalog}
          onUpdateBook={onUpdateCatalogBook}
          onEditBook={(book) => {
            setEditingCatalogBook(book);
            setModalOpen(true);
          }}
          onDeleteBook={onDeleteCatalogBook}
          onAddNewBook={() => {
            setEditingCatalogBook(undefined);
            setModalOpen(true);
          }}
        />
      )}

      {tab === 'circulation' && (
        <div className="space-y-5">
          {/* Quick Checkout Bar */}
          <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-800">
                Quick Book Circulation Desk
              </h2>
              <p className="text-xs text-slate-500">
                Select a student borrower, then check out available books or
                process returns below.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">
                Borrower:
              </span>
              <select
                value={selectedBorrower}
                onChange={(e) => setSelectedBorrower(e.target.value)}
                className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900"
              >
                {studentNames.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* 1. Borrowed Books */}
            <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-800 flex items-center justify-between">
                <span>📤 Borrowed Books</span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {checkedOutCount}
                </span>
              </h3>
              {catalog.filter((c) => !c.available).length === 0 ? (
                <p className="text-sm text-slate-400 py-4 text-center">
                  No books are currently borrowed!
                </p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {catalog
                    .filter((c) => !c.available)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl">{item.coverEmoji}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-slate-800 truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] font-semibold text-amber-800">
                              Borrower:{' '}
                              {borrowerMap[item.id] ?? 'Student Reader'}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleIssueOrReturn(item)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Return
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* 2. Returned Books */}
            <div className="quest-card rounded-3xl bg-white border border-emerald-100 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-800 flex items-center justify-between">
                <span>🔄 Returned Books</span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  {returnedRecords.length}
                </span>
              </h3>
              {returnedRecords.length === 0 ? (
                <p className="text-sm text-slate-400 py-4 text-center">
                  No returned books logged yet.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {returnedRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-2xl">{rec.coverEmoji}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-800 truncate">
                            {rec.title}
                          </div>
                          <div className="text-[11px] font-semibold text-emerald-700">
                            Returned by {rec.borrower}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 shrink-0">
                        {rec.returnedAt}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Currently Available Books */}
            <div className="quest-card rounded-3xl bg-white border border-sky-100 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-800 flex items-center justify-between">
                <span>✅ Currently Available</span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700">
                  {availableCount}
                </span>
              </h3>
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {catalog
                  .filter((c) => c.available)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-2xl">{item.coverEmoji}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-800 truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.shelfLocation ?? item.author} •{' '}
                            {item.qrCode ?? item.id}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleIssueOrReturn(item)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        Check Out
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'activity' && (
        <div className="space-y-6">
          <PopularBooksSection
            catalog={catalog}
            userBooks={books}
            reviews={reviews}
            limit={4}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Recent Student Reading Activity */}
          <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              Recent Student Reading Activity
            </h3>
            {logs.length === 0 ? (
              <p className="text-sm text-slate-400">No reading logs yet.</p>
            ) : (
              <div className="space-y-2.5">
                {logs.slice(0, 6).map((entry) => {
                  const book = books.find((b) => b.id === entry.bookId);
                  return (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-800">
                          {studentProfile.avatarEmoji} {studentProfile.name} •{' '}
                          {book?.title ?? 'Book'}
                        </span>
                        <span className="text-slate-400">{entry.date}</span>
                      </div>
                      <div className="text-[11px] font-semibold text-indigo-600">
                        {entry.minutes} mins • {entry.pagesRead} pages • +
                        {entry.xpEarned} XP
                      </div>
                      {entry.note && (
                        <p className="text-xs text-slate-600 italic">
                          &ldquo;{entry.note}&rdquo;
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Student Book Reviews Moderation */}
          <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-pink-500" />
              Student Book Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-400">No student reviews yet.</p>
            ) : (
              <div className="space-y-2.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg">{rev.authorAvatar}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 truncate">
                            {rev.authorName} on {rev.bookTitle}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {rev.date}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StarRating rating={rev.rating} size="sm" />
                        <button
                          type="button"
                          onClick={() => onDeleteReview(rev.id)}
                          title="Remove review"
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <ReadingReportsView
          title="School Library Reading Reports"
          subtitle={`Weekly & monthly reading analytics for ${account.school}`}
          profile={studentProfile}
          books={books}
          logs={logs}
        />
      )}

      {modalOpen && (
        <CatalogBookModal
          existingBook={editingCatalogBook}
          nextQrCode={`RQ-LIB-${String(catalog.length + 1).padStart(3, '0')}`}
          onClose={() => {
            setModalOpen(false);
            setEditingCatalogBook(undefined);
          }}
          onSave={(payload) => {
            if (payload.id) {
              const updated: LibraryCatalogBook = {
                id: payload.id,
                title: payload.title,
                author: payload.author,
                genre: payload.genre,
                totalPages: payload.totalPages,
                gradeLevel: payload.gradeLevel,
                description: payload.description,
                coverGradient: payload.coverGradient,
                coverEmoji: payload.coverEmoji,
                available: payload.available,
                isbn: payload.isbn,
                qrCode: payload.qrCode,
              };
              onUpdateCatalogBook(updated);
            } else {
              onAddCatalogBook({
                title: payload.title,
                author: payload.author,
                genre: payload.genre,
                totalPages: payload.totalPages,
                gradeLevel: payload.gradeLevel,
                description: payload.description,
                coverGradient: payload.coverGradient,
                coverEmoji: payload.coverEmoji,
                available: payload.available,
                isbn: payload.isbn,
                qrCode: payload.qrCode,
              });
            }
            setModalOpen(false);
            setEditingCatalogBook(undefined);
          }}
        />
      )}
    </div>
  );
}
