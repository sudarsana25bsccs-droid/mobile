import { useMemo, useState } from 'react';
import {
  BookCheck,
  Calendar,
  Clock,
  Download,
  History,
  Sparkles,
} from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type { Book, Genre, ReadingLogEntry, StudentProfile } from '../types';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';

interface ReadingHistoryPageProps {
  profile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
}

type HistoryEvent =
  | {
      kind: 'completed';
      id: string;
      date: string;
      book: Book;
    }
  | {
      kind: 'session';
      id: string;
      date: string;
      book?: Book;
      entry: ReadingLogEntry;
    };

export function ReadingHistoryPage({
  profile,
  books,
  logs,
}: ReadingHistoryPageProps) {
  const [activityFilter, setActivityFilter] = useState<
    'all' | 'completed' | 'sessions'
  >('all');
  const [genreFilter, setGenreFilter] = useState<'All' | Genre>('All');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const events = useMemo<HistoryEvent[]>(() => {
    const list: HistoryEvent[] = [];

    for (const b of books) {
      if (b.status === 'completed' && b.completedAt) {
        list.push({
          kind: 'completed',
          id: `comp-${b.id}`,
          date: b.completedAt,
          book: b,
        });
      }
    }

    for (const l of logs) {
      list.push({
        kind: 'session',
        id: l.id,
        date: l.date,
        book: books.find((b) => b.id === l.bookId),
        entry: l,
      });
    }

    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [books, logs]);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    for (const ev of events) {
      if (ev.date.length >= 7) months.add(ev.date.slice(0, 7));
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [events]);

  const filteredEvents = events.filter((ev) => {
    if (activityFilter === 'completed' && ev.kind !== 'completed') return false;
    if (activityFilter === 'sessions' && ev.kind !== 'session') return false;
    if (monthFilter !== 'all' && !ev.date.startsWith(monthFilter)) return false;
    if (genreFilter !== 'All') {
      const g = ev.kind === 'completed' ? ev.book.genre : ev.book?.genre;
      if (g !== genreFilter) return false;
    }
    return true;
  });

  // Group by YYYY-MM
  const grouped = useMemo(() => {
    const map = new Map<string, HistoryEvent[]>();
    for (const ev of filteredEvents) {
      const monthKey = ev.date.slice(0, 7);
      const arr = map.get(monthKey) ?? [];
      arr.push(ev);
      map.set(monthKey, arr);
    }
    return Array.from(map.entries());
  }, [filteredEvents]);

  const totalCompleted = books.filter((b) => b.status === 'completed').length;
  const totalPages = books.reduce((s, b) => s + b.pagesRead, 0);
  const totalMinutes = logs.reduce((s, l) => s + l.minutes, 0);

  function formatMonthLabel(ym: string): string {
    const [y, m] = ym.split('-').map(Number);
    if (!y || !m) return ym;
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }

  function handleExportCsv() {
    const header = [
      'Date',
      'Type',
      'Book Title',
      'Author',
      'Genre',
      'Pages Read',
      'Minutes',
      'Rating',
      'Note',
    ];
    const rows = filteredEvents.map((ev) => {
      if (ev.kind === 'completed') {
        return [
          ev.date,
          'Completed Book',
          ev.book.title,
          ev.book.author,
          ev.book.genre,
          String(ev.book.totalPages),
          '',
          ev.book.rating ? String(ev.book.rating) : '',
          '',
        ];
      }
      return [
        ev.date,
        'Reading Session',
        ev.book?.title ?? 'Unknown',
        ev.book?.author ?? '',
        ev.book?.genre ?? '',
        String(ev.entry.pagesRead),
        String(ev.entry.minutes),
        '',
        ev.entry.note.replaceAll('"', '""'),
      ];
    });

    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name.toLowerCase().replace(/\s+/g, '-')}-reading-history.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Personal History Header */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 p-6 sm:p-8 text-white shadow-xl shadow-purple-500/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              <History className="w-3.5 h-3.5 text-amber-300" />
              Personal Reading Archive
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {profile.avatarEmoji} {profile.name}&apos;s Reading History
            </h1>
            <p className="text-purple-100 text-sm">
              {profile.grade} • {profile.school}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-xl font-bold">
                {totalCompleted}
              </div>
              <div className="text-[11px] font-semibold text-purple-100">
                Books Finished
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-xl font-bold">
                {totalPages.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-purple-100">
                Pages Read
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-xl font-bold">
                {totalMinutes}m
              </div>
              <div className="text-[11px] font-semibold text-purple-100">
                Time Logged
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters + Export */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Activity' },
              { id: 'completed', label: 'Completed Books' },
              { id: 'sessions', label: 'Reading Sessions' },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setActivityFilter(chip.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activityFilter === chip.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="all">All Months</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                {formatMonthLabel(ym)}
              </option>
            ))}
          </select>

          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value as 'All' | Genre)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="All">All Genres</option>
            {(Object.keys(GENRE_STYLES) as Genre[]).map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredEvents.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </section>

      {/* Chronological Timeline */}
      {grouped.length === 0 ? (
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-10 text-center space-y-2">
          <p className="text-3xl">📚</p>
          <h3 className="font-display text-lg font-bold text-slate-800">
            No reading history yet
          </h3>
          <p className="text-sm text-slate-500">
            Log your first reading session or add a book to start building your
            personal reading timeline!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([monthKey, monthEvents]) => (
            <section key={monthKey} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1 rounded-full bg-purple-100 text-purple-800 font-display text-sm font-bold">
                  {formatMonthLabel(monthKey)}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  {monthEvents.length}{' '}
                  {monthEvents.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <div className="space-y-3 border-l-2 border-purple-200 ml-3 pl-5">
                {monthEvents.map((ev) => {
                  if (ev.kind === 'completed') {
                    const gStyle = GENRE_STYLES[ev.book.genre];
                    return (
                      <div
                        key={ev.id}
                        className="relative quest-card rounded-2xl bg-white border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="absolute -left-[27px] top-6 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-[#FFFBF5]" />
                        <div className="flex items-center gap-3.5">
                          <BookCover
                            title={ev.book.title}
                            emoji={ev.book.coverEmoji}
                            gradient={ev.book.coverGradient}
                            size="sm"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                <BookCheck className="w-3 h-3" />
                                Completed Book
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                              >
                                {ev.book.genre}
                              </span>
                            </div>
                            <h4 className="font-display font-bold text-slate-800 mt-1">
                              {ev.book.title}
                            </h4>
                            <p className="text-xs text-slate-500">
                              by {ev.book.author} • {ev.book.totalPages} pages
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5">
                          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {ev.date}
                          </span>
                          {ev.book.rating && (
                            <StarRating rating={ev.book.rating} size="sm" />
                          )}
                        </div>
                      </div>
                    );
                  }

                  const book = ev.book;
                  return (
                    <div
                      key={ev.id}
                      className="relative quest-card rounded-2xl bg-white border border-amber-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="absolute -left-[27px] top-6 w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-[#FFFBF5]" />
                      <div className="flex items-start gap-3.5">
                        <BookCover
                          title={book?.title ?? 'Book'}
                          emoji={book?.coverEmoji ?? '📖'}
                          gradient={
                            book?.coverGradient ??
                            'from-indigo-500 to-purple-500'
                          }
                          size="sm"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                              Reading Session
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-700">
                              <Sparkles className="w-3 h-3 text-amber-500" />+
                              {ev.entry.xpEarned} XP
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-slate-800 mt-1">
                            {book?.title ?? 'Library Book'}
                          </h4>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {ev.entry.minutes} mins
                            </span>
                            <span>{ev.entry.pagesRead} pages read</span>
                          </div>
                          {ev.entry.note && (
                            <p className="text-xs text-slate-600 italic mt-1.5 bg-amber-50/70 px-2.5 py-1.5 rounded-xl border border-amber-100">
                              &ldquo;{ev.entry.note}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0 self-end sm:self-center">
                        <Calendar className="w-3.5 h-3.5" />
                        {ev.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
