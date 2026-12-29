import { useState } from 'react';
import { RotateCcw, UserCheck, X } from 'lucide-react';
import { AVATAR_EMOJIS } from '../data/mockData';
import type { StudentProfile } from '../types';

interface ProfileModalProps {
  profile: StudentProfile;
  onClose: () => void;
  onSave: (updated: StudentProfile) => void;
  onResetDemo: () => void;
}

export function ProfileModal({
  profile,
  onClose,
  onSave,
  onResetDemo,
}: ProfileModalProps) {
  const [form, setForm] = useState<StudentProfile>(profile);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      ...form,
      name: form.name.trim() || 'Reader',
      grade: form.grade.trim() || 'Grade 5',
      school: form.school.trim() || 'School Library',
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
      <div className="animate-pop w-full max-w-md rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            <h2 className="font-display text-xl font-bold">
              Reader Profile &amp; Goals
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2">
              Choose Your Quest Avatar
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setForm({ ...form, avatarEmoji: em })}
                  className={`w-10 h-10 rounded-2xl text-xl flex items-center justify-center transition-all cursor-pointer ${
                    form.avatarEmoji === em
                      ? 'bg-indigo-100 ring-2 ring-indigo-500 scale-105'
                      : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Student Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Grade / Class
              </label>
              <input
                type="text"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              School Library Name
            </label>
            <input
              type="text"
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Monthly Book Goal
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.monthlyBookGoal}
                onChange={(e) =>
                  setForm({ ...form, monthlyBookGoal: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Weekly Minute Goal
              </label>
              <input
                type="number"
                min={30}
                max={1000}
                step={10}
                value={form.weeklyMinuteGoal}
                onChange={(e) =>
                  setForm({
                    ...form,
                    weeklyMinuteGoal: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onResetDemo}
              className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
