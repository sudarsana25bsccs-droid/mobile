import { Lock, Sparkles } from 'lucide-react';
import type { BadgeInfo } from '../types';

interface AnimatedBadgeCardProps {
  badge: BadgeInfo;
  compact?: boolean;
}

export function AnimatedBadgeCard({
  badge,
  compact = false,
}: AnimatedBadgeCardProps) {
  return (
    <div
      className={`group relative overflow-hidden quest-card rounded-3xl border transition-all duration-300 ${
        compact ? 'p-4' : 'p-5'
      } ${
        badge.unlocked
          ? 'bg-white border-amber-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/15'
          : 'bg-slate-50/85 border-slate-200 opacity-85'
      }`}
    >
      {/* Soft gradient halo for unlocked badges */}
      {badge.unlocked && (
        <div
          className={`pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gradient-to-br ${badge.gradient} opacity-10 blur-xl group-hover:opacity-25 transition-opacity`}
        />
      )}

      <div className="relative z-10 flex items-start gap-3.5">
        {/* Animated Emblem */}
        <div className="relative shrink-0">
          <div
            className={`relative overflow-hidden flex items-center justify-center rounded-2xl shadow-md transition-transform ${
              compact ? 'w-12 h-12 text-2xl' : 'w-14 h-14 text-3xl'
            } ${
              badge.unlocked
                ? `bg-gradient-to-br ${badge.gradient} text-white badge-emblem-unlocked`
                : 'bg-slate-200 text-slate-400 grayscale'
            }`}
          >
            {/* Shimmer sweep */}
            {badge.unlocked && (
              <div className="pointer-events-none absolute inset-y-0 w-1/2 bg-white/35 blur-[1px] badge-shimmer-sweep" />
            )}
            <span className="relative z-10 drop-shadow-xs">{badge.emoji}</span>
          </div>

          {badge.unlocked && (
            <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-300 absolute -top-1.5 -right-1.5 badge-sparkle" />
          )}
        </div>

        {/* Badge Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-slate-800 truncate">
              {badge.name}
            </h3>
            {badge.unlocked ? (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                Earned!
              </span>
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
            {badge.description}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative z-10 mt-3.5">
        <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
          <span>Milestone</span>
          <span>{badge.progressLabel}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              badge.unlocked
                ? `bg-gradient-to-r ${badge.gradient}`
                : 'bg-slate-300'
            }`}
            style={{ width: `${badge.progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
