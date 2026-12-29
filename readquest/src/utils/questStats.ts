import type { BadgeInfo, Book, Genre, ReadingLogEntry } from '../types';

const LEVEL_TITLES = [
  'Page Sprout',
  'Story Seeker',
  'Chapter Explorer',
  'Book Pathfinder',
  'Quest Champion',
  'Library Legend',
];

export function computeQuestStats(books: Book[], logs: ReadingLogEntry[]) {
  const completedBooks = books.filter((b) => b.status === 'completed');
  const readingBooks = books.filter((b) => b.status === 'reading');

  const totalPages = books.reduce((sum, b) => sum + b.pagesRead, 0);
  const totalMinutes = logs.reduce((sum, l) => sum + l.minutes, 0);
  const totalXp =
    logs.reduce((sum, l) => sum + l.xpEarned, 0) + completedBooks.length * 100;

  const xpPerLevel = 250;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentLevelXp = totalXp % xpPerLevel;
  const levelProgressPct = Math.round((currentLevelXp / xpPerLevel) * 100);
  const levelTitle =
    LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  // Compute current streak (consecutive days ending today or yesterday)
  const logDates = new Set(logs.map((l) => l.date));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (logDates.has(key)) {
      streak++;
    } else if (i === 0) {
      // Allow streak to continue if user hasn't logged yet today
      continue;
    } else {
      break;
    }
  }

  // Weekly minutes (last 7 days)
  const weeklyDays: { label: string; date: string; minutes: number }[] = [];
  let weeklyMinutes = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const mins = logs
      .filter((l) => l.date === key)
      .reduce((s, l) => s + l.minutes, 0);
    weeklyMinutes += mins;
    weeklyDays.push({ label: dayLabel, date: key, minutes: mins });
  }

  // Genre breakdown across active + completed books
  const genreCounts: Partial<Record<Genre, number>> = {};
  const activeBooks = books.filter((b) => b.status !== 'wishlist');
  for (const b of activeBooks) {
    genreCounts[b.genre] = (genreCounts[b.genre] ?? 0) + 1;
  }
  const uniqueGenres = Object.keys(genreCounts).length;

  // Dynamic Badges
  const notesCount = logs.filter((l) => l.note.trim().length > 0).length;
  const badges: BadgeInfo[] = [
    {
      id: 'first-book',
      name: 'First Chapter',
      description: 'Finish your first library book',
      emoji: '📖',
      gradient: 'from-amber-400 to-orange-500',
      unlocked: completedBooks.length >= 1,
      progressLabel: `${Math.min(completedBooks.length, 1)}/1 book`,
      progressPct: Math.min(100, (completedBooks.length / 1) * 100),
    },
    {
      id: 'story-trio-3',
      name: 'Story Trio',
      description: 'Complete 3 books on your reading quest',
      emoji: '🌟',
      gradient: 'from-yellow-400 to-amber-500',
      unlocked: completedBooks.length >= 3,
      progressLabel: `${Math.min(completedBooks.length, 3)}/3 books`,
      progressPct: Math.min(100, Math.round((completedBooks.length / 3) * 100)),
    },
    {
      id: 'bookworm-5',
      name: 'Bookworm',
      description: 'Complete 5 books this term',
      emoji: '🐛',
      gradient: 'from-emerald-500 to-teal-500',
      unlocked: completedBooks.length >= 5,
      progressLabel: `${Math.min(completedBooks.length, 5)}/5 books`,
      progressPct: Math.min(100, (completedBooks.length / 5) * 100),
    },
    {
      id: 'champion-10',
      name: 'Reading Champion',
      description: 'Complete 10 books in your library log',
      emoji: '🏆',
      gradient: 'from-indigo-500 to-sky-500',
      unlocked: completedBooks.length >= 10,
      progressLabel: `${Math.min(completedBooks.length, 10)}/10 books`,
      progressPct: Math.min(100, Math.round((completedBooks.length / 10) * 100)),
    },
    {
      id: 'legend-20',
      name: 'Library Legend',
      description: 'Complete 20 books — ultimate milestone!',
      emoji: '👑',
      gradient: 'from-purple-600 to-pink-500',
      unlocked: completedBooks.length >= 20,
      progressLabel: `${Math.min(completedBooks.length, 20)}/20 books`,
      progressPct: Math.min(100, Math.round((completedBooks.length / 20) * 100)),
    },
    {
      id: 'streak-5',
      name: '5-Day Streak',
      description: 'Read 5 days in a row',
      emoji: '🔥',
      gradient: 'from-rose-500 to-pink-500',
      unlocked: streak >= 5,
      progressLabel: `${Math.min(streak, 5)}/5 days`,
      progressPct: Math.min(100, (streak / 5) * 100),
    },
    {
      id: 'genre-hopper',
      name: 'Genre Hopper',
      description: 'Explore 4 different book genres',
      emoji: '🌈',
      gradient: 'from-indigo-500 to-purple-500',
      unlocked: uniqueGenres >= 4,
      progressLabel: `${Math.min(uniqueGenres, 4)}/4 genres`,
      progressPct: Math.min(100, (uniqueGenres / 4) * 100),
    },
    {
      id: 'page-turner',
      name: 'Page Turner',
      description: 'Read 1,000 total pages',
      emoji: '⚡',
      gradient: 'from-sky-500 to-cyan-500',
      unlocked: totalPages >= 1000,
      progressLabel: `${Math.min(totalPages, 1000)}/1,000 pages`,
      progressPct: Math.min(100, Math.round((totalPages / 1000) * 100)),
    },
    {
      id: 'story-critic',
      name: 'Thoughtful Critic',
      description: 'Write 5 reading reflections',
      emoji: '✍️',
      gradient: 'from-fuchsia-500 to-rose-500',
      unlocked: notesCount >= 5,
      progressLabel: `${Math.min(notesCount, 5)}/5 notes`,
      progressPct: Math.min(100, (notesCount / 5) * 100),
    },
  ];

  return {
    completedCount: completedBooks.length,
    readingCount: readingBooks.length,
    totalPages,
    totalMinutes,
    totalXp,
    level,
    levelTitle,
    currentLevelXp,
    xpPerLevel,
    levelProgressPct,
    streak,
    weeklyDays,
    weeklyMinutes,
    genreCounts,
    uniqueGenres,
    badges,
    unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
  };
}
