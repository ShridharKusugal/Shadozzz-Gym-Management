import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Dumbbell,
  FileText,
  Flame,
  Maximize2,
  QrCode,
  Save,
  Settings,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { PaymentRecord } from '../types/gym';
import { formatCurrency, formatDate, getDaysRemaining } from '../utils/format';
import { downloadInvoicePDF } from '../utils/pdfExport';
import { DigitalMembershipCard } from '../components/ui/DigitalMembershipCard';
import { InvoicePreviewModal } from '../components/ui/InvoicePreviewModal';
import { Modal } from '../components/ui/Modal';
import { StatusText } from '../components/ui/StatusText';

type MemberTab = 'overview' | 'workout' | 'diet' | 'billing' | 'settings';

export function MemberPortalPage() {
  const {
    currentUser,
    members,
    packages,
    trainers,
    attendance,
    payments,
    workoutPlans,
    dietPlans,
    events,
    toggleEventRegistration,
    updateMemberProfile,
  } = useGym();

  const defaultMemberId = useMemo(() => {
    if (currentUser?.linkedMemberId && members.some((m) => m.id === currentUser.linkedMemberId)) {
      return currentUser.linkedMemberId;
    }
    return members[0]?.id || 'mem-1';
  }, [currentUser?.linkedMemberId, members]);

  const [selectedMemberId, setSelectedMemberId] = useState<string>(defaultMemberId);
  const [activeTab, setActiveTab] = useState<MemberTab>('overview');
  const [completedExercises, setCompletedExercises] = useState<Record<string, boolean>>({});
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [qrExpanded, setQrExpanded] = useState(false);
  const [invoiceModal, setInvoiceModal] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    setSelectedMemberId(defaultMemberId);
  }, [defaultMemberId]);

  const member = useMemo(
    () => members.find((m) => m.id === selectedMemberId) || members[0],
    [members, selectedMemberId]
  );

  // Profile Settings Controlled Form State
  const [profileName, setProfileName] = useState(member?.name || '');
  const [profilePhone, setProfilePhone] = useState(member?.phone || '');
  const [profileAddress, setProfileAddress] = useState(member?.address || '');
  const [emergencyName, setEmergencyName] = useState(member?.emergencyContactName || '');
  const [emergencyPhone, setEmergencyPhone] = useState(member?.emergencyContactPhone || '');
  const [medicalNotes, setMedicalNotes] = useState(member?.medicalNotes || '');

  useEffect(() => {
    if (!member) return;
    setProfileName(member.name);
    setProfilePhone(member.phone);
    setProfileAddress(member.address);
    setEmergencyName(member.emergencyContactName);
    setEmergencyPhone(member.emergencyContactPhone);
    setMedicalNotes(member.medicalNotes);
  }, [member]);

  if (!member) return null;

  const pkg = packages.find((p) => p.id === member.packageId) || packages[0];
  const trainer = trainers.find((t) => t.id === member.assignedTrainerId);
  const workoutPlan = workoutPlans.find((w) => w.id === member.workoutPlanId) || workoutPlans[0];
  const dietPlan = dietPlans.find((d) => d.id === member.dietPlanId) || dietPlans[0];
  const memberAttendance = attendance.filter((a) => a.memberId === member.id);
  const memberPayments = payments.filter((p) => p.memberId === member.id);

  const daysLeft = getDaysRemaining(member.expiryDate);
  const totalDuration = pkg?.durationDays || 90;
  const remainingPct = Math.max(0, Math.min(100, Math.round((Math.max(0, daysLeft) / totalDuration) * 100)));

  const currentWorkoutDay = workoutPlan?.days[selectedDayIndex] || workoutPlan?.days[0];

  const handleToggleExercise = (key: string) => {
    setCompletedExercises((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateMemberProfile(member.id, {
      name: profileName.trim(),
      phone: profilePhone.trim(),
      address: profileAddress.trim(),
      emergencyContactName: emergencyName.trim(),
      emergencyContactPhone: emergencyPhone.trim(),
      medicalNotes: medicalNotes.trim(),
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C94129]">
            Member Personal Workspace · {member.memberCode}
          </p>
          <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl text-[#151A19] leading-none mt-1.5">
            WELCOME BACK, {member.name.split(' ')[0].toUpperCase()}.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={member.id}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            aria-label="Preview member persona"
            className="px-3.5 py-2 rounded-md bg-white border border-[#151A19]/18 text-xs font-semibold text-[#151A19]"
          >
            {members.slice(0, 8).map((m) => (
              <option key={m.id} value={m.id}>
                Demo Member: {m.name} ({m.status})
              </option>
            ))}
          </select>

          <Link
            to="/join"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Upgrade / Renew
          </Link>
        </div>
      </div>

      {/* Navigation Tabs with Animated Sliding Underline */}
      <div className="flex items-center gap-1 border-b border-[#151A19]/12 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'overview', label: 'Overview & Pass', icon: QrCode },
            { id: 'workout', label: 'Workout Plan', icon: Dumbbell },
            { id: 'diet', label: 'Nutrition Plan', icon: Utensils },
            { id: 'billing', label: 'Payments & Receipts', icon: FileText },
            { id: 'settings', label: 'Profile Settings', icon: Settings },
          ] as { id: MemberTab; label: string; icon: typeof QrCode }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-[#151A19]' : 'text-[#5A635E] hover:text-[#151A19]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF6347]' : ''}`} />
              {tab.label}
              {active && (
                <motion.span
                  layoutId="memberActiveTabBar"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FF6347]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & DIGITAL PASS */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Digital QR Pass + Membership Validity */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <DigitalMembershipCard member={member} pkg={pkg} />
              <button
                type="button"
                onClick={() => setQrExpanded(true)}
                className="w-full py-2.5 px-4 rounded-md bg-white border border-[#151A19]/15 hover:border-[#151A19] text-xs font-semibold text-[#151A19] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#FF6347]" />
                Expand QR Pass for Turnstile Scan
              </button>
            </div>

            {/* Assigned Coach Card */}
            {trainer && (
              <div className="bg-white border border-[#151A19]/12 rounded-xl p-5 flex items-center gap-4">
                {trainer.avatar ? (
                  <img
                    src={trainer.avatar}
                    alt={trainer.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-[#151A19] text-white flex items-center justify-center font-bold">
                    {trainer.name.slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C94129] font-semibold">
                    Assigned Studio Coach
                  </p>
                  <h3 className="font-editorial font-bold text-2xl text-[#151A19] leading-tight">
                    {trainer.name}
                  </h3>
                  <p className="text-xs text-[#5A635E] truncate">{trainer.specialization}</p>
                  <p className="text-[11px] font-mono text-[#5A635E] mt-1">{trainer.phone}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Status, Attendance & Events */}
          <div className="lg:col-span-7 space-y-6">
            {/* Membership Validity & Consistency Panel */}
            <div className="bg-white border border-[#151A19]/12 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#5A635E] font-semibold">
                    Current Membership Tier
                  </p>
                  <h2 className="font-editorial font-bold text-3xl text-[#151A19] mt-0.5">
                    {pkg?.name}
                  </h2>
                </div>
                <StatusText status={member.status} />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#5A635E]">
                    Valid {formatDate(member.startDate)} → {formatDate(member.expiryDate)}
                  </span>
                  <span className="font-mono font-semibold text-[#151A19]">
                    {daysLeft > 0 ? `${daysLeft} days remaining` : 'Renewal required'}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#F5F2EA] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${daysLeft <= 10 ? 'bg-[#FF6347]' : 'bg-[#151A19]'}`}
                    style={{ width: `${remainingPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#151A19]/8">
                <div>
                  <p className="text-[11px] text-[#5A635E]">Visits This Month</p>
                  <p className="font-mono text-2xl font-bold text-[#151A19] tabular-nums mt-0.5">
                    {member.monthlyCheckIns}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5A635E]">Active Streak</p>
                  <p className="font-mono text-2xl font-bold text-[#C94129] tabular-nums mt-0.5 inline-flex items-center gap-1">
                    <Flame className="w-5 h-5" />
                    {member.streakDays}d
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5A635E]">Balance Due</p>
                  <p className="font-mono text-2xl font-bold text-[#151A19] tabular-nums mt-0.5">
                    {formatCurrency(member.pendingBalance)}
                  </p>
                </div>
              </div>
            </div>

            {/* Upcoming Studio Classes & Events RSVP */}
            <div className="bg-white border border-[#151A19]/12 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#151A19]/10">
                <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                  UPCOMING CLASSES &amp; WORKSHOPS
                </h2>
                <Calendar className="w-4 h-4 text-[#5A635E]" />
              </div>

              <div className="mt-3 divide-y divide-[#151A19]/8">
                {events.map((evt) => {
                  const isBooked = evt.registeredMemberIds.includes(member.id);
                  const seatsLeft = evt.totalSeats - evt.registeredMemberIds.length;
                  return (
                    <div
                      key={evt.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#151A19]">{evt.title}</p>
                        <p className="text-xs text-[#5A635E] mt-0.5">
                          {formatDate(evt.date)} · {evt.time} · {evt.instructor} · {seatsLeft} seats left
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleEventRegistration(evt.id, member.id)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isBooked
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-[#151A19] text-white hover:bg-[#FF6347]'
                        }`}
                      >
                        {isBooked ? 'Reserved · Cancel' : 'Book Spot'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Attendance Log */}
            <div className="bg-white border border-[#151A19]/12 rounded-xl p-6">
              <h2 className="font-editorial font-bold text-2xl text-[#151A19] pb-3 border-b border-[#151A19]/10">
                RECENT CHECK-IN HISTORY
              </h2>
              {memberAttendance.length === 0 ? (
                <p className="text-xs text-[#5A635E] py-4">No studio check-ins recorded yet.</p>
              ) : (
                <div className="mt-2 divide-y divide-[#151A19]/8">
                  {memberAttendance.slice(0, 5).map((rec) => (
                    <div key={rec.id} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#151A19]">
                        {formatDate(rec.date)} · {rec.method}
                      </span>
                      <span className="font-mono text-[#5A635E]">{rec.checkInTime}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WORKOUT PLAN */}
      {activeTab === 'workout' && workoutPlan && (
        <div className="bg-white border border-[#151A19]/12 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#151A19]/10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#C94129] font-semibold">
                {workoutPlan.level} · {workoutPlan.durationWeeks} Week Blueprint
              </p>
              <h2 className="font-editorial font-bold text-3xl text-[#151A19] mt-0.5">
                {workoutPlan.name}
              </h2>
              <p className="text-xs text-[#5A635E] mt-1">Goal: {workoutPlan.goal}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {workoutPlan.days.map((d, idx) => (
                <button
                  key={d.dayLabel}
                  type="button"
                  onClick={() => setSelectedDayIndex(idx)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    selectedDayIndex === idx
                      ? 'bg-[#151A19] text-white'
                      : 'bg-[#F5F2EA] text-[#151A19] hover:bg-[#151A19]/10'
                  }`}
                >
                  {d.dayLabel}
                </button>
              ))}
            </div>
          </div>

          {currentWorkoutDay && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#5A635E]">
                <span className="font-semibold text-[#151A19]">Focus: {currentWorkoutDay.focus}</span>
                <span className="font-mono">Est. {currentWorkoutDay.estimatedMinutes} min</span>
              </div>

              <div className="divide-y divide-[#151A19]/10 border-t border-[#151A19]/10">
                {currentWorkoutDay.exercises.map((ex, idx) => {
                  const key = `${currentWorkoutDay.dayLabel}-${idx}`;
                  const done = Boolean(completedExercises[key]);
                  return (
                    <div
                      key={key}
                      onClick={() => handleToggleExercise(key)}
                      className={`py-4 flex items-start justify-between gap-4 cursor-pointer transition-opacity ${
                        done ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-sm border flex items-center justify-center shrink-0 ${
                            done
                              ? 'bg-[#FF6347] border-[#FF6347] text-white'
                              : 'border-[#151A19]/30'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <p className={`text-sm font-semibold ${done ? 'line-through' : 'text-[#151A19]'}`}>
                            {ex.name}
                          </p>
                          <p className="text-xs text-[#5A635E] mt-0.5">{ex.instructions}</p>
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs shrink-0">
                        <p className="font-bold text-[#151A19]">
                          {ex.sets} × {ex.reps}
                        </p>
                        <p className="text-[11px] text-[#5A635E]">Rest {ex.restSeconds}s</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DIET PLAN */}
      {activeTab === 'diet' && dietPlan && (
        <div className="space-y-6">
          <div className="bg-[#151A19] text-[#F5F2EA] rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#FF6347] font-semibold">
                Personalized Nutrition Protocol
              </p>
              <h2 className="font-editorial font-bold text-3xl text-white mt-1">{dietPlan.name}</h2>
              <p className="text-xs text-[#A8B0A8] mt-1.5 max-w-xl">{dietPlan.trainerNotes}</p>
            </div>
            <div className="grid grid-cols-4 gap-4 font-mono shrink-0">
              <div>
                <p className="text-[10px] uppercase text-[#A8B0A8]">Calories</p>
                <p className="text-xl font-bold text-white">{dietPlan.dailyCalories}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#A8B0A8]">Protein</p>
                <p className="text-xl font-bold text-[#FF6347]">{dietPlan.proteinTarget}g</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#A8B0A8]">Carbs</p>
                <p className="text-xl font-bold text-white">{dietPlan.carbsTarget}g</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#A8B0A8]">Water</p>
                <p className="text-xl font-bold text-white">{dietPlan.hydrationLiters}L</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {dietPlan.meals.map((meal) => (
              <div key={meal.slot} className="bg-white border border-[#151A19]/12 rounded-xl p-6 space-y-3">
                <div className="flex items-baseline justify-between border-b border-[#151A19]/8 pb-3">
                  <div>
                    <h3 className="font-editorial font-bold text-2xl text-[#151A19]">{meal.slot}</h3>
                    <p className="text-xs text-[#5A635E]">{meal.timeWindow}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#151A19]">{meal.calories} kcal</span>
                </div>
                <ul className="space-y-1.5 text-sm text-[#151A19]">
                  {meal.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6347] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#5A635E] pt-2 border-t border-[#151A19]/8">
                  P {meal.proteinGrams}g · C {meal.carbsGrams}g · F {meal.fatsGrams}g — {meal.recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PAYMENTS & RECEIPTS */}
      {activeTab === 'billing' && (
        <div className="bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#151A19]/10">
            <div>
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                PAYMENT HISTORY &amp; INVOICES
              </h2>
              <p className="text-xs text-[#5A635E]">Download simulated GST receipts for your membership records</p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#151A19]">
              Balance Due: {formatCurrency(member.pendingBalance)}
            </span>
          </div>

          {memberPayments.length === 0 ? (
            <p className="text-xs text-[#5A635E] py-8 text-center">No invoices recorded for this member yet.</p>
          ) : (
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[11px] uppercase tracking-[0.12em] text-[#5A635E] border-b border-[#151A19]/10">
                    <th className="py-2.5 font-semibold">Invoice No.</th>
                    <th className="py-2.5 font-semibold">Date</th>
                    <th className="py-2.5 font-semibold">Description</th>
                    <th className="py-2.5 font-semibold">Method</th>
                    <th className="py-2.5 font-semibold text-right">Amount</th>
                    <th className="py-2.5 font-semibold text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#151A19]/8">
                  {memberPayments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="py-3 font-mono font-semibold text-[#151A19]">{pay.invoiceNumber}</td>
                      <td className="py-3 text-[#5A635E]">{formatDate(pay.date)}</td>
                      <td className="py-3 text-[#151A19]">{pay.items[0]?.description || pay.paymentType}</td>
                      <td className="py-3 text-[#5A635E]">{pay.method}</td>
                      <td className="py-3 text-right font-mono font-semibold text-[#151A19] tabular-nums">
                        {formatCurrency(pay.totalAmount)}
                      </td>
                      <td className="py-3 text-right space-x-3">
                        <button
                          type="button"
                          onClick={() => setInvoiceModal(pay)}
                          className="text-xs font-semibold text-[#151A19] hover:text-[#FF6347] cursor-pointer"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadInvoicePDF(pay)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C94129] hover:underline cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PROFILE SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-[#151A19]/12 rounded-xl p-6 sm:p-8 max-w-3xl">
          <div className="pb-4 border-b border-[#151A19]/10">
            <h2 className="font-editorial font-bold text-3xl text-[#151A19]">PROFILE SETTINGS</h2>
            <p className="text-xs text-[#5A635E] mt-1">
              Keep your studio contact details, emergency contact, and training health notes up to date.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] font-semibold text-[#5A635E] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] font-semibold text-[#5A635E] mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] font-semibold text-[#5A635E] mb-1.5">
                Residential Address
              </label>
              <input
                type="text"
                value={profileAddress}
                onChange={(e) => setProfileAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] font-semibold text-[#5A635E] mb-1.5">
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] font-semibold text-[#5A635E] mb-1.5">
                  Emergency Contact Phone
                </label>
                <input
                  type="tel"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] font-semibold text-[#5A635E] mb-1.5">
                Medical / Mobility Notes for Coaches
              </label>
              <textarea
                rows={3}
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Profile Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen QR Modal */}
      <Modal
        open={qrExpanded}
        onClose={() => setQrExpanded(false)}
        title="Studio Digital Pass"
        subtitle="Present this QR pass at the Indiranagar reception turnstile."
        maxWidth="max-w-md"
      >
        <DigitalMembershipCard member={member} pkg={pkg} />
      </Modal>

      <InvoicePreviewModal payment={invoiceModal} onClose={() => setInvoiceModal(null)} />
    </div>
  );
}
