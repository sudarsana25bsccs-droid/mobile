import type { ReactNode } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { ROLE_META } from '../../data/authData';
import type { UserRole } from '../../types';

export type AuthPageMode = 'login' | 'register';

interface AuthShellProps {
  role: UserRole;
  mode: AuthPageMode;
  onSwitchRole: (role: UserRole) => void;
  onSwitchMode: (mode: AuthPageMode) => void;
  children: ReactNode;
}

const ROLES: UserRole[] = ['student', 'teacher', 'library'];

export function AuthShell({
  role,
  mode,
  onSwitchRole,
  onSwitchMode,
  children,
}: AuthShellProps) {
  const meta = ROLE_META[role];

  return (
    <div className="min-h-screen bg-[#FFFBF5] flex flex-col justify-between">
      {/* Top Brand Bar */}
      <header className="px-4 sm:px-8 py-4 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-pink-500 to-amber-400 flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-display text-xl font-bold bg-gradient-to-r from-indigo-600 via-pink-600 to-amber-500 bg-clip-text text-transparent">
              ReadQuest
            </span>
            <p className="text-[11px] font-semibold text-slate-400 -mt-1">
              School Library Reading Log
            </p>
          </div>
        </div>

        {/* Role Portal Switcher */}
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-amber-100 shadow-xs">
          {ROLES.map((r) => {
            const rMeta = ROLE_META[r];
            const active = r === role;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onSwitchRole(r)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? `bg-gradient-to-r ${rMeta.gradient} text-white shadow-xs`
                    : 'text-slate-600 hover:bg-amber-50'
                }`}
              >
                <span>{rMeta.emoji}</span>
                <span className="hidden sm:inline">{rMeta.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 rounded-3xl overflow-hidden bg-white border border-amber-100 shadow-xl shadow-indigo-500/10 animate-pop">
          {/* Left Colorful Role Panel */}
          <div
            className={`lg:col-span-2 bg-gradient-to-br ${meta.gradient} p-7 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden`}
          >
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/15 blur-2xl" />
            <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-black/10 blur-2xl" />

            <div className="relative z-10 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-3xl shadow-inner">
                {meta.emoji}
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-white/80">
                  {meta.title}
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  {mode === 'login'
                    ? `${meta.shortLabel} Sign In`
                    : `${meta.shortLabel} Registration`}
                </h1>
                <p className="text-sm text-white/90 mt-2 leading-relaxed">
                  {meta.tagline}
                </p>
              </div>
            </div>

            <div className="relative z-10 pt-8 space-y-3">
              <p className="text-xs font-semibold text-white/80">
                {mode === 'login'
                  ? `New ${meta.shortLabel.toLowerCase()} at your school?`
                  : `Already have a ${meta.shortLabel.toLowerCase()} account?`}
              </p>
              <button
                type="button"
                onClick={() =>
                  onSwitchMode(mode === 'login' ? 'register' : 'login')
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-xs text-xs font-bold text-white transition-colors cursor-pointer"
              >
                {mode === 'register' && <ArrowLeft className="w-3.5 h-3.5" />}
                {mode === 'login'
                  ? `Create ${meta.shortLabel} Account →`
                  : `Back to ${meta.shortLabel} Login`}
              </button>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-center">
            {children}
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs font-medium text-slate-400">
        ReadQuest • Separate Portals for Students, Teachers &amp; School
        Libraries
      </footer>
    </div>
  );
}
