import { useState } from 'react';
import {
  AlertTriangle,
  BookPlus,
  Download,
  Edit3,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type { BookCondition, LibraryCatalogBook } from '../types';

interface InventoryManagementViewProps {
  catalog: LibraryCatalogBook[];
  onUpdateBook: (book: LibraryCatalogBook) => void;
  onEditBook: (book: LibraryCatalogBook) => void;
  onDeleteBook: (catalogId: string) => void;
  onAddNewBook: () => void;
}

const CONDITION_STYLES: Record<BookCondition, string> = {
  New: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Good: 'bg-sky-100 text-sky-700 border-sky-200',
  Fair: 'bg-amber-100 text-amber-800 border-amber-200',
  'Needs Repair': 'bg-rose-100 text-rose-700 border-rose-200',
};

export function InventoryManagementView({
  catalog,
  onUpdateBook,
  onEditBook,
  onDeleteBook,
  onAddNewBook,
}: InventoryManagementViewProps) {
  const [query, setQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<
    'All' | BookCondition
  >('All');
  const [stockFilter, setStockFilter] = useState<
    'all' | 'low' | 'out' | 'repair'
  >('all');

  const getCopies = (b: LibraryCatalogBook) => {
    const total = b.totalCopies ?? 2;
    const checkedOut = b.checkedOutCopies ?? (b.available ? 0 : total);
    const onShelf = Math.max(0, total - checkedOut);
    return { total, checkedOut, onShelf };
  };

  const totalPhysicalCopies = catalog.reduce(
    (s, b) => s + getCopies(b).total,
    0
  );
  const totalCheckedOut = catalog.reduce(
    (s, b) => s + getCopies(b).checkedOut,
    0
  );
  const totalOnShelf = totalPhysicalCopies - totalCheckedOut;
  const attentionCount = catalog.filter((b) => {
    const { onShelf } = getCopies(b);
    return onShelf <= 1 || b.condition === 'Needs Repair';
  }).length;

  const filtered = catalog.filter((b) => {
    const { onShelf } = getCopies(b);
    const cond = b.condition ?? 'Good';
    const q = query.trim().toLowerCase();

    const matchesQuery =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      (b.shelfLocation?.toLowerCase().includes(q) ?? false) ||
      (b.isbn?.toLowerCase().includes(q) ?? false) ||
      (b.qrCode?.toLowerCase().includes(q) ?? false);

    const matchesCondition =
      conditionFilter === 'All' || cond === conditionFilter;

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'low' && onShelf === 1) ||
      (stockFilter === 'out' && onShelf === 0) ||
      (stockFilter === 'repair' && cond === 'Needs Repair');

    return matchesQuery && matchesCondition && matchesStock;
  });

  function adjustTotalCopies(book: LibraryCatalogBook, delta: number) {
    const { total, checkedOut } = getCopies(book);
    const nextTotal = Math.max(1, total + delta);
    const nextCheckedOut = Math.min(nextTotal, checkedOut);
    onUpdateBook({
      ...book,
      totalCopies: nextTotal,
      checkedOutCopies: nextCheckedOut,
      available: nextTotal - nextCheckedOut > 0,
    });
  }

  function changeCondition(book: LibraryCatalogBook, condition: BookCondition) {
    onUpdateBook({ ...book, condition });
  }

  function exportInventoryCsv() {
    const header = [
      'QR Code',
      'ISBN',
      'Title',
      'Author',
      'Genre',
      'Shelf Location',
      'Condition',
      'Total Copies',
      'Checked Out',
      'On Shelf',
    ];
    const rows = filtered.map((b) => {
      const { total, checkedOut, onShelf } = getCopies(b);
      return [
        b.qrCode ?? '',
        b.isbn ?? '',
        b.title,
        b.author,
        b.genre,
        b.shelfLocation ?? 'Aisle A',
        b.condition ?? 'Good',
        String(total),
        String(checkedOut),
        String(onShelf),
      ];
    });
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'school-library-inventory.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5 animate-pop">
      {/* Inventory Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-slate-800">
              {totalPhysicalCopies}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Total Copies
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-emerald-700">
              {totalOnShelf}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Copies On Shelf
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-amber-700">
              {totalCheckedOut}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Checked Out
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-rose-600">
              {attentionCount}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Low Stock / Repair
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filters & Actions */}
      <div className="quest-card rounded-3xl bg-white border border-amber-100 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, author, shelf, ISBN, or QR..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(
                e.target.value as 'all' | 'low' | 'out' | 'repair'
              )
            }
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
          >
            <option value="all">All Stock Levels</option>
            <option value="low">Low Stock (1 left)</option>
            <option value="out">Out of Stock (0 left)</option>
            <option value="repair">Needs Repair</option>
          </select>

          <select
            value={conditionFilter}
            onChange={(e) =>
              setConditionFilter(e.target.value as 'All' | BookCondition)
            }
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
          >
            <option value="All">All Conditions</option>
            <option value="New">New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Needs Repair">Needs Repair</option>
          </select>

          <button
            type="button"
            onClick={exportInventoryCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={onAddNewBook}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <BookPlus className="w-3.5 h-3.5" />
            Add Inventory Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="quest-card rounded-3xl bg-white border border-amber-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-amber-50/70 border-b border-amber-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Book &amp; Codes</th>
                <th className="py-3 px-3">Shelf Location</th>
                <th className="py-3 px-3">Condition</th>
                <th className="py-3 px-3">Total Copies</th>
                <th className="py-3 px-3">On Shelf / Out</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((book) => {
                const { total, checkedOut, onShelf } = getCopies(book);
                const cond = book.condition ?? 'Good';
                const gStyle = GENRE_STYLES[book.genre];

                return (
                  <tr key={book.id} className="hover:bg-amber-50/30">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{book.coverEmoji}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 truncate max-w-[220px]">
                            {book.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {book.author} •{' '}
                            <span
                              className={`font-semibold ${gStyle.text}`}
                            >
                              {book.genre}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-slate-400">
                            {book.qrCode ?? book.id}
                            {book.isbn ? ` • ISBN ${book.isbn}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-xs font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-500" />
                        {book.shelfLocation ?? 'Aisle A'}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <select
                        value={cond}
                        onChange={(e) =>
                          changeCondition(
                            book,
                            e.target.value as BookCondition
                          )
                        }
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer ${CONDITION_STYLES[cond]}`}
                      >
                        <option value="New">New</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                        <option value="Needs Repair">Needs Repair</option>
                      </select>
                    </td>

                    <td className="py-3 px-3">
                      <div className="inline-flex items-center gap-1.5 bg-slate-100 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => adjustTotalCopies(book, -1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-extrabold text-slate-800">
                          {total}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustTotalCopies(book, 1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          onShelf === 0
                            ? 'bg-rose-100 text-rose-700'
                            : onShelf === 1
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {onShelf} in / {checkedOut} out
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditBook(book)}
                          title="Edit inventory item"
                          className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBook(book.id)}
                          title="Delete from inventory"
                          className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
