import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  QrCode,
  ScanLine,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { Member, PaymentMethod, PaymentRecord } from '../types/gym';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusText } from '../components/ui/StatusText';
import { Modal } from '../components/ui/Modal';
import { InvoicePreviewModal } from '../components/ui/InvoicePreviewModal';

const quickRegSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, '10-digit phone required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  dateOfBirth: z.string().min(4, 'DOB required'),
  address: z.string().min(4, 'Address required'),
  emergencyContactName: z.string().min(2, 'Emergency contact required'),
  emergencyContactPhone: z.string().min(10, 'Emergency phone required'),
  medicalNotes: z.string().optional(),
  packageId: z.string().min(1, 'Choose a package'),
  assignedTrainerId: z.string().optional(),
  paymentMethod: z.enum(['Cash', 'UPI', 'Card', 'Bank Transfer']),
  amountPaidNow: z.number().min(0, 'Enter valid amount'),
});

type QuickRegValues = z.infer<typeof quickRegSchema>;

export function FrontDeskDashboard() {
  const { members, packages, trainers, attendance, simulateQRScan, registerMember } = useGym();

  const [searchQuery, setSearchQuery] = useState('');
  const [scanInput, setScanInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanResult, setLastScanResult] = useState<{
    member: Member | null;
    outcome: 'granted' | 'expired' | 'pending_dues' | 'not_found';
  } | null>(null);

  const [regOpen, setRegOpen] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<PaymentRecord | null>(null);

  const todayLogs = useMemo(
    () => attendance.filter((a) => a.date === '2026-12-11'),
    [attendance]
  );

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members.slice(0, 7);
    return members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.memberCode.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [members, searchQuery]);

  const activePackages = useMemo(() => packages.filter((p) => p.status === 'active'), [packages]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<QuickRegValues>({
    resolver: zodResolver(quickRegSchema),
    defaultValues: {
      gender: 'Male',
      dateOfBirth: '1995-05-15',
      packageId: activePackages[1]?.id || activePackages[0]?.id || '',
      paymentMethod: 'UPI',
      amountPaidNow: 10030,
      medicalNotes: 'No restrictions.',
    },
  });

  const chosenPkgId = watch('packageId');
  const chosenPkg = activePackages.find((p) => p.id === chosenPkgId) || activePackages[0];
  const packageTotal = chosenPkg ? Math.round(chosenPkg.basePrice * (1 + chosenPkg.taxRate / 100)) : 0;

  const triggerScan = (codeOrId: string, method: 'QR Scan' | 'Manual Entry' = 'QR Scan') => {
    if (!codeOrId.trim()) return;
    setIsScanning(true);
    window.setTimeout(() => {
      const res = simulateQRScan(codeOrId, method);
      setLastScanResult({ member: res.member, outcome: res.outcome });
      setIsScanning(false);
    }, 480);
  };

  const onSubmitRegistration = (data: QuickRegValues) => {
    const result = registerMember({
      ...data,
      medicalNotes: data.medicalNotes || 'Cleared for full training.',
      paymentMethod: data.paymentMethod as PaymentMethod,
    });
    setRegOpen(false);
    reset();
    setGeneratedInvoice(result.payment);
  };

  const pendingDuesCount = members.filter((m) => m.pendingBalance > 0).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C94129]">
            Front Desk Operations · Indiranagar Reception
          </p>
          <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl text-[#151A19] leading-none mt-1.5">
            RECEPTION &amp; QR CHECK-IN
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard/payments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#151A19]/20 bg-white hover:bg-[#151A19] hover:text-white text-xs font-semibold transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5" />
            Collect Dues ({pendingDuesCount})
          </Link>
          <button
            type="button"
            onClick={() => setRegOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Walk-In Registration
          </button>
        </div>
      </div>

      {/* Main Split: QR Turnstile Simulator + Quick Member Lookup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive QR Turnstile Scanner */}
        <section className="lg:col-span-5 bg-[#151A19] text-[#F5F2EA] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#FF6347] font-semibold">
                Simulated Access Gate
              </p>
              <h2 className="font-editorial font-bold text-2xl text-white mt-0.5">
                QR PASS VERIFICATION
              </h2>
            </div>
            <QrCode className="w-6 h-6 text-[#A8B0A8]" />
          </div>

          {/* Scanner Viewfinder */}
          <div className="relative h-44 rounded-lg bg-[#0E1211] border border-white/12 flex flex-col items-center justify-center overflow-hidden">
            <ScanLine className="w-10 h-10 text-[#A8B0A8]/50" />
            <p className="text-xs text-[#A8B0A8] mt-2">
              {isScanning ? 'Validating studio pass...' : 'Scan member QR or test presets below'}
            </p>
            <motion.div
              animate={{ y: [-72, 72, -72] }}
              transition={{ duration: isScanning ? 0.7 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-x-6 h-[2px] bg-[#FF6347] shadow-[0_0_12px_#FF6347]"
            />
          </div>

          {/* Manual Code Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerScan(scanInput, 'Manual Entry');
              setScanInput('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Enter Member ID (e.g., SHZ-1001)"
              className="flex-1 px-3.5 py-2.5 rounded-md bg-white/8 border border-white/15 text-sm text-white placeholder:text-[#A8B0A8]/60 focus:outline-none focus:border-[#FF6347]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Verify
            </button>
          </form>

          {/* Demo Test Scenarios */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8B0A8] mb-2">
              Simulate 3 Turnstile Outcomes
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => triggerScan('SHZ-1001', 'QR Scan')}
                className="p-2.5 rounded-md bg-white/8 hover:bg-emerald-500/20 border border-white/10 text-left transition-colors cursor-pointer"
              >
                <p className="text-[11px] font-semibold text-emerald-400">Active Pass</p>
                <p className="text-[10px] text-[#A8B0A8] font-mono">SHZ-1001</p>
              </button>
              <button
                type="button"
                onClick={() => triggerScan('SHZ-1003', 'QR Scan')}
                className="p-2.5 rounded-md bg-white/8 hover:bg-amber-500/20 border border-white/10 text-left transition-colors cursor-pointer"
              >
                <p className="text-[11px] font-semibold text-amber-300">Pending Dues</p>
                <p className="text-[10px] text-[#A8B0A8] font-mono">SHZ-1003</p>
              </button>
              <button
                type="button"
                onClick={() => triggerScan('SHZ-1005', 'QR Scan')}
                className="p-2.5 rounded-md bg-white/8 hover:bg-[#FF6347]/20 border border-white/10 text-left transition-colors cursor-pointer"
              >
                <p className="text-[11px] font-semibold text-[#FF6347]">Expired</p>
                <p className="text-[10px] text-[#A8B0A8] font-mono">SHZ-1005</p>
              </button>
            </div>
          </div>

          {/* Scan Result Banner */}
          {lastScanResult && (
            <div
              className={`p-4 rounded-lg border text-xs ${
                lastScanResult.outcome === 'granted'
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-100'
                  : lastScanResult.outcome === 'pending_dues'
                  ? 'bg-amber-950/60 border-amber-500/40 text-amber-100'
                  : 'bg-red-950/60 border-[#FF6347]/50 text-red-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {lastScanResult.outcome === 'granted' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : lastScanResult.outcome === 'pending_dues' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-[#FF6347] shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="font-bold uppercase tracking-wider">
                    {lastScanResult.outcome === 'granted'
                      ? 'Entry Approved'
                      : lastScanResult.outcome === 'pending_dues'
                      ? 'Entry Allowed · Balance Alert'
                      : lastScanResult.outcome === 'expired'
                      ? 'Entry Denied · Expired / Frozen'
                      : 'Pass Not Found'}
                  </p>
                  {lastScanResult.member && (
                    <p className="mt-1 opacity-90">
                      {lastScanResult.member.name} ({lastScanResult.member.memberCode}) · Valid till{' '}
                      {formatDate(lastScanResult.member.expiryDate)}
                      {lastScanResult.member.pendingBalance > 0
                        ? ` · Due ${formatCurrency(lastScanResult.member.pendingBalance)}`
                        : ''}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Instant Lookup & Today's Attendance */}
        <section className="lg:col-span-7 space-y-6">
          {/* Quick Member Lookup */}
          <div className="bg-white border border-[#151A19]/12 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#151A19]/10">
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                INSTANT MEMBER VERIFICATION
              </h2>
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 text-[#5A635E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Name, SHZ ID, or phone..."
                  className="w-full pl-9 pr-3 py-2 rounded-md border border-[#151A19]/18 bg-[#F5F2EA]/50 text-xs focus:outline-none focus:border-[#151A19]"
                />
              </div>
            </div>

            <div className="mt-2 divide-y divide-[#151A19]/8">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/dashboard/members/${m.id}`}
                        className="text-sm font-semibold text-[#151A19] hover:text-[#FF6347]"
                      >
                        {m.name}
                      </Link>
                      <span className="font-mono text-[11px] text-[#5A635E]">{m.memberCode}</span>
                    </div>
                    <p className="text-xs text-[#5A635E] mt-0.5">
                      {m.phone} · Expiry {formatDate(m.expiryDate)}
                      {m.pendingBalance > 0 && (
                        <span className="text-[#C94129] font-semibold">
                          {' '}
                          · Due {formatCurrency(m.pendingBalance)}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusText status={m.status} />
                    <button
                      type="button"
                      onClick={() => triggerScan(m.memberCode, 'Manual Entry')}
                      className="px-3 py-1.5 rounded-md bg-[#151A19] hover:bg-[#FF6347] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Check In
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Check-In Stream */}
          <div className="bg-white border border-[#151A19]/12 rounded-xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#151A19]/10">
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                TODAY’S ATTENDANCE ({todayLogs.length})
              </h2>
              <span className="font-mono text-xs text-[#5A635E]">11 DEC 2026</span>
            </div>
            <div className="mt-2 divide-y divide-[#151A19]/8 max-h-72 overflow-y-auto">
              {todayLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-[#151A19]">{log.memberName}</span>{' '}
                    <span className="font-mono text-[#5A635E]">{log.memberCode}</span>
                    <span className="text-[#5A635E]"> · {log.method}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-semibold uppercase text-[10px] tracking-wider ${
                        log.outcome === 'granted'
                          ? 'text-emerald-700'
                          : log.outcome === 'pending_dues'
                          ? 'text-amber-700'
                          : 'text-[#C94129]'
                      }`}
                    >
                      {log.outcome.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-[#5A635E]">{log.checkInTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Walk-In Registration Modal */}
      <Modal
        open={regOpen}
        onClose={() => setRegOpen(false)}
        title="Walk-In Member Registration"
        subtitle="Enroll a new studio member and generate a demo receipt & QR pass immediately."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmitRegistration)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Full Name</label>
              <input
                {...register('name')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm"
                placeholder="e.g., Aditya Rao"
              />
              {errors.name && <p className="text-xs text-[#C94129] mt-0.5">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Email</label>
              <input
                type="email"
                {...register('email')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm"
                placeholder="aditya@example.com"
              />
              {errors.email && <p className="text-xs text-[#C94129] mt-0.5">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Phone</label>
              <input
                {...register('phone')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm"
                placeholder="+91 98450 99881"
              />
              {errors.phone && <p className="text-xs text-[#C94129] mt-0.5">{errors.phone.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[#5A635E] mb-1">Gender</label>
                <select
                  {...register('gender')}
                  className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A635E] mb-1">Birth Date</label>
                <input
                  type="date"
                  {...register('dateOfBirth')}
                  className="w-full px-2.5 py-2 rounded-md border border-[#151A19]/20 text-sm"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Address</label>
              <input
                {...register('address')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm"
                placeholder="12th Main, Indiranagar, Bengaluru"
              />
              {errors.address && <p className="text-xs text-[#C94129] mt-0.5">{errors.address.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Emergency Contact</label>
              <input
                {...register('emergencyContactName')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm"
                placeholder="Contact Name"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Emergency Phone</label>
              <input
                {...register('emergencyContactPhone')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm"
                placeholder="+91 98450 00001"
              />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#F5F2EA] border border-[#151A19]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Membership Plan</label>
              <select
                {...register('packageId', {
                  onChange: (e) => {
                    const p = activePackages.find((item) => item.id === e.target.value);
                    if (p) setValue('amountPaidNow', Math.round(p.basePrice * (1 + p.taxRate / 100)));
                  },
                })}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm bg-white"
              >
                {activePackages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrency(Math.round(p.basePrice * (1 + p.taxRate / 100)))})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Assigned Coach</label>
              <select
                {...register('assignedTrainerId')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm bg-white"
              >
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">Payment Method (Demo)</label>
              <select
                {...register('paymentMethod')}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm bg-white"
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A635E] mb-1">
                Amount Paid Now (Full: {formatCurrency(packageTotal)})
              </label>
              <input
                type="number"
                {...register('amountPaidNow', { valueAsNumber: true })}
                className="w-full px-3 py-2 rounded-md border border-[#151A19]/20 text-sm font-mono bg-white"
              />
              {errors.amountPaidNow && (
                <p className="text-xs text-[#C94129] mt-0.5">{errors.amountPaidNow.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setRegOpen(false)}
              className="px-4 py-2 rounded-md text-xs font-semibold text-[#5A635E] hover:text-[#151A19]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold cursor-pointer"
            >
              Register &amp; Generate Demo Receipt
            </button>
          </div>
        </form>
      </Modal>

      <InvoicePreviewModal payment={generatedInvoice} onClose={() => setGeneratedInvoice(null)} />
    </div>
  );
}
