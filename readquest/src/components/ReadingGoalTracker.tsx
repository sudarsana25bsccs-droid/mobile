import { useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Edit2,
  Flame,
  Target,
} from 'lucide-react';
import type { StudentProfile } from '../types';

interface ReadingGoalTrackerProps {
  profile: StudentProfile;
  weeklyMinutes: number;
  weeklyActiveDays: number;
  weeklyDays: { label: string; date: string; minutes: number }[];
  completedCount: number;
  monthlyPages: number;
  onUpdateGoals: (goals: {
    weeklyMinuteGoal: number;
    weeklyDaysGoal: number;
    monthlyBookGoal: number;
    monthlyPageGoal: number;
  }) => void;
  onQuickLog: () => void;
}

export function ReadingGoalTracker({
  profile,
  weeklyMinutes,
  weeklyActiveDays,
  weeklyDays,
  completedCount,
  monthlyPages,
  onUpdateGoals,
  onQuickLog,
}: ReadingGoalTrackerProps) {
  const weeklyDaysGoal = profile.weeklyDaysGoal ?? 5;
  const monthlyPageGoal = profile.monthlyPageGoal ?? 500;

  const [editing, setEditing] = useState(false);
  const [wMins, setWMins] = useState(profile.weeklyMinuteGoal);
  const [wDays, setWDays] = useState(weeklyDaysGoal);
  const [mBooks, setMBooks] = useState(profile.monthlyBookGoal);
  const [mPages, setMPages] = useState(monthlyPageGoal);

  const weeklyMinPct = Math.min(
    100,
    Math.round((weeklyMinutes / Math.max(1, profile.weeklyMinuteGoal)) * 100)
  );
  const weeklyDaysPct = Math.min(
    100,
    Math.round((weeklyActiveDays / Math.max(1, weeklyDaysGoal)) * 100)
  );
  const monthlyBookPct = Math.min(
    100,
    Math.round((completedCount / Math.max(1, profile.monthlyBookGoal)) * 100)
  );
  const monthlyPagePct = Math.min(
    100,
    Math.round((monthlyPages / Math.max(1, monthlyPageGoal)) * 100)
  );

  const minsRemaining = Math.max(0, profile.weeklyMinuteGoal - weeklyMinutes);
  const pagesRemaining = Math.max(0, monthlyPageGoal - monthlyPages);

  const now = new Date();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const daysLeftInMonth = Math.max(1, daysInMonth - now.getDate() + 1);
  const dailyPagesPace = Math.ceil(pagesRemaining / daysLeftInMonth);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onUpdateGoals({
      weeklyMinuteGoal: Math.max(15, wMins),
      weeklyDaysGoal: Math.min(7, Math.max(1, wDays)),
      monthlyBookGoal: Math.max(1, mBooks),
      monthlyPageGoal: Math.max(20, mPages),
    });
    setEditing(false);
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-500" />
            <span>Reading Goal Tracker</span>
          </h2>
          <p className="text-xs text-slate-500">
            Stay on track with your weekly and monthly reading milestones!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setWMins(profile.weeklyMinuteGoal);
              setWDays(weeklyDaysGoal);
              setMBooks(profile.monthlyBookGoal);
              setMPages(monthlyPageGoal);
              setEditing((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-200 text-xs font-bold text-slate-700 cursor-pointer transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5 text-indigo-500" />
            {editing ? 'Close Editor' : 'Customize Goals'}
          </button>
          <button
            type="button"
            onClick={onQuickLog}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition-colors"
          >
            + Log Progress
          </button>
        </div>
      </div>

      {/* Inline Goal Editor */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="animate-pop quest-card rounded-3xl bg-indigo-50/70 border border-indigo-200 p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-bold text-indigo-900 mb-1">
              Weekly Minutes Goal
            </label>
            <input
              type="number"
              min={15}
              max={1500}
              step={5}
              value={wMins}
              onChange={(e) => setWMins(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-indigo-900 mb-1">
              Weekly Active Days (1–7)
            </label>
            <input
              type="number"
              min={1}
              max={7}
              value={wDays}
              onChange={(e) => setWDays(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-indigo-900 mb-1">
              Monthly Books Goal
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={mBooks}
              onChange={(e) => setMBooks(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-indigo-900 mb-1">
              Monthly Pages Goal
            </label>
            <input
              type="number"
              min={20}
              max={5000}
              step={25}
              value={mPages}
              onChange={(e) => setMPages(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-sm font-bold"
            />
          </div>
          <button
            type="submit"
            className="col-span-2 lg:col-span-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Save Goals
          </button>
        </form>
      )}

      {/* Weekly & Monthly Goal Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Goal Card */}
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-800">
                  Weekly Reading Goals
                </h3>
                <p className="text-xs text-slate-500">
                  Last 7 days • {minsRemaining === 0 ? 'Target reached!' : `${minsRemaining} mins to go`}
                </p>
              </div>
            </div>
            {weeklyMinPct >= 100 && weeklyDaysPct >= 100 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Weekly Complete!
              </span>
            )}
          </div>

          {/* Minutes Progress */}
          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="text-slate-600">Reading Minutes</span>
              <span className="text-sky-600">
                {weeklyMinutes} / {profile.weeklyMinuteGoal} min ({weeklyMinPct}%)
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 transition-all duration-500"
                style={{ width: `${weeklyMinPct}%` }}
              />
            </div>
          </div>

          {/* Active Days Check-in */}
          <div className="pt-1">
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-600 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                Active Days This Week
              </span>
              <span className="text-orange-600">
                {weeklyActiveDays} / {weeklyDaysGoal} days
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {weeklyDays.map((day) => {
                const done = day.minutes > 0;
                return (
                  <div
                    key={day.date}
                    title={`${day.label}: ${day.minutes} mins`}
                    className={`rounded-xl py-2 text-center border transition-all ${
                      done
                        ? 'bg-gradient-to-b from-orange-50 to-amber-50 border-orange-200 text-orange-700'
                        : 'bg-slate-50 border-slate-100 text-slate-400'
                    }`}
                  >
                    <div className="text-[10px] font-bold">{day.label}</div>
                    <div className="text-sm mt-0.5">{done ? '✅' : '○'}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Monthly Goal Card */}
        <div className="quest-card rounded-3xl bg-white border border-amber-100 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-800">
                  Monthly Reading Goals
                </h3>
                <p className="text-xs text-slate-500">
                  {now.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })}{' '}
                  •{' '}
                  {pagesRemaining === 0
                    ? 'Page goal smashed!'
                    : `~${dailyPagesPace} pages/day pace`}
                </p>
              </div>
            </div>
            {monthlyBookPct >= 100 && monthlyPagePct >= 100 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Monthly Complete!
              </span>
            )}
          </div>

          {/* Monthly Books Progress */}
          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="text-slate-600">Books Completed</span>
              <span className="text-emerald-600">
                {completedCount} / {profile.monthlyBookGoal} books (
                {monthlyBookPct}%)
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 transition-all duration-500"
                style={{ width: `${monthlyBookPct}%` }}
              />
            </div>
          </div>

          {/* Monthly Pages Progress */}
          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="text-slate-600">Pages Read This Month</span>
              <span className="text-purple-600">
                {monthlyPages.toLocaleString()} /{' '}
                {monthlyPageGoal.toLocaleString()} pages ({monthlyPagePct}%)
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 transition-all duration-500"
                style={{ width: `${monthlyPagePct}%` }}
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-100 text-xs font-semibold text-amber-900">
            {monthlyBookPct >= 100
              ? '🎉 Amazing! You hit your monthly book goal—keep reading for bonus XP!'
              : `💡 Tip: Read about ${dailyPagesPace} pages a day for the next ${daysLeftInMonth} days to hit your monthly page target.`}
          </div>
        </div>
      </div>
    </section>
  );
}
