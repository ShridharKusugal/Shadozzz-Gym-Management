import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  ShieldAlert,
  FileText,
  RefreshCw,
  Snowflake,
  ArrowUpCircle,
  Dumbbell,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { PaymentRecord } from '../types/gym';
import { formatCurrency, formatDate, getDaysRemaining } from '../utils/format';
import { DigitalMembershipCard } from '../components/ui/DigitalMembershipCard';
import { PersonAvatar, StatusText } from '../components/ui/StatusText';
import { InvoicePreviewModal } from '../components/ui/InvoicePreviewModal';

type ProfileTab = 'overview' | 'history' | 'attendance' | 'payments' | 'plans' | 'pt';

export function MemberProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    members,
    packages,
    membershipHistory,
    attendance,
    payments,
    trainers,
    ptPackages,
    workoutPlans,
    dietPlans,
    performMembershipAction,
    updateMemberPlan,
  } = useGym();

  const [tab, setTab] = useState<ProfileTab>('overview');
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentRecord | null>(null);

  const member = members.find((m) => m.id === id) || members[0];
  const pkg = packages.find((p) => p.id === member.packageId);
  const trainer = trainers.find((t) => t.id === member.assignedTrainerId);
  const workoutPlan = workoutPlans.find((w) => w.id === member.workoutPlanId);
  const dietPlan = dietPlans.find((d) => d.id === member.dietPlanId);

  const memberHistory = useMemo(
    () => membershipHistory.filter((h) => h.memberId === member.id),
    [membershipHistory, member.id]
  );
  const memberAttendance = useMemo(
    () => attendance.filter((a) => a.memberId === member.id),
    [attendance, member.id]
  );
  const memberPayments = useMemo(
    () => payments.filter((p) => p.memberId === member.id),
    [payments, member.id]
  );
  const memberPT = useMemo(
    () => ptPackages.filter((pt) => pt.memberId === member.id),
    [ptPackages, member.id]
  );

  const daysLeft = getDaysRemaining(member.expiryDate);

  const tabs: { key: ProfileTab; label: string }[] = [
    { key: 'overview', label: 'Overview & Pass' },
    { key: 'history', label: `Membership History (${memberHistory.length})` },
    { key: 'attendance', label: `Attendance (${memberAttendance.length})` },
    { key: 'payments', label: `Payments (${memberPayments.length})` },
    { key: 'plans', label: 'Workout & Diet' },
    { key: 'pt', label: `Trainer & PT (${memberPT.length})` },
  ];

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/dashboard/members')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 hover:text-[#151A19] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Member Directory
      </button>

      {/* Top Profile Banner */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <PersonAvatar
            name={member.name}
            src={member.avatar}
            tone={member.avatarTone}
            size="xl"
          />
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display font-bold text-2xl text-[#151A19]">{member.name}</h2>
              <StatusText status={member.status} />
            </div>
            <p className="text-xs text-zinc-500 mt-1 font-mono tabular-nums">
              {member.memberCode} · {pkg?.name} ·{' '}
              {daysLeft >= 0 ? `${daysLeft} days remaining` : `Expired ${Math.abs(daysLeft)} days ago`}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-zinc-400" />
                {member.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-zinc-400" />
                {member.email}
              </span>
            </div>
          </div>
        </div>

        {/* Lifecycle Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => performMembershipAction(member.id, 'Renewal')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Renew Plan
          </button>
          <button
            onClick={() => performMembershipAction(member.id, 'Upgrade', 'pkg-annual')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#151A19] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <ArrowUpCircle className="w-3.5 h-3.5 text-[#FF6347]" />
            Upgrade Annual
          </button>
          <button
            onClick={() =>
              performMembershipAction(member.id, member.status === 'frozen' ? 'Unfreeze' : 'Freeze')
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 hover:bg-zinc-100 text-[#151A19] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Snowflake className="w-3.5 h-3.5" />
            {member.status === 'frozen' ? 'Resume Plan' : 'Freeze 14d'}
          </button>
        </div>
      </div>

      {/* Animated Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-zinc-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              tab === t.key ? 'text-[#151A19]' : 'text-zinc-500 hover:text-[#151A19]'
            }`}
          >
            {t.label}
            {tab === t.key && (
              <motion.div
                layoutId="member-profile-tab-underline"
                className="absolute inset-x-0 bottom-0 h-0.5 bg-[#151A19]"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <DigitalMembershipCard member={member} pkg={pkg} />

              <div className="bg-white border border-zinc-200 rounded-xl p-5 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-zinc-500">Month Check-Ins</p>
                  <p className="font-display font-bold text-xl text-[#151A19] tabular-nums mt-1">
                    {member.monthlyCheckIns}
                  </p>
                </div>
                <div className="border-x border-zinc-200">
                  <p className="text-xs text-zinc-500">Current Streak</p>
                  <p className="font-display font-bold text-xl text-emerald-700 tabular-nums mt-1">
                    {member.streakDays}d
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Pending Dues</p>
                  <p
                    className={`font-display font-bold text-xl tabular-nums mt-1 ${
                      member.pendingBalance > 0 ? 'text-amber-700' : 'text-[#151A19]'
                    }`}
                  >
                    {formatCurrency(member.pendingBalance)}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-6 space-y-6">
              <h3 className="font-display font-bold text-base text-[#151A19]">
                Personal &amp; Safety Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                <div>
                  <p className="text-xs text-zinc-500">Gender &amp; Date of Birth</p>
                  <p className="font-medium text-[#151A19] mt-1">
                    {member.gender} · {formatDate(member.dateOfBirth)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Joined Studio</p>
                  <p className="font-medium text-[#151A19] mt-1 tabular-nums">
                    {formatDate(member.joinDate)}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Address
                  </p>
                  <p className="font-medium text-[#151A19] mt-1">{member.address}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" /> Emergency Contact
                  </p>
                  <p className="font-medium text-[#151A19] mt-1">{member.emergencyContactName}</p>
                  <p className="text-xs font-mono text-zinc-600 mt-0.5">
                    {member.emergencyContactPhone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <HeartPulse className="w-3.5 h-3.5" /> Medical Notes
                  </p>
                  <p className="text-sm text-zinc-700 mt-1 leading-relaxed">{member.medicalNotes}</p>
                </div>
              </div>

              <div className="pt-5 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                    Assigned Trainer
                  </label>
                  <select
                    value={member.assignedTrainerId || ''}
                    onChange={(e) => updateMemberPlan(member.id, undefined, undefined, e.target.value)}
                    className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white"
                  >
                    {trainers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                    Workout Plan
                  </label>
                  <select
                    value={member.workoutPlanId || ''}
                    onChange={(e) => updateMemberPlan(member.id, e.target.value, undefined, undefined)}
                    className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white"
                  >
                    {workoutPlans.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                    Diet Plan
                  </label>
                  <select
                    value={member.dietPlanId || ''}
                    onChange={(e) => updateMemberPlan(member.id, undefined, e.target.value, undefined)}
                    className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white"
                  >
                    {dietPlans.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#F5F2EA]/60 border-b border-zinc-200 text-xs text-zinc-500">
                  <th className="py-3 px-6 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Package</th>
                  <th className="py-3 px-4 font-semibold">Validity Window</th>
                  <th className="py-3 px-4 font-semibold">Notes</th>
                  <th className="py-3 px-6 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {memberHistory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-zinc-500 text-xs">
                      Current package active since {formatDate(member.startDate)}. Use Renew, Upgrade, or Freeze above to record lifecycle events.
                    </td>
                  </tr>
                ) : (
                  memberHistory.map((h) => (
                    <tr key={h.id}>
                      <td className="py-3.5 px-6 font-semibold text-[#151A19]">{h.action}</td>
                      <td className="py-3.5 px-4 text-zinc-700">{h.packageName}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-zinc-600 tabular-nums">
                        {formatDate(h.startDate)} → {formatDate(h.endDate)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500">{h.note || '—'}</td>
                      <td className="py-3.5 px-6 text-right font-mono font-semibold tabular-nums">
                        {formatCurrency(h.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'attendance' && (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#F5F2EA]/60 border-b border-zinc-200 text-xs text-zinc-500">
                  <th className="py-3 px-6 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Check-In</th>
                  <th className="py-3 px-4 font-semibold">Check-Out</th>
                  <th className="py-3 px-4 font-semibold">Method</th>
                  <th className="py-3 px-6 font-semibold text-right">Gate Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {memberAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-zinc-500 text-xs">
                      No recent check-in logs for this member yet.
                    </td>
                  </tr>
                ) : (
                  memberAttendance.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3.5 px-6 font-mono text-xs tabular-nums">
                        {formatDate(a.date)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold tabular-nums">
                        {a.checkInTime}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-zinc-500 tabular-nums">
                        {a.checkOutTime || 'In studio'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">{a.method}</td>
                      <td className="py-3.5 px-6 text-right text-xs font-semibold">
                        <span
                          className={
                            a.outcome === 'granted'
                              ? 'text-emerald-700'
                              : a.outcome === 'pending_dues'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }
                        >
                          {a.outcome === 'granted'
                            ? 'Granted'
                            : a.outcome === 'pending_dues'
                              ? 'Pending Dues'
                              : 'Blocked'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'payments' && (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#F5F2EA]/60 border-b border-zinc-200 text-xs text-zinc-500">
                  <th className="py-3 px-6 font-semibold">Invoice #</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Type &amp; Method</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount Paid</th>
                  <th className="py-3 px-6 font-semibold text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {memberPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-zinc-500 text-xs">
                      No payment transactions logged for this member yet.
                    </td>
                  </tr>
                ) : (
                  memberPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3.5 px-6 font-mono text-xs font-semibold">{p.invoiceNumber}</td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        {formatDate(p.date)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">
                        {p.paymentType} · {p.method}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums">
                        {formatCurrency(p.totalAmount)}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          onClick={() => setSelectedInvoice(p)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#151A19] hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Preview PDF
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'plans' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-500">Assigned Workout Program</p>
                  <h3 className="font-display font-bold text-lg text-[#151A19] mt-0.5">
                    {workoutPlan?.name || 'Not Assigned'}
                  </h3>
                </div>
                <span className="text-xs font-mono text-zinc-500">
                  {workoutPlan?.durationWeeks} Weeks
                </span>
              </div>
              {workoutPlan?.days.map((day) => (
                <div key={day.dayLabel} className="pt-4 border-t border-zinc-100 space-y-2">
                  <p className="text-xs font-bold text-[#151A19]">
                    {day.dayLabel} — {day.focus}
                  </p>
                  <div className="space-y-1.5">
                    {day.exercises.map((ex, i) => (
                      <div key={i} className="flex items-center justify-between text-xs text-zinc-700">
                        <span>{ex.name}</span>
                        <span className="font-mono text-zinc-500 tabular-nums">
                          {ex.sets} × {ex.reps} · {ex.restSeconds}s rest
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-500">Assigned Nutrition Plan</p>
                  <h3 className="font-display font-bold text-lg text-[#151A19] mt-0.5">
                    {dietPlan?.name || 'Not Assigned'}
                  </h3>
                </div>
                <span className="text-xs font-mono font-semibold text-emerald-700 tabular-nums">
                  {dietPlan?.dailyCalories} kcal/day
                </span>
              </div>
              {dietPlan && (
                <>
                  <p className="text-xs text-zinc-600 leading-relaxed bg-[#F5F2EA]/70 p-3.5 rounded-lg">
                    {dietPlan.trainerNotes}
                  </p>
                  <div className="divide-y divide-zinc-100">
                    {dietPlan.meals.map((meal) => (
                      <div key={meal.slot} className="py-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#151A19]">
                          <span>
                            {meal.slot} · <span className="text-zinc-500 font-normal">{meal.timeWindow}</span>
                          </span>
                          <span className="font-mono tabular-nums">
                            {meal.calories} kcal · {meal.proteinGrams}g P
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-1">{meal.items.join(' · ')}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'pt' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <p className="text-xs font-semibold text-zinc-500">Assigned Coach</p>
              {trainer ? (
                <div className="flex items-center gap-3.5">
                  <PersonAvatar
                    name={trainer.name}
                    src={trainer.avatar}
                    tone={trainer.avatarTone}
                    size="lg"
                  />
                  <div>
                    <h4 className="font-display font-bold text-base text-[#151A19]">
                      {trainer.name}
                    </h4>
                    <p className="text-xs text-zinc-500">{trainer.specialization}</p>
                    <p className="text-xs font-mono text-zinc-600 mt-1">{trainer.phone}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-500">No trainer assigned.</p>
              )}
            </div>

            <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#151A19]">
                  Personal Training Session History
                </h3>
                <Dumbbell className="w-4 h-4 text-zinc-400" />
              </div>

              {memberPT.length === 0 ? (
                <p className="text-xs text-zinc-500 py-6 text-center">
                  No active Personal Training packages for this member. Assign a pack from the Trainers &amp; PT console.
                </p>
              ) : (
                memberPT.map((pt) => {
                  const pct = Math.round((pt.sessionsCompleted / pt.sessionsPurchased) * 100);
                  return (
                    <div key={pt.id} className="space-y-3 border-b border-zinc-100 pb-4 last:border-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-sm text-[#151A19]">{pt.packageName}</p>
                          <p className="text-xs text-zinc-500 font-mono tabular-nums">
                            Started {formatDate(pt.startDate)} · {pt.sessionsCompleted} /{' '}
                            {pt.sessionsPurchased} completed ({pt.sessionsPurchased - pt.sessionsCompleted}{' '}
                            left)
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#151A19] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="space-y-2 pt-2">
                        {pt.history.map((session) => (
                          <div key={session.id} className="text-xs flex justify-between gap-4 bg-[#F5F2EA]/70 p-3 rounded-lg">
                            <div>
                              <p className="font-semibold text-[#151A19]">{session.focus}</p>
                              <p className="text-zinc-600 mt-0.5">{session.notes}</p>
                            </div>
                            <span className="font-mono text-zinc-500 shrink-0 tabular-nums">
                              {formatDate(session.date)} · {session.durationMin}m
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </motion.div>

      <InvoicePreviewModal payment={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
