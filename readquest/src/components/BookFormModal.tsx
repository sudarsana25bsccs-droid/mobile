import { useState } from 'react';
import { BookPlus, Calendar, Edit3, X } from 'lucide-react';
import { COVER_GRADIENTS } from '../data/mockData';
import type { Book, BookStatus, Genre } from '../types';
import { StarRating } from './StarRating';

interface BookFormModalProps {
  existingBook?: Book;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    author: string;
    genre: Genre;
    totalPages: number;
    pagesRead: number;
    status: BookStatus;
    rating?: number;
    startedAt?: string;
    completedAt?: string;
    coverGradient: string;
    coverEmoji: string;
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

export function BookFormModal({
  existingBook,
  onClose,
  onSave,
}: BookFormModalProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(existingBook?.title ?? '');
  const [author, setAuthor] = useState(existingBook?.author ?? '');
  const [genre, setGenre] = useState<Genre>(existingBook?.genre ?? 'Fantasy');
  const [totalPages, setTotalPages] = useState(
    existingBook?.totalPages ?? 200
  );
  const [pagesRead, setPagesRead] = useState(existingBook?.pagesRead ?? 0);
  const [status, setStatus] = useState<BookStatus>(
    existingBook?.status ?? 'reading'
  );
  const [rating, setRating] = useState<number>(existingBook?.rating ?? 5);
  const [startedAt, setStartedAt] = useState(
    existingBook?.startedAt ?? today
  );
  const [completedAt, setCompletedAt] = useState(
    existingBook?.completedAt ?? ''
  );
  const [coverGradient, setCoverGradient] = useState(
    existingBook?.coverGradient ?? COVER_GRADIENTS[0].value
  );
  const [coverEmoji, setCoverEmoji] = useState(
    existingBook?.coverEmoji ?? BOOK_EMOJIS[0]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;

    const finalPages =
      status === 'completed'
        ? Math.max(10, totalPages)
        : Math.min(Math.max(10, totalPages), Math.max(0, pagesRead));

    onSave({
      id: existingBook?.id,
      title: title.trim(),
      author: author.trim(),
      genre,
      totalPages: Math.max(10, totalPages),
      pagesRead: finalPages,
      status,
      rating: status === 'completed' ? rating : undefined,
      startedAt: startedAt || undefined,
      completedAt:
        status === 'completed' ? completedAt || today : completedAt || undefined,
      coverGradient,
      coverEmoji,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
      <div className="animate-pop w-full max-w-lg rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            {existingBook ? (
              <Edit3 className="w-5 h-5 text-amber-300" />
            ) : (
              <BookPlus className="w-5 h-5 text-amber-300" />
            )}
            <h2 className="font-display text-xl font-bold">
              {existingBook ? 'Edit Book Details' : 'Add Book to Reading Log'}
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
          {/* Book Title & Author */}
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
                placeholder="e.g. The Wild Robot"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Author *
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Peter Brown"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          {/* Reading Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
            <div>
              <label className="flex items-center gap-1 text-xs font-bold text-slate-600 mb-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                Reading Start Date
              </label>
              <input
                type="date"
                value={startedAt}
                onChange={(e) => setStartedAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-xs font-bold text-slate-600 mb-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                Finish Date (optional)
              </label>
              <input
                type="date"
                value={completedAt}
                onChange={(e) => {
                  setCompletedAt(e.target.value);
                  if (e.target.value) setStatus('completed');
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          {/* Category, Status, Pages */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Genre
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => {
                  const next = e.target.value as BookStatus;
                  setStatus(next);
                  if (next === 'completed' && !completedAt) {
                    setCompletedAt(today);
                  }
                }}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="reading">Reading</option>
                <option value="completed">Completed</option>
                <option value="wishlist">Wishlist</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Total Pages
              </label>
              <input
                type="number"
                min={10}
                max={2500}
                value={totalPages}
                onChange={(e) => setTotalPages(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Pages Read
              </label>
              <input
                type="number"
                min={0}
                max={totalPages}
                value={status === 'completed' ? totalPages : pagesRead}
                disabled={status === 'completed'}
                onChange={(e) => setPagesRead(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-60"
              />
            </div>
          </div>

          {/* Completed Book 1-5 Star Rating */}
          {status === 'completed' && (
            <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-xs font-bold text-amber-900">
                Your Star Rating
              </span>
              <StarRating
                rating={rating}
                onChange={setRating}
                size="md"
                showLabel
              />
            </div>
          )}

          {/* Cover Emoji & Gradient */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {BOOK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setCoverEmoji(em)}
                  className={`w-8 h-8 rounded-lg text-base flex items-center justify-center cursor-pointer ${
                    coverEmoji === em
                      ? 'bg-indigo-600 ring-2 ring-indigo-300'
                      : 'bg-slate-100'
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

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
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
              {existingBook ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
