import { Award, Crown, Users } from 'lucide-react';
import { CLASSMATES, GENRE_STYLES } from '../data/mockData';
import type { BadgeInfo, StudentProfile } from '../types';
import { AnimatedBadgeCard } from './AnimatedBadgeCard';

interface BadgesAndClassProps {
  badges: BadgeInfo[];
  profile: StudentProfile;
  userXp: number;
  userCompletedCount: number;
}

export function BadgesAndClass({
  badges,
  profile,
  userXp,
  userCompletedCount,
}: BadgesAndClassProps) {
  const leaderboard = [
    ...CLASSMATES,
    {
      id: 'you',
      name: `${profile.name} (You)`,
      avatarEmoji: profile.avatarEmoji,
      booksCompleted: userCompletedCount,
      xp: userXp,
      favoriteGenre: 'Sci-Fi' as const,
      isUser: true,
    },
  ].sort((a, b) => b.xp - a.xp);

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
              Complete reading milestones to unlock colorful badges!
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

      {/* Class Leaderboard */}
      <section className="quest-card rounded-3xl bg-white border border-amber-100 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              {profile.grade} Reading Quest Board
            </h2>
            <p className="text-xs text-slate-500">
              Friendly class progress — every logged page earns XP!
            </p>
          </div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full w-fit">
            {profile.school}
          </span>
        </div>

        <div className="space-y-2.5">
          {leaderboard.map((entry, idx) => {
            const isUser = 'isUser' in entry && entry.isUser;
            const gStyle = GENRE_STYLES[entry.favoriteGenre];
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                  isUser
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
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${gStyle.bg} ${gStyle.text}`}
                      >
                        {entry.favoriteGenre}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {entry.booksCompleted} books
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-display font-bold text-indigo-600">
                    {entry.xp} XP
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
