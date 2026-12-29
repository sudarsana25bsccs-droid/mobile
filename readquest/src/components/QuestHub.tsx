import {
  Award,
  BookCheck,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  MessageSquare,
  PlusCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type {
  BadgeInfo,
  Book,
  BookReview,
  Genre,
  ReadingLogEntry,
  StudentProfile,
} from '../types';
import type { ReviewTargetBook } from './BookReviewsModal';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';

interface QuestHubProps {
  profile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
  reviews: BookReview[];
  stats: {
    completedCount: number;
    readingCount: number;
    totalPages: number;
    totalMinutes: number;
    totalXp: number;
    level: number;
    levelTitle: string;
    currentLevelXp: number;
    xpPerLevel: number;
    levelProgressPct: number;
    streak: number;
    weeklyDays: { label: string; date: string; minutes: number }[];
    weeklyMinutes: number;
    genreCounts: Partial<Record<Genre, number>>;
    unlockedBadgesCount: number;
    badges: BadgeInfo[];
  };
  onQuickAddPages: (bookId: string, pages: number) => void;
  onMarkFinished: (bookId: string) => void;
  onLogForBook: (bookId: string) => void;
  onRateBook: (bookId: string, rating: number) => void;
  onOpenReviews: (book: ReviewTargetBook) => void;
  onOpenCatalog: () => void;
  onOpenBadges: () => void;
  onOpenReadingLog: () => void;
}

function ProgressRing({
  percent,
  color,
  trackColor = 'rgba(255,255,255,0.2)',
  size = 64,
  stroke = 6,
  label,
}: {
  percent: number;
  color: string;
  trackColor?: string;
  size?: number;
  stroke?: number;
  label: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, percent) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-white">
        {label}
      </span>
    </div>
  );
}

export function QuestHub({
  profile,
  books,
  logs,
  reviews,
  stats,
  onQuickAddPages,
  onMarkFinished,
  onLogForBook,
  onRateBook,
  onOpenReviews,
  onOpenCatalog,
  onOpenBadges,
  onOpenReadingLog,
}: QuestHubProps) {
  const readingBooks = books.filter((b) => b.status === 'reading');
  const completedBooks = books.filter((b) => b.status === 'completed');

  const bookGoalPct = Math.min(
    100,
    Math.round(
      (stats.completedCount / Math.max(1, profile.monthlyBookGoal)) * 100
    )
  );
  const minuteGoalPct = Math.min(
    100,
    Math.round(
      (stats.weeklyMinutes / Math.max(1, profile.weeklyMinuteGoal)) * 100
    )
  );
  const maxDayMinutes = Math.max(
    30,
    ...stats.weeklyDays.map((d) => d.minutes)
  );

  const recentLogs = [...logs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  const genreEntries = Object.entries(stats.genreCounts) as [Genre, number][];
  const totalGenreBooks = genreEntries.reduce((s, [, c]) => s + c, 0);

  return (
    <div className="space-y-6 animate-pop">
      {/* Hero Student Banner + Circular Progress Rings */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/15">
        <div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 -bottom-12 w-48 h-48 rounded-full bg-amber-300/20 blur-2xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Level {stats.level} • {stats.levelTitle}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {profile.name.split(' ')[0]}! {profile.avatarEmoji}
            </h1>
            <p className="text-indigo-100 text-sm sm:text-base">
              {profile.grade} • You&apos;ve completed{' '}
              <span className="font-bold text-white">
                {stats.completedCount} books
              </span>
              , read{' '}
              <span className="font-bold text-white">
                {stats.totalPages.toLocaleString()} pages
              </span>
              , and earned{' '}
              <span className="font-bold text-amber-300">
                {stats.totalXp} XP
              </span>
              !
            </p>

            {/* Level XP Progress */}
            <div className="pt-1 max-w-md">
              <div className="flex justify-between text-xs font-semibold text-indigo-100 mb-1">
                <span>Level {stats.level} Progress</span>
                <span>
                  {stats.currentLevelXp} / {stats.xpPerLevel} XP
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-black/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-500"
                  style={{ width: `${stats.levelProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Reading Progress Rings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:w-[420px] shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-4 flex items-center gap-3.5">
              <ProgressRing
                percent={bookGoalPct}
                color="#6EE7B7"
                label={`${bookGoalPct}%`}
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                  Books Read Goal
                </div>
                <div className="font-display text-xl font-bold">
                  {stats.completedCount} / {profile.monthlyBookGoal}
                </div>
                <p className="text-[11px] text-indigo-100">
                  {bookGoalPct >= 100
                    ? 'Goal achieved!'
                    : `${profile.monthlyBookGoal - stats.completedCount} left this month`}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-4 flex items-center gap-3.5">
              <ProgressRing
                percent={minuteGoalPct}
                color="#7DD3FC"
                label={`${minuteGoalPct}%`}
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                  Weekly Minutes
                </div>
                <div className="font-display text-xl font-bold">
                  {stats.weeklyMinutes} / {profile.weeklyMinuteGoal}m
                </div>
                <p className="text-[11px] text-indigo-100">
                  {minuteGoalPct >= 100
                    ? 'Weekly target hit!'
                    : `${profile.weeklyMinuteGoal - stats.weeklyMinutes}m left this week`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stat Pills */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <BookCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-display font-bold text-slate-800">
              {stats.completedCount}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Books Read
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-display font-bold text-slate-800">
              {stats.streak} Days
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Reading Streak
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-display font-bold text-slate-800">
              {stats.totalMinutes}m
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Total Time Read
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-display font-bold text-slate-800">
              {stats.unlockedBadgesCount}/{stats.badges.length}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Achievements
            </div>
          </div>
        </div>
      </section>

      {/* Reading Progress: Currently Reading Shelf */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <span>📖 Reading Progress</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
              {readingBooks.length} active
            </span>
          </h2>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="text-sm font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Browse Library →
          </button>
        </div>

        {readingBooks.length === 0 ? (
          <div className="quest-card rounded-3xl bg-white border border-dashed border-amber-300 p-8 text-center">
            <p className="text-3xl mb-2">📖</p>
            <h3 className="font-display text-lg font-bold text-slate-800">
              Ready for your next book!
            </h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">
              Pick a book from the School Library Catalog or log a new book.
            </p>
            <button
              type="button"
              onClick={onOpenCatalog}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 cursor-pointer"
            >
              Explore Library Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {readingBooks.map((book) => {
              const pct = Math.min(
                100,
                Math.round(
                  (book.pagesRead / Math.max(1, book.totalPages)) * 100
                )
              );
              const genreStyle = GENRE_STYLES[book.genre];
              return (
                <div
                  key={book.id}
                  className="quest-card quest-card-hover rounded-3xl bg-white border border-amber-100 p-5 flex gap-4"
                >
                  <BookCover
                    title={book.title}
                    emoji={book.coverEmoji}
                    gradient={book.coverGradient}
                    size="md"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${genreStyle.bg} ${genreStyle.text} ${genreStyle.border}`}
                        >
                          {book.genre}
                        </span>
                        <span className="text-xs font-extrabold text-indigo-600">
                          {pct}%
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-800 mt-1.5 truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500">
                        by {book.author}
                      </p>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                          <span>
                            {book.pagesRead} / {book.totalPages} pages
                          </span>
                          <span>{book.totalPages - book.pagesRead} left</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${book.coverGradient} transition-all duration-500`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onQuickAddPages(book.id, 15)}
                          className="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors cursor-pointer"
                        >
                          +15 pages
                        </button>
                        <button
                          type="button"
                          onClick={() => onLogForBook(book.id)}
                          className="px-2.5 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          Log Session
                        </button>
                        <button
                          type="button"
                          onClick={() => onMarkFinished(book.id)}
                          className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer ml-auto"
                        >
                          Finish ✓
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Books Read Showcase */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <span>🏆 Books Read</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              {completedBooks.length} finished
            </span>
          </h2>
          <button
            type="button"
            onClick={onOpenReadingLog}
            className="text-sm font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Full Reading Log →
          </button>
        </div>

        {completedBooks.length === 0 ? (
          <div className="quest-card rounded-3xl bg-white border border-amber-100 p-6 text-center text-sm text-slate-500">
            Finish your first book to add it to your Books Read trophy shelf!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedBooks.map((book) => {
              const gStyle = GENRE_STYLES[book.genre];
              return (
                <div
                  key={book.id}
                  className="quest-card quest-card-hover rounded-3xl bg-white border border-amber-100 p-4 flex gap-3.5 items-center"
                >
                  <BookCover
                    title={book.title}
                    emoji={book.coverEmoji}
                    gradient={book.coverGradient}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gStyle.bg} ${gStyle.text} ${gStyle.border}`}
                      >
                        {book.genre}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600">
                        <CheckCircle2 className="w-3 h-3" />
                        Done
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-slate-800 mt-1 truncate">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">
                      {book.author} • {book.totalPages}p
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <StarRating
                        rating={book.rating ?? 0}
                        onChange={(star) => onRateBook(book.id, star)}
                        size="sm"
                      />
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
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3" />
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
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Achievements Preview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <span>🎖️ Achievements</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              {stats.unlockedBadgesCount}/{stats.badges.length} unlocked
            </span>
          </h2>
          <button
            type="button"
            onClick={onOpenBadges}
            className="text-sm font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            All Badges &amp; Class Board →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {stats.badges.map((badge) => (
            <div
              key={badge.id}
              className={`quest-card rounded-2xl p-4 border transition-all ${
                badge.unlocked
                  ? 'bg-white border-amber-200'
                  : 'bg-slate-50/80 border-slate-200 opacity-85'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-xs ${
                    badge.unlocked
                      ? `bg-gradient-to-br ${badge.gradient} text-white`
                      : 'bg-slate-200 text-slate-400 grayscale'
                  }`}
                >
                  {badge.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="font-display font-bold text-sm text-slate-800 truncate">
                      {badge.name}
                    </h3>
                    {badge.unlocked ? (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        Earned
                      </span>
                    ) : (
                      <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {badge.description}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          badge.unlocked
                            ? `bg-gradient-to-r ${badge.gradient}`
                            : 'bg-slate-300'
                        }`}
                        style={{ width: `${badge.progressPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 shrink-0">
                      {badge.progressLabel}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly Activity + Recent Reflections */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Weekly Reading Activity
              </h3>
              <p className="text-xs text-slate-500">
                Minutes read over the last 7 days
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
              {stats.weeklyMinutes} min total
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-40 pt-4">
            {stats.weeklyDays.map((day) => {
              const heightPct = Math.max(
                8,
                Math.round((day.minutes / maxDayMinutes) * 100)
              );
              const hasReading = day.minutes > 0;
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-[11px] font-bold text-slate-600">
                    {hasReading ? `${day.minutes}m` : ''}
                  </span>
                  <div className="w-full max-w-[40px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl rounded-b-md transition-all duration-500 ${
                        hasReading
                          ? 'bg-gradient-to-t from-indigo-500 via-purple-500 to-pink-400 shadow-sm'
                          : 'bg-slate-100'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>

          {totalGenreBooks > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
                <span>Genre Explorer</span>
                <span>{genreEntries.length} genres read</span>
              </div>
              <div className="h-3 rounded-full overflow-hidden flex gap-0.5 bg-slate-100">
                {genreEntries.map(([genre, count]) => (
                  <div
                    key={genre}
                    title={`${genre}: ${count} book(s)`}
                    className={`${GENRE_STYLES[genre].bar} h-full transition-all`}
                    style={{
                      width: `${Math.round((count / totalGenreBooks) * 100)}%`,
                    }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-2.5">
                {genreEntries.map(([genre, count]) => (
                  <span
                    key={genre}
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${GENRE_STYLES[genre].bg} ${GENRE_STYLES[genre].text}`}
                  >
                    {genre} ({count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recent Reflections */}
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 flex flex-col">
          <h3 className="font-display text-lg font-bold text-slate-800 mb-3">
            ✍️ Recent Reflections
          </h3>
          <div className="space-y-3 flex-1">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-slate-400">
                Log a reading session to see your notes here!
              </p>
            ) : (
              recentLogs.map((entry) => {
                const book = books.find((b) => b.id === entry.bookId);
                return (
                  <div
                    key={entry.id}
                    className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {book?.coverEmoji} {book?.title ?? 'Book'}
                      </span>
                      <span className="text-[11px] font-bold text-indigo-600 shrink-0">
                        +{entry.xpEarned} XP
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-xs text-slate-600 line-clamp-2 italic">
                        &ldquo;{entry.note}&rdquo;
                      </p>
                    )}
                    <div className="text-[10px] font-semibold text-slate-400">
                      {entry.date} • {entry.minutes}m • {entry.pagesRead} pages
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
