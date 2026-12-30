import { useMemo, useState } from 'react';
import {
  BarChart3,
  BookCheck,
  Calendar,
  Clock,
  Download,
  FileText,
  PieChart,
  Printer,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { GENRE_STYLES } from '../data/mockData';
import type { Book, Genre, ReadingLogEntry, StudentProfile } from '../types';

interface ReadingReportsViewProps {
  title?: string;
  subtitle?: string;
  profile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
}

type ReportPeriod = 'weekly' | 'monthly';

const GENRE_HEX: Record<Genre, string> = {
  Fantasy: '#A855F7',
  'Sci-Fi': '#0EA5E9',
  Mystery: '#6366F1',
  'Graphic Novel': '#EC4899',
  Science: '#10B981',
  Adventure: '#F59E0B',
  Biography: '#14B8A6',
  'Realistic Fiction': '#F43F5E',
};

export function ReadingReportsView({
  title = 'Reading Reports & Analytics',
  subtitle = 'Weekly and monthly reading insights, charts, and goal performance',
  profile,
  books,
  logs,
}: ReadingReportsViewProps) {
  const [period, setPeriod] = useState<ReportPeriod>('weekly');
  const [metric, setMetric] = useState<'minutes' | 'pages'>('minutes');

  const today = useMemo(() => new Date(), []);

  // Build Weekly (last 7 days) & Monthly (4 weeks of current/past 28 days) buckets
  const reportData = useMemo(() => {
    const startDays = period === 'weekly' ? 7 : 28;
    const cutoff = new Date(today);
    cutoff.setDate(today.getDate() - (startDays - 1));
    const cutoffStr = cutoff.toISOString().slice(0, 10);

    const periodLogs = logs.filter((l) => l.date >= cutoffStr);
    const totalMinutes = periodLogs.reduce((s, l) => s + l.minutes, 0);
    const totalPages = periodLogs.reduce((s, l) => s + l.pagesRead, 0);
    const totalXp = periodLogs.reduce((s, l) => s + l.xpEarned, 0);
    const sessionsCount = periodLogs.length;

    const completedInPeriod = books.filter(
      (b) =>
        b.status === 'completed' &&
        b.completedAt &&
        b.completedAt >= cutoffStr
    ).length;

    const activeDays = new Set(periodLogs.map((l) => l.date)).size;
    const avgMinutesPerDay = Math.round(totalMinutes / startDays);

    // Chart buckets
    const buckets: { label: string; minutes: number; pages: number }[] = [];
    if (period === 'weekly') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        const dayLogs = periodLogs.filter((l) => l.date === key);
        buckets.push({
          label: d.toLocaleDateString('en-US', { weekday: 'short' }),
          minutes: dayLogs.reduce((s, l) => s + l.minutes, 0),
          pages: dayLogs.reduce((s, l) => s + l.pagesRead, 0),
        });
      }
    } else {
      for (let w = 3; w >= 0; w--) {
        const end = new Date(today);
        end.setDate(today.getDate() - w * 7);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        const startStr = start.toISOString().slice(0, 10);
        const endStr = end.toISOString().slice(0, 10);
        const weekLogs = periodLogs.filter(
          (l) => l.date >= startStr && l.date <= endStr
        );
        buckets.push({
          label: `Wk ${4 - w}`,
          minutes: weekLogs.reduce((s, l) => s + l.minutes, 0),
          pages: weekLogs.reduce((s, l) => s + l.pagesRead, 0),
        });
      }
    }

    // Genre breakdown from books read in period (or all active/completed books)
    const genreCounts: Partial<Record<Genre, number>> = {};
    for (const b of books.filter((bk) => bk.status !== 'wishlist')) {
      genreCounts[b.genre] = (genreCounts[b.genre] ?? 0) + 1;
    }
    const genreEntries = (Object.entries(genreCounts) as [Genre, number][]).sort(
      (a, b) => b[1] - a[1]
    );

    const minuteTarget =
      period === 'weekly'
        ? profile.weeklyMinuteGoal
        : profile.weeklyMinuteGoal * 4;
    const pageTarget =
      period === 'weekly'
        ? Math.round((profile.monthlyPageGoal ?? 500) / 4)
        : (profile.monthlyPageGoal ?? 500);

    return {
      totalMinutes,
      totalPages,
      totalXp,
      sessionsCount,
      completedInPeriod,
      activeDays,
      avgMinutesPerDay,
      buckets,
      genreEntries,
      minuteTarget,
      pageTarget,
      startDays,
    };
  }, [books, logs, period, profile, today]);

  const maxBucketValue = Math.max(
    metric === 'minutes' ? 30 : 20,
    ...reportData.buckets.map((b) => b[metric])
  );

  // SVG Donut chart segments
  const totalGenreCount = reportData.genreEntries.reduce((s, [, c]) => s + c, 0);
  const donutSegments = useMemo(() => {
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let accumulated = 0;
    return reportData.genreEntries.map(([genre, count]) => {
      const fraction = totalGenreCount > 0 ? count / totalGenreCount : 0;
      const dashLength = fraction * circumference;
      const offset = -accumulated * circumference;
      accumulated += fraction;
      return {
        genre,
        count,
        pct: Math.round(fraction * 100),
        color: GENRE_HEX[genre],
        dashArray: `${dashLength} ${circumference}`,
        dashOffset: offset,
      };
    });
  }, [reportData.genreEntries, totalGenreCount]);

  function handleExportCsv() {
    const header = ['Period Bucket', 'Minutes Read', 'Pages Read'];
    const rows = reportData.buckets.map((b) => [
      b.label,
      String(b.minutes),
      String(b.pages),
    ]);
    const summary = [
      [],
      ['Report Summary', period.toUpperCase()],
      ['Total Minutes', String(reportData.totalMinutes)],
      ['Total Pages', String(reportData.totalPages)],
      ['Books Completed', String(reportData.completedInPeriod)],
      ['Active Reading Days', `${reportData.activeDays}/${reportData.startDays}`],
    ];
    const csv = [header, ...rows, ...summary]
      .map((r) => r.map((c) => `"${c}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `readquest-${period}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Report Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              <BarChart3 className="w-3.5 h-3.5 text-amber-300" />
              Analytics &amp; Insights
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              {title}
            </h1>
            <p className="text-indigo-100 text-sm mt-1">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Period Switcher */}
            <div className="flex bg-white/15 backdrop-blur-xs p-1 rounded-2xl border border-white/20">
              <button
                type="button"
                onClick={() => setPeriod('weekly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  period === 'weekly'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Weekly Report
              </button>
              <button
                type="button"
                onClick={() => setPeriod('monthly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  period === 'monthly'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Monthly Report
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-slate-800">
              {reportData.totalMinutes}m
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {period === 'weekly' ? 'Weekly Minutes' : 'Monthly Minutes'}
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-slate-800">
              {reportData.totalPages.toLocaleString()}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Pages Logged
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <BookCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-slate-800">
              {reportData.completedInPeriod}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Books Finished
            </div>
          </div>
        </div>

        <div className="quest-card rounded-2xl bg-white p-4 border border-amber-100 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-slate-800">
              {reportData.activeDays}/{reportData.startDays}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Active Days ({reportData.avgMinutesPerDay}m/day)
            </div>
          </div>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar Chart: Minutes or Pages */}
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                {period === 'weekly'
                  ? 'Daily Reading Breakdown'
                  : '4-Week Reading Trend'}
              </h2>
              <p className="text-xs text-slate-500">
                Compare {metric === 'minutes' ? 'minutes read' : 'pages read'}{' '}
                across the {period} window
              </p>
            </div>

            <div className="flex bg-amber-50 p-1 rounded-xl border border-amber-100">
              <button
                type="button"
                onClick={() => setMetric('minutes')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  metric === 'minutes'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Minutes
              </button>
              <button
                type="button"
                onClick={() => setMetric('pages')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  metric === 'pages'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Pages
              </button>
            </div>
          </div>

          <div
            className={`grid ${
              period === 'weekly' ? 'grid-cols-7' : 'grid-cols-4'
            } gap-3 items-end h-52 pt-4`}
          >
            {reportData.buckets.map((bucket) => {
              const val = bucket[metric];
              const heightPct = Math.max(
                8,
                Math.round((val / maxBucketValue) * 100)
              );
              return (
                <div
                  key={bucket.label}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-xs font-bold text-slate-700">
                    {val > 0 ? `${val}${metric === 'minutes' ? 'm' : 'p'}` : ''}
                  </span>
                  <div className="w-full max-w-[52px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-2xl rounded-b-lg transition-all duration-500 ${
                        val > 0
                          ? metric === 'minutes'
                            ? 'bg-gradient-to-t from-indigo-600 via-purple-500 to-pink-400 shadow-sm'
                            : 'bg-gradient-to-t from-emerald-500 via-teal-400 to-sky-400 shadow-sm'
                          : 'bg-slate-100'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Goal Attainment Bars */}
          <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Minutes Target</span>
                <span className="text-indigo-600">
                  {reportData.totalMinutes} / {reportData.minuteTarget}m
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-pink-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (reportData.totalMinutes /
                          Math.max(1, reportData.minuteTarget)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Pages Target</span>
                <span className="text-emerald-600">
                  {reportData.totalPages} / {reportData.pageTarget}p
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (reportData.totalPages /
                          Math.max(1, reportData.pageTarget)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Genre Distribution Donut Chart */}
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-pink-500" />
              Genre Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Distribution across {totalGenreCount} active &amp; finished books
            </p>
          </div>

          <div className="flex items-center justify-center my-4 relative">
            <svg width="144" height="144" className="-rotate-90">
              <circle
                cx="72"
                cy="72"
                r="52"
                fill="transparent"
                stroke="#F1F5F9"
                strokeWidth="20"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.genre}
                  cx="72"
                  cy="72"
                  r="52"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="20"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                />
              ))}
            </svg>
            <div className="absolute text-center">
              <div className="font-display text-2xl font-bold text-slate-800">
                {totalGenreCount}
              </div>
              <div className="text-[10px] font-bold uppercase text-slate-400">
                Books
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {donutSegments.map((seg) => {
              const gStyle = GENRE_STYLES[seg.genre];
              return (
                <div
                  key={seg.genre}
                  className="flex items-center justify-between text-xs"
                >
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${gStyle.bg} ${gStyle.text}`}
                  >
                    {seg.genre}
                  </span>
                  <span className="font-bold text-slate-600">
                    {seg.count} ({seg.pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Insights Summary */}
      <section className="quest-card rounded-3xl bg-gradient-to-r from-amber-50 via-rose-50 to-indigo-50 border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-xs text-amber-500 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-800">
              {period === 'weekly' ? 'Weekly' : 'Monthly'} Quest Summary
            </h3>
            <p className="text-xs text-slate-600">
              {reportData.sessionsCount} reading sessions logged •{' '}
              {reportData.totalXp} XP earned • Averaging{' '}
              {reportData.avgMinutesPerDay} minutes per day.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
