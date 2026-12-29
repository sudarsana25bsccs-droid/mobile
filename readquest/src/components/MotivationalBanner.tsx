import { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface MotivationalBannerProps {
  studentName: string;
  streak: number;
  completedCount: number;
  monthlyBookGoal: number;
}

const READING_QUOTES = [
  {
    emoji: '🚀',
    title: 'Every page is a new adventure!',
    message:
      'Opening a book is like stepping onto a rocket ship—you never know what amazing worlds you will explore today!',
    gradient: 'from-amber-400 via-orange-400 to-rose-400',
  },
  {
    emoji: '🌟',
    title: 'Small steps build big readers!',
    message:
      'Even 15 minutes of reading today grows your imagination, boosts your vocabulary, and brings you closer to your next badge!',
    gradient: 'from-indigo-500 via-purple-500 to-pink-500',
  },
  {
    emoji: '🦉',
    title: 'Curiosity is your superpower!',
    message:
      'The more books you read, the more mysteries you solve, stories you discover, and ideas you collect!',
    gradient: 'from-emerald-500 via-teal-400 to-sky-500',
  },
  {
    emoji: '📚',
    title: 'One more chapter before you know it!',
    message:
      'Great readers aren’t born overnight—they’re made one exciting chapter at a time. Keep turning those pages!',
    gradient: 'from-fuchsia-500 via-pink-500 to-amber-400',
  },
];

export function MotivationalBanner({
  studentName,
  streak,
  completedCount,
  monthlyBookGoal,
}: MotivationalBannerProps) {
  const firstName = studentName.split(' ')[0] || 'Reader';

  // Personalized cheer based on current progress
  const smartCheer =
    completedCount >= monthlyBookGoal
      ? {
          emoji: '🎉',
          title: `Way to go, ${firstName}! You crushed your monthly goal!`,
          message: `You've finished ${completedCount} books already—pick a new favorite from the library and keep your quest rolling!`,
          gradient: 'from-emerald-500 via-teal-500 to-sky-500',
        }
      : streak >= 3
        ? {
            emoji: '🔥',
            title: `${streak}-day reading streak, ${firstName}! Keep the fire glowing!`,
            message: `You're on a roll! Just ${monthlyBookGoal - completedCount} more book${monthlyBookGoal - completedCount === 1 ? '' : 's'} to reach your monthly target.`,
            gradient: 'from-orange-500 via-rose-500 to-pink-500',
          }
        : null;

  const slides = smartCheer
    ? [smartCheer, ...READING_QUOTES]
    : READING_QUOTES;

  const [index, setIndex] = useState(0);
  const current = slides[index % slides.length];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${current.gradient} p-4 sm:p-5 text-white shadow-lg shadow-amber-500/10`}
    >
      <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/15 blur-xl" />
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-2xl shrink-0 shadow-inner animate-float">
            {current.emoji}
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-white/85">
              <Sparkles className="w-3 h-3 text-amber-200" />
              <span>Daily Reading Boost</span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/90 mt-0.5">
              {current.message}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
          title="Show another motivational message"
          className="self-end sm:self-center shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-xs text-xs font-bold text-white transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Next Cheer</span>
        </button>
      </div>
    </div>
  );
}
