import { useState } from 'react';
import { BookPlus, Edit3, X } from 'lucide-react';
import { COVER_GRADIENTS } from '../data/mockData';
import type { BookCondition, Genre, LibraryCatalogBook } from '../types';

interface CatalogBookModalProps {
  existingBook?: LibraryCatalogBook;
  nextQrCode: string;
  onClose: () => void;
  onSave: (
    book: Omit<LibraryCatalogBook, 'id'> & { id?: string }
  ) => void;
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

const BOOK_EMOJIS = ['📚', '🤖', '🐉', '🔍', '🎨', '🌬️', '🪐', '🌟', '🌙', '🐬'];

export function CatalogBookModal({
  existingBook,
  nextQrCode,
  onClose,
  onSave,
}: CatalogBookModalProps) {
  const [title, setTitle] = useState(existingBook?.title ?? '');
  const [author, setAuthor] = useState(existingBook?.author ?? '');
  const [genre, setGenre] = useState<Genre>(existingBook?.genre ?? 'Fantasy');
  const [totalPages, setTotalPages] = useState(
    existingBook?.totalPages ?? 220
  );
  const [gradeLevel, setGradeLevel] = useState(
    existingBook?.gradeLevel ?? 'Grades 4–7'
  );
  const [isbn, setIsbn] = useState(existingBook?.isbn ?? '');
  const [qrCode, setQrCode] = useState(existingBook?.qrCode ?? nextQrCode);
  const [available, setAvailable] = useState(existingBook?.available ?? true);
  const [totalCopies, setTotalCopies] = useState(
    existingBook?.totalCopies ?? 2
  );
  const [checkedOutCopies, setCheckedOutCopies] = useState(
    existingBook?.checkedOutCopies ?? (existingBook?.available === false ? 1 : 0)
  );
  const [shelfLocation, setShelfLocation] = useState(
    existingBook?.shelfLocation ?? 'Aisle A • Shelf 1'
  );
  const [condition, setCondition] = useState<BookCondition>(
    existingBook?.condition ?? 'Good'
  );
  const [description, setDescription] = useState(
    existingBook?.description ?? ''
  );
  const [coverEmoji, setCoverEmoji] = useState(
    existingBook?.coverEmoji ?? BOOK_EMOJIS[0]
  );
  const [coverGradient, setCoverGradient] = useState(
    existingBook?.coverGradient ?? COVER_GRADIENTS[0].value
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const safeTotal = Math.max(1, totalCopies);
    const safeCheckedOut = Math.min(safeTotal, Math.max(0, checkedOutCopies));

    onSave({
      id: existingBook?.id,
      title: title.trim(),
      author: author.trim() || 'School Library Author',
      genre,
      totalPages: Math.max(10, totalPages),
      gradeLevel: gradeLevel.trim() || 'Grades 4–7',
      isbn: isbn.trim() || undefined,
      qrCode: qrCode.trim() || nextQrCode,
      available: available && safeTotal - safeCheckedOut > 0,
      totalCopies: safeTotal,
      checkedOutCopies: safeCheckedOut,
      shelfLocation: shelfLocation.trim() || 'Aisle A • Shelf 1',
      condition,
      description:
        description.trim() ||
        'Added to the school library collection for ReadQuest readers.',
      coverEmoji,
      coverGradient,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="animate-pop w-full max-w-lg rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            {existingBook ? (
              <Edit3 className="w-5 h-5" />
            ) : (
              <BookPlus className="w-5 h-5" />
            )}
            <h2 className="font-display text-lg font-bold">
              {existingBook
                ? 'Edit Library Book Details'
                : 'Add New Library Book'}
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
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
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
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Category / Genre
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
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
                max={2500}
                value={totalPages}
                onChange={(e) => setTotalPages(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Grade Level
              </label>
              <input
                type="text"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder="Grades 4–7"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                ISBN Barcode
              </label>
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Library QR Code
              </label>
              <input
                type="text"
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Availability
              </label>
              <select
                value={available ? 'available' : 'checked_out'}
                onChange={(e) => setAvailable(e.target.value === 'available')}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="available">Available</option>
                <option value="checked_out">Checked Out</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Total Copies
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={totalCopies}
                onChange={(e) => setTotalCopies(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Checked Out
              </label>
              <input
                type="number"
                min={0}
                max={totalCopies}
                value={checkedOutCopies}
                onChange={(e) => setCheckedOutCopies(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Shelf Location
              </label>
              <input
                type="text"
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
                placeholder="Aisle A • 1"
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Condition
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as BookCondition)}
                className="w-full px-2 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              >
                <option value="New">New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Needs Repair">Needs Repair</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Book Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary for students browsing the catalog..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1 flex-wrap">
              {BOOK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setCoverEmoji(em)}
                  className={`w-7 h-7 rounded-lg text-base flex items-center justify-center cursor-pointer ${
                    coverEmoji === em
                      ? 'bg-amber-500 ring-2 ring-amber-300'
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
                      ? 'ring-2 ring-offset-1 ring-amber-500'
                      : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-sm font-bold shadow-md hover:opacity-95 cursor-pointer"
            >
              {existingBook ? 'Save Book Changes' : 'Add to Library Catalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
