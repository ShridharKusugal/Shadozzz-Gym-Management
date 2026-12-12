import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  CalendarDays,
  Dumbbell,
  CheckCheck,
  Send,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { NotificationCategory } from '../types/gym';

const CATEGORY_META: Record<
  NotificationCategory,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  expiry: { label: 'Expiry Reminder', color: 'text-amber-700', icon: Clock },
  renewal: { label: 'Renewal Reminder', color: 'text-sky-700', icon: RefreshCw },
  payment: { label: 'Payment Confirmed', color: 'text-emerald-700', icon: CheckCircle2 },
  pending_due: { label: 'Pending Dues', color: 'text-rose-700', icon: AlertTriangle },
  event: { label: 'Event Announcement', color: 'text-[#151A19]', icon: CalendarDays },
  trainer: { label: 'Trainer Update', color: 'text-zinc-700', icon: Dumbbell },
};

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    triggerDemoNotification,
  } = useGym();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<'all' | 'unread' | NotificationCategory>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return !n.read;
      if (filter !== 'all') return n.category === filter;
      return true;
    });
  }, [notifications, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Notification Center
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            {unreadCount} unread studio alerts across renewals, dues, payments, events, and coaching.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() =>
              triggerDemoNotification(
                'expiry',
                'Renewal Reminder Triggered · Kabir Mehta',
                'Simulated expiry reminder queued for SHZ-1003 (expires Dec 17, 2026).'
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-bold whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            Simulate Reminder Toast
          </button>
          <button
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-[#151A19] text-xs font-semibold whitespace-nowrap"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All Read
          </button>
        </div>
      </div>

      {/* Interactive Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-zinc-200 rounded-xl p-3">
        {(
          [
            { key: 'all', label: `All (${notifications.length})` },
            { key: 'unread', label: `Unread (${unreadCount})` },
            { key: 'expiry', label: 'Expiries' },
            { key: 'pending_due', label: 'Pending Dues' },
            { key: 'payment', label: 'Payments' },
            { key: 'renewal', label: 'Renewals' },
            { key: 'event', label: 'Events' },
            { key: 'trainer', label: 'Trainers' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === tab.key
                ? 'bg-[#151A19] text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#151A19]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-500">
            No notifications in this view.
          </div>
        ) : (
          filtered.map((item) => {
            const meta = CATEGORY_META[item.category];
            const Icon = meta.icon;
            return (
              <div
                key={item.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  item.read ? 'bg-white' : 'bg-[#FFF5F2]'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="mt-0.5 p-2 rounded-lg bg-zinc-100 shrink-0">
                    <Icon className={`w-4 h-4 ${meta.color}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold ${meta.color}`}>{meta.label}</span>
                      <span className="text-zinc-300">·</span>
                      <span className="font-mono text-zinc-400">{item.timestamp}</span>
                      {!item.read && (
                        <>
                          <span className="text-zinc-300">·</span>
                          <span className="font-semibold text-[#151A19]">Unread</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#151A19] mt-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">{item.message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {item.actionRoute && (
                    <button
                      onClick={() => {
                        markNotificationRead(item.id, true);
                        navigate(item.actionRoute!);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#151A19] text-white text-xs font-semibold hover:bg-zinc-800 whitespace-nowrap"
                    >
                      Open Module
                    </button>
                  )}
                  <button
                    onClick={() => markNotificationRead(item.id, !item.read)}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold text-zinc-700 whitespace-nowrap"
                  >
                    {item.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
