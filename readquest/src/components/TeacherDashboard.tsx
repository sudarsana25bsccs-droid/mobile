import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Edit2,
  Flame,
  GraduationCap,
  MessageSquareQuote,
  Search,
  Send,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { CLASSMATES, GENRE_STYLES } from '../data/mockData';
import type {
  AuthAccount,
  BadgeInfo,
  Book,
  ClassroomGoal,
  Genre,
  ReadingLogEntry,
  StudentProfile,
} from '../types';
import { getLevelInfo } from '../utils/questStats';
import { ReadingReportsView } from './ReadingReportsView';

interface TeacherDashboardProps {
  account: AuthAccount;
  studentProfile: StudentProfile;
  classroomGoal: ClassroomGoal;
  books: Book[];
  logs: ReadingLogEntry[];
  studentStats: {
    completedCount: number;
    totalPages: number;
    totalXp: number;
    streak: number;
    weeklyMinutes?: number;
    unlockedBadgesCount?: number;
    badges?: BadgeInfo[];
  };
  onUpdateClassroomGoal: (goal: ClassroomGoal, applyToStudents: boolean) => void;
}

interface RosterStudent {
  id: string;
  name: string;
  avatarEmoji: string;
  booksCompleted: number;
  monthlyGoal: number;
  weeklyMinutes: number;
  weeklyGoal: number;
  pagesRead: number;
  currentBook: string;
  xp: number;
  level: number;
  levelTitle: string;
  levelProgressPct: number;
  favoriteGenre: Genre;
  streakDays: number;
  badgesCount: number;
  achievements: { emoji: string; name: string }[];
  onTrack: boolean;
  isPrimary?: boolean;
}

export function TeacherDashboard({
  account,
  studentProfile,
  classroomGoal,
  books,
  logs,
  studentStats,
  onUpdateClassroomGoal,
}: TeacherDashboardProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'on_track' | 'needs_support'
  >('all');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );
  const [cheerMessage, setCheerMessage] = useState<string | null>(null);
  const [goalEditorOpen, setGoalEditorOpen] = useState(false);
  const [goalForm, setGoalForm] = useState<ClassroomGoal>(classroomGoal);
  const [applyToStudents, setApplyToStudents] = useState(true);

  const activeBookTitle =
    books.find((b) => b.status === 'reading')?.title ?? 'The Wild Robot';
  const activeWeeklyMins = studentStats.weeklyMinutes ?? 115;

  const activeAchievements =
    studentStats.badges
      ?.filter((b) => b.unlocked)
      .map((b) => ({ emoji: b.emoji, name: b.name })) ?? [];
  const activeLevel = getLevelInfo(studentStats.totalXp);

  const roster: RosterStudent[] = [
    {
      id: 'stu-active',
      name: studentProfile.name,
      avatarEmoji: studentProfile.avatarEmoji,
      booksCompleted: studentStats.completedCount,
      monthlyGoal: classroomGoal.monthlyBookGoal,
      weeklyMinutes: activeWeeklyMins,
      weeklyGoal: classroomGoal.weeklyMinuteGoal,
      pagesRead: studentStats.totalPages,
      currentBook: activeBookTitle,
      xp: studentStats.totalXp,
      level: activeLevel.level,
      levelTitle: activeLevel.levelTitle,
      levelProgressPct: activeLevel.levelProgressPct,
      favoriteGenre: 'Sci-Fi' as Genre,
      streakDays: studentStats.streak,
      badgesCount: activeAchievements.length,
      achievements: activeAchievements,
      onTrack:
        activeWeeklyMins >= classroomGoal.weeklyMinuteGoal * 0.6 ||
        studentStats.streak >= 3,
      isPrimary: true,
    },
    ...CLASSMATES.map((c, idx) => {
      const weeklyMins = [165, 140, 95, 55][idx] ?? 80;
      const pages = [1240, 980, 690, 410][idx] ?? 500;
      const currentTitles = [
        'Wings of Fire: The Dragonet Prophecy',
        'The Westing Game',
        'Space Case',
        'New Kid',
      ];
      const lvl = getLevelInfo(c.xp);
      const achs = c.achievements ?? [];
      return {
        id: c.id,
        name: c.name,
        avatarEmoji: c.avatarEmoji,
        booksCompleted: c.booksCompleted,
        monthlyGoal: classroomGoal.monthlyBookGoal,
        weeklyMinutes: weeklyMins,
        weeklyGoal: classroomGoal.weeklyMinuteGoal,
        pagesRead: pages,
        currentBook: currentTitles[idx] ?? 'Library Book',
        xp: c.xp,
        level: lvl.level,
        levelTitle: lvl.levelTitle,
        levelProgressPct: lvl.levelProgressPct,
        favoriteGenre: c.favoriteGenre,
        streakDays: c.streakDays ?? 2,
        badgesCount: achs.length,
        achievements: achs,
        onTrack: weeklyMins >= classroomGoal.weeklyMinuteGoal * 0.6,
      };
    }),
  ].sort((a, b) => b.xp - a.xp);

  const filteredRoster = roster.filter((st) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      st.name.toLowerCase().includes(q) ||
      st.currentBook.toLowerCase().includes(q) ||
      st.favoriteGenre.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'on_track' && st.onTrack) ||
      (statusFilter === 'needs_support' && !st.onTrack);
    return matchesQuery && matchesStatus;
  });

  const totalClassBooks = roster.reduce((s, st) => s + st.booksCompleted, 0);
  const totalClassPages = roster.reduce((s, st) => s + st.pagesRead, 0);
  const onTrackCount = roster.filter((st) => st.onTrack).length;
  const selectedStudent =
    roster.find((st) => st.id === selectedStudentId) ?? null;

  function handleSendCheer(studentName: string) {
    setCheerMessage(
      `Encouragement note sent to ${studentName}! 🌟`
    );
    window.setTimeout(() => setCheerMessage(null), 3200);
  }

  function exportClassReportCsv() {
    const header = [
      'Student',
      'Favorite Genre',
      'Current Book',
      'Books Completed',
      'Monthly Goal',
      'Weekly Minutes',
      'Pages Read',
      'Streak Days',
      'Quest XP',
      'Status',
    ];
    const rows = roster.map((st) => [
      st.name,
      st.favoriteGenre,
      st.currentBook,
      String(st.booksCompleted),
      String(st.monthlyGoal),
      String(st.weeklyMinutes),
      String(st.pagesRead),
      String(st.streakDays),
      String(st.xp),
      st.onTrack ? 'On Track' : 'Needs Encouragement',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(account.grade ?? 'class').toLowerCase().replace(/\s+/g, '-')}-reading-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Teacher Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-500 to-sky-500 p-6 sm:p-8 text-white shadow-xl shadow-emerald-500/15">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5" />
              Teacher Reading Monitor • {account.grade ?? 'Grade 5'}{' '}
              {account.classroom ? `(${account.classroom})` : ''}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              Welcome, {account.name} 🍎
            </h1>
            <p className="text-emerald-50 text-sm mt-1">
              {account.school} — Monitor student reading progress, weekly
              minutes, and classroom reflections.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {roster.length}
              </div>
              <div className="text-[11px] font-semibold text-emerald-50">
                Students
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {totalClassBooks}
              </div>
              <div className="text-[11px] font-semibold text-emerald-50">
                Books Read
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {totalClassPages.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-emerald-50">
                Class Pages
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-4 py-3 text-center">
              <div className="font-display text-2xl font-bold">
                {onTrackCount}/{roster.length}
              </div>
              <div className="text-[11px] font-semibold text-emerald-50">
                On Track
              </div>
            </div>
          </div>
        </div>
      </section>

      {cheerMessage && (
        <div className="animate-pop rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {cheerMessage}
        </div>
      )}

      {/* Classroom Reading Goals Card */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-500" />
              Classroom Reading Goals: {classroomGoal.challengeTitle}
            </h2>
            <p className="text-xs text-slate-500">
              Per-student targets: {classroomGoal.monthlyBookGoal} books/month •{' '}
              {classroomGoal.weeklyMinuteGoal} mins/week •{' '}
              {classroomGoal.weeklyDaysGoal} days/week
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setGoalForm(classroomGoal);
              setGoalEditorOpen((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer w-fit"
          >
            <Edit2 className="w-3.5 h-3.5" />
            {goalEditorOpen ? 'Close Goal Editor' : 'Set Classroom Goals'}
          </button>
        </div>

        {/* Class Total Books Progress */}
        <div>
          <div className="flex justify-between text-xs font-bold mb-1.5">
            <span className="text-slate-600">
              Class Challenge Progress ({totalClassBooks} /{' '}
              {classroomGoal.classTotalBooksTarget} books)
            </span>
            <span className="text-emerald-600">
              {Math.min(
                100,
                Math.round(
                  (totalClassBooks /
                    Math.max(1, classroomGoal.classTotalBooksTarget)) *
                    100
                )
              )}
              %
            </span>
          </div>
          <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-sky-500 transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (totalClassBooks /
                      Math.max(1, classroomGoal.classTotalBooksTarget)) *
                      100
                  )
                )}%`,
              }}
            />
          </div>
        </div>

        {goalEditorOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateClassroomGoal(
                {
                  monthlyBookGoal: Math.max(1, goalForm.monthlyBookGoal),
                  weeklyMinuteGoal: Math.max(15, goalForm.weeklyMinuteGoal),
                  weeklyDaysGoal: Math.min(
                    7,
                    Math.max(1, goalForm.weeklyDaysGoal)
                  ),
                  classTotalBooksTarget: Math.max(
                    5,
                    goalForm.classTotalBooksTarget
                  ),
                  challengeTitle:
                    goalForm.challengeTitle.trim() || 'Class Reading Challenge',
                },
                applyToStudents
              );
              setGoalEditorOpen(false);
            }}
            className="animate-pop rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                  Classroom Challenge Title
                </label>
                <input
                  type="text"
                  required
                  value={goalForm.challengeTitle}
                  onChange={(e) =>
                    setGoalForm({ ...goalForm, challengeTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                  Monthly Books / Student
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={goalForm.monthlyBookGoal}
                  onChange={(e) =>
                    setGoalForm({
                      ...goalForm,
                      monthlyBookGoal: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                  Weekly Mins / Student
                </label>
                <input
                  type="number"
                  min={15}
                  max={1000}
                  step={5}
                  value={goalForm.weeklyMinuteGoal}
                  onChange={(e) =>
                    setGoalForm({
                      ...goalForm,
                      weeklyMinuteGoal: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                  Class Total Book Target
                </label>
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={goalForm.classTotalBooksTarget}
                  onChange={(e) =>
                    setGoalForm({
                      ...goalForm,
                      classTotalBooksTarget: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={applyToStudents}
                  onChange={(e) => setApplyToStudents(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                Apply these weekly &amp; monthly targets to student dashboards
              </label>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Save Classroom Goals
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Search, Filter & Export */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student name, current book, or genre..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${roster.length})` },
              { id: 'on_track', label: `On Track (${onTrackCount})` },
              {
                id: 'needs_support',
                label: `Needs Support (${roster.length - onTrackCount})`,
              },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === chip.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {chip.label}
            </button>
          ))}

          <button
            type="button"
            onClick={exportClassReportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Class CSV
          </button>
        </div>
      </section>

      {/* Class Reading Progress Table */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Student Reading Progress
          </h2>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
            Click a student for details
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-extrabold text-slate-400 uppercase">
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 px-3">Reading Level</th>
                <th className="py-2.5 px-3">Currently Reading</th>
                <th className="py-2.5 px-3">Monthly Book Goal</th>
                <th className="py-2.5 px-3">Weekly Minutes</th>
                <th className="py-2.5 px-3">Achievements</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRoster.map((st) => {
                const gStyle = GENRE_STYLES[st.favoriteGenre];
                const bookPct = Math.min(
                  100,
                  Math.round((st.booksCompleted / st.monthlyGoal) * 100)
                );
                const minPct = Math.min(
                  100,
                  Math.round((st.weeklyMinutes / st.weeklyGoal) * 100)
                );

                return (
                  <tr
                    key={st.id}
                    className="hover:bg-amber-50/40 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{st.avatarEmoji}</span>
                        <div>
                          <div className="font-bold text-slate-800">
                            {st.name}
                          </div>
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${gStyle.bg} ${gStyle.text}`}
                          >
                            {st.favoriteGenre}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 min-w-[140px]">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-extrabold">
                        Lv.{st.level} • {st.levelTitle}
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${st.levelProgressPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">
                          {st.xp} XP
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-xs font-bold text-slate-700 max-w-[180px] truncate">
                        {st.currentBook}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {st.pagesRead.toLocaleString()} pages total
                      </div>
                    </td>

                    <td className="py-3 px-3 min-w-[140px]">
                      <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                        <span>
                          {st.booksCompleted}/{st.monthlyGoal} books
                        </span>
                        <span>{bookPct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"
                          style={{ width: `${bookPct}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3 min-w-[140px]">
                      <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                        <span>
                          {st.weeklyMinutes}/{st.weeklyGoal}m
                        </span>
                        <span
                          className={
                            st.onTrack ? 'text-emerald-600' : 'text-amber-600'
                          }
                        >
                          {minPct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            st.onTrack
                              ? 'bg-gradient-to-r from-sky-400 to-indigo-500'
                              : 'bg-amber-400'
                          }`}
                          style={{ width: `${minPct}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 flex-wrap max-w-[180px]">
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-orange-600 mr-1">
                          <Flame className="w-3.5 h-3.5" />
                          {st.streakDays}d
                        </span>
                        {st.achievements.map((ach) => (
                          <span
                            key={ach.name}
                            title={ach.name}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-900"
                          >
                            {ach.emoji}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(st.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Student Progress Drawer */}
      {selectedStudent && (
        <section className="animate-pop quest-card rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{selectedStudent.avatarEmoji}</span>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-800">
                  {selectedStudent.name} — Detailed Progress
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  Lv.{selectedStudent.level} {selectedStudent.levelTitle} •
                  Currently reading: {selectedStudent.currentBook} •{' '}
                  {selectedStudent.xp} XP
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSendCheer(selectedStudent.name)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send Encouragement
              </button>
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="p-2 rounded-xl bg-white text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white p-3.5 border border-emerald-100">
              <div className="text-[11px] font-bold text-slate-400">
                Books Finished
              </div>
              <div className="font-display text-xl font-bold text-emerald-700">
                {selectedStudent.booksCompleted} / {selectedStudent.monthlyGoal}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-3.5 border border-emerald-100">
              <div className="text-[11px] font-bold text-slate-400">
                Weekly Minutes
              </div>
              <div className="font-display text-xl font-bold text-sky-600">
                {selectedStudent.weeklyMinutes} / {selectedStudent.weeklyGoal}m
              </div>
            </div>
            <div className="rounded-2xl bg-white p-3.5 border border-emerald-100">
              <div className="text-[11px] font-bold text-slate-400">
                Total Pages
              </div>
              <div className="font-display text-xl font-bold text-indigo-600">
                {selectedStudent.pagesRead.toLocaleString()}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-3.5 border border-emerald-100">
              <div className="text-[11px] font-bold text-slate-400">
                Status
              </div>
              <div
                className={`font-display text-base font-bold mt-0.5 ${
                  selectedStudent.onTrack
                    ? 'text-emerald-600'
                    : 'text-amber-600'
                }`}
              >
                {selectedStudent.onTrack
                  ? '✓ On Track'
                  : '⚡ Needs Encouragement'}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-emerald-200/70">
            <div className="text-xs font-bold text-slate-600 mb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              Earned Achievements ({selectedStudent.achievements.length})
            </div>
            {selectedStudent.achievements.length === 0 ? (
              <p className="text-xs text-slate-400">
                No badges unlocked yet—working toward First Book!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedStudent.achievements.map((ach) => (
                  <span
                    key={ach.name}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-amber-200 text-xs font-bold text-slate-700 shadow-2xs"
                  >
                    <span>{ach.emoji}</span>
                    <span>{ach.name}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Recent Student Reflections */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-sky-500" />
            Recent Student Reading Notes
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            Live reading logs
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {logs
            .filter((l) => l.note.trim())
            .slice(0, 4)
            .map((entry) => {
              const book = books.find((b) => b.id === entry.bookId);
              return (
                <div
                  key={entry.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                      {studentProfile.name} • {book?.title ?? 'Book'}
                    </span>
                    <span className="text-slate-400">{entry.date}</span>
                  </div>
                  <p className="text-xs text-slate-600 italic">
                    &ldquo;{entry.note}&rdquo;
                  </p>
                </div>
              );
            })}
        </div>
      </section>

      {/* Weekly & Monthly Classroom Reading Reports */}
      <ReadingReportsView
        title={`${account.grade ?? 'Classroom'} Reading Reports & Analytics`}
        subtitle={`Weekly & monthly charts for ${account.school}`}
        profile={studentProfile}
        books={books}
        logs={logs}
      />
    </div>
  );
}
