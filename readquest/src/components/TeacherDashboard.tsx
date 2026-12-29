import { BookOpen, GraduationCap, MessageSquareQuote, Users } from 'lucide-react';
import { CLASSMATES, GENRE_STYLES } from '../data/mockData';
import type { AuthAccount, Book, ReadingLogEntry, StudentProfile } from '../types';

interface TeacherDashboardProps {
  account: AuthAccount;
  studentProfile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
  studentStats: {
    completedCount: number;
    totalPages: number;
    totalXp: number;
    streak: number;
  };
}

export function TeacherDashboard({
  account,
  studentProfile,
  books,
  logs,
  studentStats,
}: TeacherDashboardProps) {
  const students = [
    {
      id: 'stu-active',
      name: studentProfile.name,
      avatarEmoji: studentProfile.avatarEmoji,
      booksCompleted: studentStats.completedCount,
      xp: studentStats.totalXp,
      favoriteGenre: 'Sci-Fi' as const,
      streak: `${studentStats.streak}d`,
    },
    ...CLASSMATES.map((c, idx) => ({
      ...c,
      streak: `${4 - idx}d`,
    })),
  ].sort((a, b) => b.xp - a.xp);

  const totalClassBooks = students.reduce((s, st) => s + st.booksCompleted, 0);

  return (
    <div className="space-y-6 animate-pop">
      {/* Teacher Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-500 to-sky-500 p-6 sm:p-8 text-white shadow-xl shadow-emerald-500/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5" />
              Teacher Portal • {account.grade ?? 'Grade 5'}{' '}
              {account.classroom ? `(${account.classroom})` : ''}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              Welcome, {account.name} 🍎
            </h1>
            <p className="text-emerald-50 text-sm mt-1">
              {account.school} — Track your classroom&apos;s reading momentum
              and reflections.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-4 text-center">
              <div className="font-display text-2xl font-bold">
                {students.length}
              </div>
              <div className="text-xs font-semibold text-emerald-50">
                Active Readers
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-4 text-center">
              <div className="font-display text-2xl font-bold">
                {totalClassBooks}
              </div>
              <div className="text-xs font-semibold text-emerald-50">
                Books Finished
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Class Roster Progress */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Classroom Reading Roster
          </h2>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
            Sorted by XP
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase">
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 px-3">Favorite Genre</th>
                <th className="py-2.5 px-3">Books Done</th>
                <th className="py-2.5 px-3">Streak</th>
                <th className="py-2.5 pl-3 text-right">Quest XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {students.map((st) => {
                const gStyle = GENRE_STYLES[st.favoriteGenre];
                return (
                  <tr key={st.id} className="hover:bg-amber-50/40">
                    <td className="py-3 pr-4 font-bold text-slate-800 flex items-center gap-2.5">
                      <span className="text-xl">{st.avatarEmoji}</span>
                      <span>{st.name}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${gStyle.bg} ${gStyle.text}`}
                      >
                        {st.favoriteGenre}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      {st.booksCompleted}
                    </td>
                    <td className="py-3 px-3 font-semibold text-orange-600">
                      🔥 {st.streak}
                    </td>
                    <td className="py-3 pl-3 text-right font-display font-bold text-emerald-600">
                      {st.xp} XP
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Student Reflections */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
          <MessageSquareQuote className="w-5 h-5 text-sky-500" />
          Recent Student Reading Notes
        </h2>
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
    </div>
  );
}
