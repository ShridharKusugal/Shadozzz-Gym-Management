import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Plus,
  Phone,
  Mail,
  Star,
  Calendar,
  CheckCircle2,
  Clock,
  Dumbbell,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { formatCurrency, formatDate } from '../utils/format';
import { PersonAvatar } from '../components/ui/StatusText';
import { Modal } from '../components/ui/Modal';

export function TrainersPage() {
  const { trainers, members, ptPackages, addTrainer, logPTSession, createPTPackage } = useGym();
  const navigate = useNavigate();

  const [selectedTrainerId, setSelectedTrainerId] = useState(trainers[0]?.id || '');
  const [addTrainerOpen, setAddTrainerOpen] = useState(false);
  const [logSessionPtId, setLogSessionPtId] = useState<string | null>(null);
  const [newPtOpen, setNewPtOpen] = useState(false);

  // Add Trainer form
  const [tName, setTName] = useState('');
  const [tSpec, setTSpec] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tPhone, setTPhone] = useState('');
  const [tExp, setTExp] = useState(4);

  // Log PT Session form
  const [focus, setFocus] = useState('Upper Body Progressive Overload');
  const [durationMin, setDurationMin] = useState(60);
  const [notes, setNotes] = useState('');

  // New PT Pack form
  const [ptMemberId, setPtMemberId] = useState(members[0]?.id || '');
  const [ptTrainerId, setPtTrainerId] = useState(trainers[0]?.id || '');
  const [ptPackName, setPtPackName] = useState('Strength Mastery 12-Pack');
  const [ptSessions, setPtSessions] = useState(12);
  const [ptPrice, setPtPrice] = useState(14160);

  const selectedTrainer = trainers.find((t) => t.id === selectedTrainerId) || trainers[0];

  const assignedMembers = useMemo(
    () => members.filter((m) => m.assignedTrainerId === selectedTrainer?.id),
    [members, selectedTrainer]
  );

  const trainerPTPackages = useMemo(
    () => ptPackages.filter((pt) => pt.trainerId === selectedTrainer?.id),
    [ptPackages, selectedTrainer]
  );

  const handleCreateTrainer = (e: React.FormEvent) => {
    e.preventDefault();
    addTrainer({
      name: tName,
      specialization: tSpec,
      bio: `${tSpec} specialist with ${tExp} years of studio coaching experience at Shadozzz Gym.`,
      secondarySkills: ['Strength Coaching', 'Form Assessment'],
      email: tEmail,
      phone: tPhone,
      experienceYears: tExp,
      certifications: ['ACE-CPT', 'CPR Certified'],
      status: 'Active',
      avatarTone: 'bg-[#151A19] text-[#F5F2EA]',
    });
    setAddTrainerOpen(false);
    setTName('');
    setTSpec('');
    setTEmail('');
    setTPhone('');
  };

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSessionPtId) return;
    logPTSession(logSessionPtId, focus, durationMin, notes || 'Completed full planned training volume.');
    setLogSessionPtId(null);
    setNotes('');
  };

  const handleCreatePT = (e: React.FormEvent) => {
    e.preventDefault();
    createPTPackage(ptMemberId, ptTrainerId, ptPackName, ptSessions, ptPrice);
    setNewPtOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Coaching Roster &amp; PT Management
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            {trainers.length} certified coaches · Track assigned members, weekly schedules, and Personal Training session packs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setNewPtOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-50 text-[#151A19] text-xs font-semibold whitespace-nowrap"
          >
            <Dumbbell className="w-4 h-4" />
            Assign PT Pack
          </button>
          <button
            onClick={() => setAddTrainerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white font-display font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Trainer
          </button>
        </div>
      </div>

      {/* Trainer Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {trainers.map((t, idx) => {
          const isSelected = t.id === selectedTrainer?.id;
          const clientCount = members.filter((m) => m.assignedTrainerId === t.id).length;

          return (
            <motion.button
              key={t.id}
              type="button"
              onClick={() => setSelectedTrainerId(t.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.03 }}
              className={`text-left p-5 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-[#151A19] text-white border-[#151A19]'
                  : 'bg-white text-[#151A19] border-zinc-200 hover:border-zinc-400'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PersonAvatar name={t.name} src={t.avatar} tone={t.avatarTone} size="lg" />
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base truncate">{t.name}</h3>
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        isSelected ? 'text-[#FF6347]' : 'text-zinc-500'
                      }`}
                    >
                      {t.specialization}
                    </p>
                    <p
                      className={`text-[11px] font-mono mt-1 ${
                        isSelected ? 'text-zinc-400' : 'text-zinc-500'
                      }`}
                    >
                      {t.code} · {t.experienceYears} yrs exp ·{' '}
                      <span className={t.status === 'Active' ? 'text-emerald-500' : 'text-amber-500'}>
                        {t.status}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold shrink-0 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {t.rating}
                </span>
              </div>

              <div
                className={`mt-4 pt-3.5 border-t grid grid-cols-3 gap-2 text-xs ${
                  isSelected ? 'border-white/10' : 'border-zinc-100'
                }`}
              >
                <div>
                  <p className={isSelected ? 'text-zinc-400' : 'text-zinc-500'}>Clients</p>
                  <p className="font-mono font-bold mt-0.5 tabular-nums">{clientCount}</p>
                </div>
                <div>
                  <p className={isSelected ? 'text-zinc-400' : 'text-zinc-500'}>Month PT</p>
                  <p className="font-mono font-bold mt-0.5 tabular-nums">
                    {t.completedSessionsMonth}
                  </p>
                </div>
                <div>
                  <p className={isSelected ? 'text-zinc-400' : 'text-zinc-500'}>This Week</p>
                  <p className="font-mono font-bold mt-0.5 tabular-nums">
                    {t.upcomingSessionsWeek} slots
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Trainer Profile & Schedule */}
      {selectedTrainer && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Trainer Profile, Certifications & Assigned Members */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-6">
            <div className="flex items-start gap-4">
              <PersonAvatar
                name={selectedTrainer.name}
                src={selectedTrainer.avatar}
                tone={selectedTrainer.avatarTone}
                size="xl"
              />
              <div className="min-w-0">
                <h3 className="font-display font-bold text-xl text-[#151A19]">
                  {selectedTrainer.name}
                </h3>
                <p className="text-xs font-medium text-zinc-600 mt-0.5">
                  {selectedTrainer.specialization}
                </p>
                <div className="mt-2.5 space-y-1 text-xs text-zinc-500">
                  <p className="flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5" /> {selectedTrainer.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> {selectedTrainer.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200">
              <p className="text-xs font-semibold text-zinc-500 mb-2">Certifications &amp; Skills</p>
              <p className="text-xs text-[#151A19] leading-relaxed">
                {selectedTrainer.certifications.join(' · ')}
              </p>
              <p className="text-xs text-zinc-500 mt-1.5">
                Focus: {selectedTrainer.secondarySkills.join(' / ')}
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-200 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-zinc-500">
                  Assigned Members ({assignedMembers.length})
                </p>
              </div>
              <div className="divide-y divide-zinc-100 max-h-60 overflow-y-auto">
                {assignedMembers.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => navigate(`/dashboard/members/${m.id}`)}
                    className="w-full py-2.5 flex items-center justify-between text-left hover:bg-zinc-50 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PersonAvatar name={m.name} tone={m.avatarTone} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#151A19] truncate">{m.name}</p>
                        <p className="text-[11px] text-zinc-500 font-mono">{m.memberCode}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                      {m.monthlyCheckIns} visits
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Weekly Schedule & PT Session Management */}
          <div className="lg:col-span-7 space-y-6">
            {/* Schedule */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-base text-[#151A19]">
                    Weekly Training Schedule
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Completed vs upcoming PT &amp; small-group slots
                  </p>
                </div>
                <Calendar className="w-4 h-4 text-zinc-400" />
              </div>

              <div className="divide-y divide-zinc-100">
                {selectedTrainer.schedule.map((slot, i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono font-bold text-[#151A19] w-10 shrink-0">
                        {slot.day}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#151A19] truncate">{slot.sessionTitle}</p>
                        <p className="text-zinc-500">
                          {slot.time} · {slot.type}
                          {slot.memberName ? ` · ${slot.memberName}` : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                        slot.status === 'completed' ? 'text-emerald-700' : 'text-zinc-600'
                      }`}
                    >
                      {slot.status === 'completed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {slot.status === 'completed' ? 'Completed' : 'Upcoming'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* PT Session Management */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-base text-[#151A19]">
                    Personal Training Packages ({trainerPTPackages.length})
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Sessions purchased, completed, remaining, and live session logging
                  </p>
                </div>
              </div>

              {trainerPTPackages.length === 0 ? (
                <p className="text-xs text-zinc-500 py-6 text-center">
                  No PT packs assigned to {selectedTrainer.name} yet. Click “Assign PT Pack” above.
                </p>
              ) : (
                <div className="space-y-4">
                  {trainerPTPackages.map((pt) => {
                    const client = members.find((m) => m.id === pt.memberId);
                    const remaining = pt.sessionsPurchased - pt.sessionsCompleted;
                    const pct = Math.round((pt.sessionsCompleted / pt.sessionsPurchased) * 100);
                    return (
                      <div key={pt.id} className="p-4 rounded-xl border border-zinc-200 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-display font-bold text-sm text-[#151A19]">
                              {client?.name || 'Member'} · {pt.packageName}
                            </p>
                            <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                              {pt.sessionsCompleted} completed / {pt.sessionsPurchased} purchased ·{' '}
                              <strong className="text-[#151A19]">{remaining} remaining</strong>
                            </p>
                          </div>
                          {remaining > 0 ? (
                            <button
                              onClick={() => setLogSessionPtId(pt.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-bold whitespace-nowrap"
                            >
                              Log Completed Session
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-emerald-700">
                              Package Completed
                            </span>
                          )}
                        </div>

                        <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#151A19] rounded-full transition-all duration-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        {pt.history.length > 0 && (
                          <div className="pt-2 border-t border-zinc-100 space-y-1.5">
                            {pt.history.slice(0, 2).map((h) => (
                              <div key={h.id} className="flex justify-between text-xs text-zinc-600">
                                <span className="truncate">
                                  <strong className="text-[#151A19]">{h.focus}</strong> — {h.notes}
                                </span>
                                <span className="font-mono text-zinc-400 shrink-0 ml-3 tabular-nums">
                                  {formatDate(h.date)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Trainer Modal */}
      <Modal
        open={addTrainerOpen}
        onClose={() => setAddTrainerOpen(false)}
        title="Add Studio Coach"
        subtitle="Creates a new coach profile in the active demo session"
        size="md"
      >
        <form onSubmit={handleCreateTrainer} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Full Name *</label>
            <input
              required
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              placeholder="e.g. Vikramaditya Rao"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Primary Specialization *
            </label>
            <input
              required
              value={tSpec}
              onChange={(e) => setTSpec(e.target.value)}
              placeholder="e.g. Olympic Lifting & Athletic Speed"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={tEmail}
                onChange={(e) => setTEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Phone *</label>
              <input
                required
                value={tPhone}
                onChange={(e) => setTPhone(e.target.value)}
                placeholder="+91 98450 11209"
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Experience (Years)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={tExp}
              onChange={(e) => setTExp(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddTrainerOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 rounded-lg hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#FF6347] hover:bg-[#E55036] text-white rounded-lg"
            >
              Add Trainer
            </button>
          </div>
        </form>
      </Modal>

      {/* Log PT Session Modal */}
      <Modal
        open={Boolean(logSessionPtId)}
        onClose={() => setLogSessionPtId(null)}
        title="Log Completed PT Session"
        subtitle="Deducts 1 session from the client's remaining balance"
        size="md"
      >
        <form onSubmit={handleLogSession} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Session Focus *</label>
            <input
              required
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Duration (mins)</label>
            <input
              type="number"
              min={30}
              max={120}
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Coaching Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="PR achieved, form cues, or recovery notes..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLogSessionPtId(null)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 rounded-lg hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#151A19] text-white rounded-lg"
            >
              Save Session Log
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign New PT Pack Modal */}
      <Modal
        open={newPtOpen}
        onClose={() => setNewPtOpen(false)}
        title="Assign Personal Training Package"
        size="md"
      >
        <form onSubmit={handleCreatePT} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Member</label>
            <select
              value={ptMemberId}
              onChange={(e) => setPtMemberId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.memberCode} — {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Coach</label>
            <select
              value={ptTrainerId}
              onChange={(e) => setPtTrainerId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white"
            >
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.specialization})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Package Name</label>
            <input
              required
              value={ptPackName}
              onChange={(e) => setPtPackName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Sessions</label>
              <input
                type="number"
                min={4}
                max={60}
                value={ptSessions}
                onChange={(e) => setPtSessions(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Fee (₹)</label>
              <input
                type="number"
                min={1000}
                value={ptPrice}
                onChange={(e) => setPtPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <p className="text-xs text-zinc-500">
            Per session rate: {formatCurrency(Math.round(ptPrice / Math.max(1, ptSessions)))}
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewPtOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 rounded-lg hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#FF6347] hover:bg-[#E55036] text-white rounded-lg"
            >
              Assign Pack
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
