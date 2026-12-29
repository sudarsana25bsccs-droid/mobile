import { useState } from 'react';
import { Award, Crown, Flame, Medal, Trophy, Users } from 'lucide-react';
import { CLASSMATES, GENRE_STYLES } from '../data/mockData';
import type { BadgeInfo, StudentProfile } from '../types';
import { AnimatedBadgeCard } from './AnimatedBadgeCard';

interface BadgesAndClassProps {
  badges: BadgeInfo[];
  profile: StudentProfile;
  userXp: number;
  userCompletedCount: number;
}

type LeaderboardSort = 'xp' | 'books' | 'achievements';

export function BadgesAndClass({
  badges,
  profile,
  userXp,
  userCompletedCount,
}: BadgesAndClassProps) {
  const [sortBy, setSortBy] = useState<LeaderboardSort>('xp');

  const userUnlockedAchievements = badges
    .filter((b) => b.unlocked)
    .map((b) => ({ emoji: b.emoji, name: b.name }));

  const allStudents = [
    ...CLASSMATES.map((c) => ({
      ...c,
      achievements: c.achievements ?? [],
      streakDays: c.streakDays ?? 1,
      isUser: false,
    })),
    {
      id: 'you',
      name: `${profile.name} (You)`,
      avatarEmoji: profile.avatarEmoji,
      booksCompleted: userCompletedCount,
      xp: userXp,
      favoriteGenre: 'Sci-Fi' as const,
      streakDays: 3,
      achievements: userUnlockedAchievements,
      isUser: true,
    },
  ];

  const leaderboard = [...allStudents].sort((a, b) => {
    if (sortBy === 'books') return b.booksCompleted - a.booksCompleted;
    if (sortBy === 'achievements')
      return b.achievements.length - a.achievements.length;
    return b.xp - a.xp;
  });

  const topThree = leaderboard.slice(0, 3);

  return (
    <div className="space-y-6 animate-pop">
      {/* Badges Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-500" />
              Quest Badges
            </h2>
            <p className="text-sm text-slate-500">
              Complete reading milestones to unlock colorful animated badges!
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
            {badges.filter((b) => b.unlocked).length} / {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <AnimatedBadgeCard key={badge.id} badge={badge} />
          ))}
        </div>
      </section>

      {/* Student Leaderboard Showing Reading Achievements */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              {profile.grade} Student Reading Leaderboard
            </h2>
            <p className="text-xs text-slate-500">
              Celebrating student reading achievements, badges, and milestones at{' '}
              {profile.school}
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-amber-50 p-1 rounded-2xl border border-amber-100 w-fit">
            {(
              [
                { id: 'xp', label: 'Quest XP' },
                { id: 'books', label: 'Books Read' },
                { id: 'achievements', label: 'Achievements' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSortBy(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  sortBy === tab.id
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Top 3 Achievement Podium */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {topThree.map((entry, idx) => {
            const podiumStyles = [
              'from-amber-50 via-yellow-50 to-orange-50 border-amber-300',
              'from-slate-50 via-gray-50 to-slate-100 border-slate-300',
              'from-orange-50 via-amber-50/50 to-rose-50 border-orange-200',
            ][idx];
            const rankBadges = [
              { icon: Crown, label: '1st Place', color: 'bg-amber-400 text-white' },
              { icon: Trophy, label: '2nd Place', color: 'bg-slate-400 text-white' },
              { icon: Medal, label: '3rd Place', color: 'bg-orange-400 text-white' },
            ][idx];
            const RankIcon = rankBadges.icon;

            return (
              <div
                key={entry.id}
                className={`rounded-2xl bg-gradient-to-br ${podiumStyles} border p-4 flex flex-col justify-between gap-3`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${rankBadges.color}`}
                  >
                    <RankIcon className="w-3 h-3" />
                    {rankBadges.label}
                  </span>
                  <span className="font-display font-bold text-sm text-indigo-600">
                    {entry.xp} XP
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-3xl">{entry.avatarEmoji}</span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-slate-800 truncate">
                      {entry.name}
                    </div>
                    <div className="text-xs font-semibold text-slate-500">
                      {entry.booksCompleted} books • {entry.achievements.length}{' '}
                      badges
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {entry.achievements.length === 0 ? (
                    <span className="text-[11px] text-slate-400">
                      Working on first badge
                    </span>
                  ) : (
                    entry.achievements.map((ach) => (
                      <span
                        key={ach.name}
                        title={ach.name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 border border-amber-200/70 text-[10px] font-bold text-slate-700"
                      >
                        <span>{ach.emoji}</span>
                        <span>{ach.name}</span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Ranked Leaderboard with Achievements */}
        <div className="space-y-2.5">
          {leaderboard.map((entry, idx) => {
            const gStyle = GENRE_STYLES[entry.favoriteGenre];
            return (
              <div
                key={entry.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                  entry.isUser
                    ? 'bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-indigo-200 shadow-xs'
                    : 'bg-slate-50/60 border-slate-100'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                      idx === 0
                        ? 'bg-amber-400 text-white'
                        : idx === 1
                          ? 'bg-slate-300 text-slate-700'
                          : idx === 2
                            ? 'bg-orange-300 text-white'
                            : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {idx === 0 ? <Crown className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className="text-2xl">{entry.avatarEmoji}</span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-800 truncate">
                      {entry.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${gStyle.bg} ${gStyle.text}`}
                      >
                        {entry.favoriteGenre}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {entry.booksCompleted} books
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-orange-600">
                        <Flame className="w-3 h-3" />
                        {entry.streakDays}d
                      </span>
                    </div>
                  </div>
                </div>

                {/* Earned Achievements + XP */}
                <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
                  <div className="flex items-center gap-1 flex-wrap">
                    {entry.achievements.map((ach) => (
                      <span
                        key={ach.name}
                        title={ach.name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[10px] font-bold text-slate-700 shadow-2xs"
                      >
                        <span>{ach.emoji}</span>
                        <span className="hidden md:inline">{ach.name}</span>
                      </span>
                    ))}
                  </div>
                  <div className="text-right shrink-0 pl-2">
                    <div className="font-display font-bold text-indigo-600">
                      {entry.xp} XP
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400">
                      {entry.achievements.length} badges
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
