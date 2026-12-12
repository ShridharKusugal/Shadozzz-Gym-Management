import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Dumbbell,
  Flame,
  Plus,
  Utensils,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { Modal } from '../components/ui/Modal';
import { StatusText } from '../components/ui/StatusText';
import { formatDate } from '../utils/format';

export function TrainerDashboard() {
  const {
    currentUser,
    trainers,
    members,
    ptPackages,
    workoutPlans,
    dietPlans,
    logPTSession,
    updateMemberPlan,
  } = useGym();

  const [selectedTrainerId, setSelectedTrainerId] = useState<string>(
    currentUser?.linkedTrainerId || trainers[0]?.id || 'trn-1'
  );
  const [scheduleFilter, setScheduleFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [logModalPtId, setLogModalPtId] = useState<string | null>(null);
  const [sessionFocus, setSessionFocus] = useState('Barbell Lower Body & Core Stability');
  const [sessionDuration, setSessionDuration] = useState(60);
  const [sessionNotes, setSessionNotes] = useState('Strong depth and progressive overload on working sets.');

  const activeTrainer = useMemo(
    () => trainers.find((t) => t.id === selectedTrainerId) || trainers[0],
    [trainers, selectedTrainerId]
  );

  const assignedMembers = useMemo(
    () => members.filter((m) => m.assignedTrainerId === activeTrainer?.id),
    [members, activeTrainer]
  );

  const trainerPTPackages = useMemo(
    () => ptPackages.filter((pt) => pt.trainerId === activeTrainer?.id),
    [ptPackages, activeTrainer]
  );

  const filteredSchedule = useMemo(() => {
    if (!activeTrainer) return [];
    if (scheduleFilter === 'all') return activeTrainer.schedule;
    return activeTrainer.schedule.filter((s) => s.status === scheduleFilter);
  }, [activeTrainer, scheduleFilter]);

  if (!activeTrainer) return null;

  const handleLogSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logModalPtId || !sessionFocus.trim()) return;
    logPTSession(logModalPtId, sessionFocus.trim(), sessionDuration, sessionNotes.trim());
    setLogModalPtId(null);
  };

  return (
    <div className="space-y-8">
      {/* Header + Coach Selector for Demo Presentations */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C94129]">
            Coach Performance Workspace
          </p>
          <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl text-[#151A19] leading-none mt-1.5">
            {activeTrainer.name.toUpperCase()} — COACH HUB
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeTrainer.id}
            onChange={(e) => setSelectedTrainerId(e.target.value)}
            aria-label="Preview coach profile"
            className="px-3.5 py-2 rounded-md bg-white border border-[#151A19]/18 text-xs font-semibold text-[#151A19]"
          >
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>
                Viewing: {t.name} ({t.specialization.split('&')[0].trim()})
              </option>
            ))}
          </select>

          <Link
            to="/dashboard/plans"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#151A19] hover:bg-[#FF6347] text-white text-xs font-semibold transition-colors"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Program Builder
          </Link>
        </div>
      </div>

      {/* Coach Editorial Summary Banner */}
      <section className="rounded-xl bg-[#151A19] text-[#F5F2EA] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 flex items-center gap-5">
          {activeTrainer.avatar ? (
            <img
              src={activeTrainer.avatar}
              alt={activeTrainer.name}
              className="w-20 h-20 rounded-lg object-cover border border-white/15 shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-lg bg-[#FF6347] text-white font-editorial text-3xl font-bold flex items-center justify-center shrink-0">
              {activeTrainer.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#FF6347] font-semibold">
              {activeTrainer.specialization}
            </p>
            <p className="text-sm text-[#F5F2EA]/85 mt-1.5 leading-relaxed max-w-lg">
              {activeTrainer.bio}
            </p>
            <p className="text-[11px] text-[#A8B0A8] mt-2">
              {activeTrainer.certifications.join(' · ')}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-4 lg:border-l border-white/12 lg:pl-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0A8]">Assigned Roster</p>
            <p className="font-mono text-3xl font-bold text-white mt-1 tabular-nums">
              {assignedMembers.length}
            </p>
            <p className="text-[11px] text-[#A8B0A8]">Active athletes</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0A8]">Month Sessions</p>
            <p className="font-mono text-3xl font-bold text-white mt-1 tabular-nums">
              {activeTrainer.completedSessionsMonth}
            </p>
            <p className="text-[11px] text-emerald-400">Completed</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0A8]">This Week</p>
            <p className="font-mono text-3xl font-bold text-[#FF6347] mt-1 tabular-nums">
              {activeTrainer.upcomingSessionsWeek}
            </p>
            <p className="text-[11px] text-[#A8B0A8]">Upcoming slots</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0A8]">Client Rating</p>
            <p className="font-mono text-3xl font-bold text-white mt-1 tabular-nums flex items-center gap-1">
              {activeTrainer.rating.toFixed(1)}
              <Award className="w-4 h-4 text-[#FF6347]" />
            </p>
            <p className="text-[11px] text-[#A8B0A8]">{activeTrainer.experienceYears} yrs exp</p>
          </div>
        </div>
      </section>

      {/* Main Grid: PT Session Tracker + Weekly Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Personal Training Packs */}
        <section className="lg:col-span-7 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#151A19]/10">
            <div>
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                PERSONAL TRAINING PACKAGES
              </h2>
              <p className="text-xs text-[#5A635E]">Log completed 1-on-1 sessions and review client progress notes</p>
            </div>
            <Dumbbell className="w-5 h-5 text-[#FF6347]" />
          </div>

          <div className="mt-4 space-y-4">
            {trainerPTPackages.length === 0 ? (
              <p className="text-xs text-[#5A635E] py-6 text-center">
                No active 1-on-1 PT packs assigned to {activeTrainer.name} right now.
              </p>
            ) : (
              trainerPTPackages.map((pt) => {
                const client = members.find((m) => m.id === pt.memberId);
                const pct = Math.round((pt.sessionsCompleted / Math.max(1, pt.sessionsPurchased)) * 100);
                return (
                  <div
                    key={pt.id}
                    className="p-4 rounded-lg bg-[#F5F2EA]/70 border border-[#151A19]/10 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <Link
                          to={`/dashboard/members/${pt.memberId}`}
                          className="text-sm font-bold text-[#151A19] hover:text-[#FF6347]"
                        >
                          {client?.name || 'Studio Member'}
                        </Link>
                        <p className="text-xs text-[#5A635E]">
                          {pt.packageName} · Started {formatDate(pt.startDate)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={pt.status === 'Completed'}
                        onClick={() => setLogModalPtId(pt.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] disabled:opacity-45 text-white text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Log Session
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#5A635E]">Progress</span>
                        <span className="font-mono font-semibold text-[#151A19] tabular-nums">
                          {pt.sessionsCompleted} / {pt.sessionsPurchased} sessions ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#151A19]/10 overflow-hidden">
                        <div
                          className="h-full bg-[#151A19] rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {pt.history[0] && (
                      <p className="text-[11px] text-[#5A635E] pt-1 border-t border-[#151A19]/8">
                        Latest ({formatDate(pt.history[0].date)}):{' '}
                        <strong className="text-[#151A19]">{pt.history[0].focus}</strong> — {pt.history[0].notes}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Weekly Training Schedule */}
        <section className="lg:col-span-5 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#151A19]/10">
            <h2 className="font-editorial font-bold text-2xl text-[#151A19]">WEEKLY SCHEDULE</h2>
            <div className="inline-flex rounded-md bg-[#F5F2EA] p-0.5 text-[11px] font-semibold">
              {(['all', 'upcoming', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setScheduleFilter(tab)}
                  className={`px-2.5 py-1 rounded-sm capitalize cursor-pointer ${
                    scheduleFilter === tab ? 'bg-[#151A19] text-white' : 'text-[#5A635E]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 divide-y divide-[#151A19]/8">
            {filteredSchedule.map((slot, idx) => (
              <div key={`${slot.day}-${slot.time}-${idx}`} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#151A19]">{slot.day}</span>
                    <span className="text-[#5A635E] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {slot.time}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#151A19] mt-0.5">{slot.sessionTitle}</p>
                  {slot.memberName && (
                    <p className="text-xs text-[#5A635E]">Client: {slot.memberName}</p>
                  )}
                </div>
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 ${
                    slot.status === 'completed' ? 'text-emerald-700' : 'text-[#C94129]'
                  }`}
                >
                  {slot.status === 'completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Calendar className="w-3.5 h-3.5" />
                  )}
                  {slot.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Assigned Roster & Program Assignments */}
      <section className="bg-white border border-[#151A19]/12 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#151A19]/10">
          <div>
            <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
              ASSIGNED MEMBERS &amp; PROGRAM TRACKING ({assignedMembers.length})
            </h2>
            <p className="text-xs text-[#5A635E]">
              Assign workout blueprints and nutrition templates directly to members on your roster
            </p>
          </div>
        </div>

        <div className="overflow-x-auto mt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.12em] text-[#5A635E] border-b border-[#151A19]/10">
                <th className="py-2.5 font-semibold">Member</th>
                <th className="py-2.5 font-semibold">Status</th>
                <th className="py-2.5 font-semibold">Adherence</th>
                <th className="py-2.5 font-semibold">Workout Blueprint</th>
                <th className="py-2.5 font-semibold">Nutrition Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151A19]/8">
              {assignedMembers.map((m) => (
                <tr key={m.id} className="hover:bg-[#F5F2EA]/40">
                  <td className="py-3.5 pr-4">
                    <Link
                      to={`/dashboard/members/${m.id}`}
                      className="font-semibold text-sm text-[#151A19] hover:text-[#FF6347]"
                    >
                      {m.name}
                    </Link>
                    <p className="text-[11px] font-mono text-[#5A635E]">{m.memberCode}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusText status={m.status} />
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3 font-mono">
                      <span>{m.monthlyCheckIns} visits/mo</span>
                      <span className="inline-flex items-center gap-1 text-[#C94129]">
                        <Flame className="w-3.5 h-3.5" />
                        {m.streakDays}d
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 text-[#5A635E] shrink-0" />
                      <select
                        value={m.workoutPlanId || ''}
                        onChange={(e) => updateMemberPlan(m.id, e.target.value, m.dietPlanId, activeTrainer.id)}
                        className="px-2.5 py-1.5 rounded-md border border-[#151A19]/18 bg-white text-xs text-[#151A19]"
                      >
                        {workoutPlans.map((wp) => (
                          <option key={wp.id} value={wp.id}>
                            {wp.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-[#5A635E] shrink-0" />
                      <select
                        value={m.dietPlanId || ''}
                        onChange={(e) => updateMemberPlan(m.id, m.workoutPlanId, e.target.value, activeTrainer.id)}
                        className="px-2.5 py-1.5 rounded-md border border-[#151A19]/18 bg-white text-xs text-[#151A19]"
                      >
                        {dietPlans.map((dp) => (
                          <option key={dp.id} value={dp.id}>
                            {dp.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Log PT Session Modal */}
      <Modal
        open={Boolean(logModalPtId)}
        onClose={() => setLogModalPtId(null)}
        title="Log Completed PT Session"
        subtitle="Record training focus, session length, and progress notes for the client log."
      >
        <form onSubmit={handleLogSessionSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A635E] mb-1">Session Focus</label>
            <input
              type="text"
              required
              value={sessionFocus}
              onChange={(e) => setSessionFocus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A635E] mb-1">Duration (Minutes)</label>
            <input
              type="number"
              min={15}
              max={120}
              value={sessionDuration}
              onChange={(e) => setSessionDuration(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A635E] mb-1">Coaching Notes</label>
            <textarea
              rows={3}
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setLogModalPtId(null)}
              className="px-4 py-2 text-xs font-semibold text-[#5A635E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold cursor-pointer"
            >
              Save Session Log
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
