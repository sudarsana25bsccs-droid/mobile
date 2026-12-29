import { useState } from 'react';
import { LogIn, Sparkles, UserPlus } from 'lucide-react';
import type { AuthAccount } from '../../types';
import { AuthShell, type AuthPageMode } from './AuthShell';

interface LibraryAuthProps {
  onLogin: (identifier: string, password: string) => string | null;
  onRegister: (account: Omit<AuthAccount, 'id'>) => string | null;
  onDemoLogin: () => void;
  onSwitchRole: (role: 'student' | 'teacher' | 'library') => void;
  onSwitchMode: (mode: AuthPageMode) => void;
}

export function LibraryLoginPage({
  onLogin,
  onDemoLogin,
  onSwitchRole,
  onSwitchMode,
}: Omit<LibraryAuthProps, 'onRegister'>) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = onLogin(identifier.trim(), password);
    if (err) setError(err);
  }

  return (
    <AuthShell
      role="library"
      mode="login"
      onSwitchRole={onSwitchRole}
      onSwitchMode={onSwitchMode}
    >
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800">
            Library Staff Sign In
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Sign in with your Library Email or Library Code to manage the
            catalog.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Library Email or Library Code
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError(null);
              }}
              placeholder="e.g. library@oakwood.edu or OAK-LIB-01"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white text-sm font-bold shadow-md hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign In to Library Portal
          </button>
        </form>

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2">
          <button
            type="button"
            onClick={onDemoLogin}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Try Demo Librarian (Ms. Bennett)
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('register')}
            className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
          >
            Register a library →
          </button>
        </div>
      </div>
    </AuthShell>
  );
}

export function LibraryRegisterPage({
  onRegister,
  onSwitchRole,
  onSwitchMode,
}: Omit<LibraryAuthProps, 'onLogin' | 'onDemoLogin'>) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [libraryCode, setLibraryCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const err = onRegister({
      role: 'library',
      name: name.trim(),
      email: email.trim(),
      school: school.trim() || 'School Library',
      libraryCode:
        libraryCode.trim().toUpperCase() ||
        `LIB-${Math.floor(100 + Math.random() * 900)}`,
      password,
    });
    if (err) setError(err);
  }

  return (
    <AuthShell
      role="library"
      mode="register"
      onSwitchRole={onSwitchRole}
      onSwitchMode={onSwitchMode}
    >
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800">
            Library Registration
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Register your school library to manage books, availability, and
            student logs.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Librarian Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ms. Clara Bennett"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Staff Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="library@school.edu"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Library / School Name *
              </label>
              <input
                type="text"
                required
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g. Maplewood Library"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Library Branch Code
              </label>
              <input
                type="text"
                value={libraryCode}
                onChange={(e) => setLibraryCode(e.target.value)}
                placeholder="e.g. MAP-LIB-01"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white text-sm font-bold shadow-md hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Register Library Account
          </button>
        </form>
      </div>
    </AuthShell>
  );
}
