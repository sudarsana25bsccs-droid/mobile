import { useState } from 'react';
import { LogIn, Sparkles, UserPlus } from 'lucide-react';
import type { AuthAccount } from '../../types';
import { AuthShell, type AuthPageMode } from './AuthShell';

interface TeacherAuthProps {
  onLogin: (identifier: string, password: string) => string | null;
  onRegister: (account: Omit<AuthAccount, 'id'>) => string | null;
  onDemoLogin: () => void;
  onSwitchRole: (role: 'student' | 'teacher' | 'library') => void;
  onSwitchMode: (mode: AuthPageMode) => void;
}

export function TeacherLoginPage({
  onLogin,
  onDemoLogin,
  onSwitchRole,
  onSwitchMode,
}: Omit<TeacherAuthProps, 'onRegister'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = onLogin(email.trim(), password);
    if (err) setError(err);
  }

  return (
    <AuthShell
      role="teacher"
      mode="login"
      onSwitchRole={onSwitchRole}
      onSwitchMode={onSwitchMode}
    >
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800">
            Teacher Sign In
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Access your classroom reading dashboard and student logs.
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
              School Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="e.g. d.rivera@oakwood.edu"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 text-white text-sm font-bold shadow-md hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign In as Teacher
          </button>
        </form>

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2">
          <button
            type="button"
            onClick={onDemoLogin}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Try Demo Teacher (Mr. Rivera)
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('register')}
            className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
          >
            New teacher? Register →
          </button>
        </div>
      </div>
    </AuthShell>
  );
}

export function TeacherRegisterPage({
  onRegister,
  onSwitchRole,
  onSwitchMode,
}: Omit<TeacherAuthProps, 'onLogin' | 'onDemoLogin'>) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('Oakwood Elementary Library');
  const [grade, setGrade] = useState('Grade 5');
  const [classroom, setClassroom] = useState('Room 204');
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
      role: 'teacher',
      name: name.trim(),
      email: email.trim(),
      school: school.trim() || 'Oakwood Elementary Library',
      grade: grade.trim() || 'Grade 5',
      classroom: classroom.trim() || 'Room 101',
      password,
    });
    if (err) setError(err);
  }

  return (
    <AuthShell
      role="teacher"
      mode="register"
      onSwitchRole={onSwitchRole}
      onSwitchMode={onSwitchMode}
    >
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800">
            Teacher Registration
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Set up your classroom reading tracker on ReadQuest.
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
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ms. Priya Nair"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                School Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@oakwood.edu"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                School Name
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Grade Taught
              </label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Room / Class
              </label>
              <input
                type="text"
                value={classroom}
                onChange={(e) => setClassroom(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 text-white text-sm font-bold shadow-md hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Create Teacher Account
          </button>
        </form>
      </div>
    </AuthShell>
  );
}
