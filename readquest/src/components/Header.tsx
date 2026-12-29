import {
  BookOpen,
  Compass,
  Flame,
  Library,
  Plus,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { StudentProfile } from '../types';

export type ActiveTab = 'hub' | 'log' | 'catalog' | 'badges';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenLogModal: () => void;
  onOpenProfileModal: () => void;
  profile: StudentProfile;
  level: number;
  streak: number;
  totalXp: number;
}

const TABS: { id: ActiveTab; label: string; icon: typeof Compass }[] = [
  { id: 'hub', label: 'Quest Hub', icon: Compass },
  { id: 'log', label: 'My Reading Log', icon: BookOpen },
  { id: 'catalog', label: 'Library Catalog', icon: Library },
  { id: 'badges', label: 'Badges & Class', icon: Trophy },
];

export function Header({
  activeTab,
  onSelectTab,
  onOpenLogModal,
  onOpenProfileModal,
  profile,
  level,
  streak,
  totalXp,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-amber-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectTab('hub')}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-pink-500 to-amber-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <span className="font-display text-xl font-bold bg-gradient-to-r from-indigo-600 via-pink-600 to-amber-500 bg-clip-text text-transparent tracking-tight">
                ReadQuest
              </span>
              <p className="text-[11px] font-medium text-slate-400 -mt-1 hidden sm:block">
                {profile.school}
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-amber-50/80 p-1 rounded-2xl border border-amber-100">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-indigo-600 hover:bg-white/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Pill */}
            <div
              title="Current Reading Streak"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-bold"
            >
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              <span>{streak}d</span>
            </div>

            {/* Level / Profile Button */}
            <button
              type="button"
              onClick={onOpenProfileModal}
              title="Edit Student Profile & Goals"
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-base shadow-xs">
                {profile.avatarEmoji}
              </span>
              <div className="text-left leading-tight">
                <div className="text-xs font-bold text-indigo-700">
                  Lv.{level}
                </div>
                <div className="text-[10px] font-semibold text-indigo-500 hidden sm:block">
                  {totalXp} XP
                </div>
              </div>
            </button>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={onOpenLogModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:opacity-95 text-white text-sm font-bold shadow-md shadow-indigo-500/20 transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Log Reading</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-amber-50 text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
