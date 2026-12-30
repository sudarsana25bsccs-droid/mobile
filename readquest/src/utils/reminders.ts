import type {
  AppNotification,
  Book,
  LibraryCatalogBook,
  ReadingLogEntry,
  StudentProfile,
  UserRole,
} from '../types';

function diffInDays(targetDateStr: string, todayStr: string): number {
  const t = new Date(`${targetDateStr}T00:00:00`).getTime();
  const c = new Date(`${todayStr}T00:00:00`).getTime();
  return Math.round((t - c) / 86400000);
}

export function computeNotifications(params: {
  role: UserRole;
  profile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
  catalog: LibraryCatalogBook[];
  weeklyMinutes: number;
  weeklyActiveDays: number;
  completedCount: number;
  monthlyPages: number;
  streak: number;
}): AppNotification[] {
  const {
    role,
    profile,
    books,
    logs,
    catalog,
    weeklyMinutes,
    weeklyActiveDays,
    completedCount,
    monthlyPages,
    streak,
  } = params;

  const list: AppNotification[] = [];
  const todayStr = new Date().toISOString().slice(0, 10);

  if (role === 'student') {
    // 1. Book Return Reminders (borrowed / currently reading books with dueDate)
    for (const book of books) {
      if (book.status !== 'reading') continue;
      const due =
        book.dueDate ??
        (() => {
          const base = book.startedAt
            ? new Date(`${book.startedAt}T00:00:00`)
            : new Date();
          base.setDate(base.getDate() + 14);
          return base.toISOString().slice(0, 10);
        })();

      const daysLeft = diffInDays(due, todayStr);
      if (daysLeft < 0) {
        list.push({
          id: `ret-overdue-${book.id}`,
          category: 'return',
          severity: 'urgent',
          title: `Overdue: "${book.title}"`,
          message: `Was due ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? '' : 's'} ago (${due}). Return or renew soon!`,
          actionLabel: 'Renew +7d',
          bookId: book.id,
        });
      } else if (daysLeft === 0) {
        list.push({
          id: `ret-today-${book.id}`,
          category: 'return',
          severity: 'urgent',
          title: `Due Today: "${book.title}"`,
          message: `Please return this library book today (${due}) or renew it for another week.`,
          actionLabel: 'Renew +7d',
          bookId: book.id,
        });
      } else if (daysLeft <= 3) {
        list.push({
          id: `ret-soon-${book.id}`,
          category: 'return',
          severity: 'warning',
          title: `Return Reminder: "${book.title}"`,
          message: `Due back in ${daysLeft} day${daysLeft === 1 ? '' : 's'} (${due}).`,
          actionLabel: 'Renew +7d',
          bookId: book.id,
        });
      }
    }

    // 2. Reading Goal Reminders
    const hasLoggedToday = logs.some((l) => l.date === todayStr);
    if (!hasLoggedToday) {
      list.push({
        id: 'goal-daily-streak',
        category: 'goal',
        severity: streak > 0 ? 'warning' : 'info',
        title:
          streak > 0
            ? `Keep your ${streak}-day streak alive!`
            : 'Start today’s reading quest!',
        message:
          'You haven’t logged a reading session today. Even 15 minutes counts toward your weekly goal!',
        actionLabel: 'Log Reading',
      });
    }

    const minsLeft = Math.max(0, profile.weeklyMinuteGoal - weeklyMinutes);
    if (minsLeft > 0) {
      list.push({
        id: 'goal-weekly-mins',
        category: 'goal',
        severity: 'info',
        title: 'Weekly Reading Goal Reminder',
        message: `${minsLeft} minutes left to hit your ${profile.weeklyMinuteGoal}m weekly goal (${weeklyActiveDays}/${profile.weeklyDaysGoal ?? 5} active days).`,
        actionLabel: 'Log Reading',
      });
    } else {
      list.push({
        id: 'goal-weekly-done',
        category: 'goal',
        severity: 'success',
        title: 'Weekly Minute Goal Achieved!',
        message: `Awesome job! You reached ${weeklyMinutes}/${profile.weeklyMinuteGoal} minutes this week.`,
      });
    }

    const booksLeft = Math.max(0, profile.monthlyBookGoal - completedCount);
    if (booksLeft > 0) {
      list.push({
        id: 'goal-monthly-books',
        category: 'goal',
        severity: 'info',
        title: 'Monthly Book Goal Progress',
        message: `${booksLeft} more book${booksLeft === 1 ? '' : 's'} to finish your monthly goal of ${profile.monthlyBookGoal} books (${monthlyPages} pages logged this month).`,
      });
    }
  } else if (role === 'library') {
    const checkedOut = catalog.filter((c) => !c.available);
    if (checkedOut.length > 0) {
      list.push({
        id: 'lib-returns-pending',
        category: 'return',
        severity: 'warning',
        title: `${checkedOut.length} Library Books Checked Out`,
        message: `Pending returns include ${checkedOut
          .slice(0, 2)
          .map((c) => `"${c.title}"`)
          .join(', ')}.`,
      });
    }
    list.push({
      id: 'lib-goal-update',
      category: 'goal',
      severity: 'info',
      title: 'School Reading Activity Reminder',
      message: `${logs.length} student reading sessions logged. Review popular titles in Activity & Reviews.`,
    });
  } else if (role === 'teacher') {
    const minsLeft = Math.max(0, profile.weeklyMinuteGoal - weeklyMinutes);
    list.push({
      id: 'teach-goal-check',
      category: 'goal',
      severity: minsLeft > 0 ? 'info' : 'success',
      title: 'Classroom Weekly Goal Check-in',
      message: `${profile.name} has logged ${weeklyMinutes}/${profile.weeklyMinuteGoal} weekly minutes. Check Needs Support students in your roster.`,
    });
  }

  return list;
}
