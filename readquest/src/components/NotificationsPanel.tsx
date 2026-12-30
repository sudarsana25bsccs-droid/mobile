import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type { AppNotification } from '../types';

interface NotificationsPanelProps {
  notifications: AppNotification[];
  dismissedIds: string[];
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
  onAction: (notification: AppNotification) => void;
  onClose: () => void;
}

export function NotificationsPanel({
  notifications,
  dismissedIds,
  onDismiss,
  onDismissAll,
  onAction,
  onClose,
}: NotificationsPanelProps) {
  const [filter, setFilter] = useState<'all' | 'goal' | 'return'>('all');

  const active = notifications.filter((n) => !dismissedIds.includes(n.id));
  const filtered = active.filter(
    (n) => filter === 'all' || n.category === filter
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 bg-slate-900/25 backdrop-blur-[1px]">
      <div className="animate-pop w-full max-w-md mt-14 rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-display text-base font-bold leading-tight">
                Notifications &amp; Reminders
              </h2>
              <p className="text-[11px] text-indigo-100">
                Reading goals &amp; library book return alerts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-4 pt-3 pb-2 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-amber-50 p-1 rounded-xl border border-amber-100">
            {(
              [
                { id: 'all', label: `All (${active.length})` },
                {
                  id: 'goal',
                  label: `Goals (${active.filter((n) => n.category === 'goal').length})`,
                },
                {
                  id: 'return',
                  label: `Returns (${active.filter((n) => n.category === 'return').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  filter === tab.id
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {active.length > 0 && (
            <button
              type="button"
              onClick={onDismissAll}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-indigo-600 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Clear all
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="font-display font-bold text-slate-700">
                You&apos;re all caught up!
              </p>
              <p className="text-xs text-slate-400">
                No pending reading goal or book return reminders right now.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const style =
                item.severity === 'urgent'
                  ? 'bg-rose-50 border-rose-200'
                  : item.severity === 'warning'
                    ? 'bg-amber-50 border-amber-200'
                    : item.severity === 'success'
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-indigo-50/70 border-indigo-100';

              const Icon =
                item.category === 'return'
                  ? item.severity === 'urgent'
                    ? AlertTriangle
                    : CalendarClock
                  : item.severity === 'success'
                    ? CheckCircle2
                    : Target;

              const iconColor =
                item.severity === 'urgent'
                  ? 'text-rose-600'
                  : item.severity === 'warning'
                    ? 'text-amber-600'
                    : item.severity === 'success'
                      ? 'text-emerald-600'
                      : 'text-indigo-600';

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3.5 space-y-2 ${style}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`}
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-800">
                          {item.title}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                          {item.message}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDismiss(item.id)}
                      title="Dismiss reminder"
                      className="p-1 rounded-lg text-slate-400 hover:bg-white/70 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {item.actionLabel && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onAction(item)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[11px] font-bold text-indigo-700 cursor-pointer shadow-2xs"
                      >
                        <BookOpen className="w-3 h-3" />
                        {item.actionLabel}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
