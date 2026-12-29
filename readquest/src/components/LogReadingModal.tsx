import { useState } from 'react';
import { BookPlus, Sparkles, X } from 'lucide-react';
import { COVER_GRADIENTS } from '../data/mockData';
import type { Book, Genre } from '../types';
import { StarRating } from './StarRating';

interface LogReadingModalProps {
  books: Book[];
  initialBookId?: string;
  onClose: () => void;
  onSubmitSession: (payload: {
    bookId?: string;
    newBook?: {
      title: string;
      author: string;
      genre: Genre;
      totalPages: number;
      coverGradient: string;
      coverEmoji: string;
    };
    minutes: number;
    pagesRead: number;
    date: string;
    note: string;
    markCompleted: boolean;
    rating?: number;
  }) => void;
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

const BOOK_EMOJIS = ['📖', '🚀', '🐉', '🔍', '🤖', '🌟', '🌲', '🎨'];

export function LogReadingModal({
  books,
  initialBookId,
  onClose,
  onSubmitSession,
}: LogReadingModalProps) {
  const activeBooks = books.filter((b) => b.status !== 'completed');
  const [isNewBook, setIsNewBook] = useState(
    !initialBookId && activeBooks.length === 0
  );
  const [selectedBookId, setSelectedBookId] = useState(
    initialBookId || activeBooks[0]?.id || ''
  );

  // New book fields
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState<Genre>('Fantasy');
  const [totalPages, setTotalPages] = useState(200);
  const [coverGradient, setCoverGradient] = useState(COVER_GRADIENTS[0].value);
  const [coverEmoji, setCoverEmoji] = useState(BOOK_EMOJIS[0]);

  // Session fields
  const [minutes, setMinutes] = useState(25);
  const [pagesRead, setPagesRead] = useState(20);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [markCompleted, setMarkCompleted] = useState(false);
  const [rating, setRating] = useState(5);

  const previewXp =
    Math.max(0, pagesRead) * 1 +
    Math.max(0, minutes) * 2 +
    (markCompleted ? 100 : 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isNewBook && !title.trim()) return;
    if (!isNewBook && !selectedBookId) return;

    onSubmitSession({
      bookId: isNewBook ? undefined : selectedBookId,
      newBook: isNewBook
        ? {
            title: title.trim(),
            author: author.trim() || 'Library Author',
            genre,
            totalPages: Math.max(10, totalPages),
            coverGradient,
            coverEmoji,
          }
        : undefined,
      minutes: Math.max(1, minutes),
      pagesRead: Math.max(1, pagesRead),
      date,
      note: note.trim(),
      markCompleted,
      rating: markCompleted ? rating : undefined,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
      <div className="animate-pop w-full max-w-lg rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <h2 className="font-display text-xl font-bold">
              Log Reading Session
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

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 overflow-y-auto flex-1"
        >
          {/* Toggle Existing vs New Book */}
          <div className="flex gap-2 bg-amber-50 p-1 rounded-2xl border border-amber-100">
            <button
              type="button"
              onClick={() => setIsNewBook(false)}
              disabled={activeBooks.length === 0}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                !isNewBook
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Pick From Shelf ({activeBooks.length})
            </button>
            <button
              type="button"
              onClick={() => setIsNewBook(true)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                isNewBook
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              <BookPlus className="w-3.5 h-3.5" />
              Add New Book
            </button>
          </div>

          {!isNewBook ? (
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Which book did you read?
              </label>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                {activeBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.coverEmoji} {b.title} ({b.pagesRead}/{b.totalPages}p)
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3 p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Book Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Percy Jackson"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Rick Riordan"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Genre
                  </label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value as Genre)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Total Pages
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={2000}
                    value={totalPages}
                    onChange={(e) => setTotalPages(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {BOOK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setCoverEmoji(em)}
                      className={`w-7 h-7 rounded-lg text-base flex items-center justify-center cursor-pointer ${
                        coverEmoji === em
                          ? 'bg-indigo-600 ring-2 ring-indigo-300'
                          : 'bg-white'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {COVER_GRADIENTS.map((cg) => (
                    <button
                      key={cg.value}
                      type="button"
                      title={cg.label}
                      onClick={() => setCoverGradient(cg.value)}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${cg.value} cursor-pointer ${
                        coverGradient === cg.value
                          ? 'ring-2 ring-offset-1 ring-indigo-600'
                          : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Session Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Minutes Read
              </label>
              <input
                type="number"
                min={1}
                max={600}
                required
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Pages Read
              </label>
              <input
                type="number"
                min={1}
                max={1000}
                required
                value={pagesRead}
                onChange={(e) => setPagesRead(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          {/* Reflection Note */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Reading Reflection or Favorite Part (optional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What happened in this chapter? What did you think?"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Mark Completed Checkbox + 1-5 Star Rating */}
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={markCompleted}
                onChange={(e) => setMarkCompleted(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span className="text-xs font-bold text-emerald-800">
                I finished this book! (+100 bonus XP)
              </span>
            </label>
            {markCompleted && (
              <div className="flex items-center justify-between pt-2 border-t border-emerald-200/70">
                <span className="text-xs font-bold text-emerald-800">
                  Rate this book:
                </span>
                <StarRating
                  rating={rating}
                  onChange={setRating}
                  size="md"
                  showLabel
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-2">
            <div className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              Reward: +{previewXp} XP
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-sm font-bold shadow-md hover:opacity-95 cursor-pointer"
              >
                Save Reading Log
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
