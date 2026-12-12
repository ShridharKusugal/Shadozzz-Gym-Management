import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { PublicNavbar } from '../components/public/PublicNavbar';
import { PublicFooter } from '../components/public/PublicFooter';
import { DigitalMembershipCard } from '../components/ui/DigitalMembershipCard';
import { InvoicePreviewModal } from '../components/ui/InvoicePreviewModal';
import { useGym } from '../context/GymContext';
import type { Member, PaymentMethod, PaymentRecord } from '../types/gym';
import { addDaysToDate, formatCurrency, formatDate } from '../utils/format';
import { downloadInvoicePDF } from '../utils/pdfExport';

const createAccountSchema = z
  .object({
    name: z.string().min(2, 'Please enter your full name'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().min(10, 'Enter a valid 10-digit mobile number'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type CreateAccountForm = z.infer<typeof createAccountSchema>;

const signInSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(4, 'Enter your password'),
});

type SignInForm = z.infer<typeof signInSchema>;

const STEPS = [
  { num: 1, code: '01', label: 'Select Plan' },
  { num: 2, code: '02', label: 'Your Account' },
  { num: 3, code: '03', label: 'Demo Checkout' },
  { num: 4, code: '04', label: 'Confirmation' },
];

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  subtitle: string;
  icon: typeof Smartphone;
}[] = [
  { id: 'UPI', label: 'UPI Instant', subtitle: 'GPay, PhonePe, Paytm (Demo)', icon: Smartphone },
  { id: 'Card', label: 'Credit / Debit Card', subtitle: 'Visa, Mastercard, RuPay (Demo)', icon: CreditCard },
  { id: 'Bank Transfer', label: 'Net Banking / IMPS', subtitle: 'Direct studio transfer (Demo)', icon: Landmark },
  { id: 'Cash', label: 'Pay at Front Desk', subtitle: 'Reserve online, settle at club', icon: Wallet },
];

export function JoinMembershipPage() {
  const { packageId } = useParams<{ packageId?: string }>();
  const navigate = useNavigate();
  const {
    packages,
    trainers,
    currentUser,
    pendingEnrollment,
    setPendingEnrollment,
    registerVisitorAccount,
    loginAsRole,
    logout,
    completePublicEnrollment,
  } = useGym();

  const activePackages = useMemo(() => packages.filter((p) => p.status === 'active'), [packages]);

  const initialPackageId =
    (packageId && activePackages.some((p) => p.id === packageId) ? packageId : null) ||
    (pendingEnrollment?.packageId && activePackages.some((p) => p.id === pendingEnrollment.packageId)
      ? pendingEnrollment.packageId
      : null) ||
    activePackages.find((p) => p.featured)?.id ||
    activePackages[0]?.id ||
    '';

  const [selectedPackageId, setSelectedPackageId] = useState<string>(initialPackageId);
  const [startDate, setStartDate] = useState<string>(pendingEnrollment?.startDate || '2026-12-11');
  const [preferredTrainerId, setPreferredTrainerId] = useState<string>(
    pendingEnrollment?.preferredTrainerId || trainers[0]?.id || ''
  );

  // If returning from login with a pending enrollment and already authenticated, start on step 3
  const [step, setStep] = useState<number>(() => {
    if (pendingEnrollment && currentUser) return 3;
    return 1;
  });

  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiHandle, setUpiHandle] = useState('member@okaxis');
  const [processing, setProcessing] = useState(false);

  const [completedResult, setCompletedResult] = useState<{
    member: Member;
    payment: PaymentRecord;
  } | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    if (packageId && activePackages.some((p) => p.id === packageId)) {
      setSelectedPackageId(packageId);
    }
  }, [packageId, activePackages]);

  const selectedPackage = useMemo(
    () => activePackages.find((p) => p.id === selectedPackageId) || activePackages[0],
    [activePackages, selectedPackageId]
  );

  const selectedTrainer = useMemo(
    () => trainers.find((t) => t.id === preferredTrainerId),
    [trainers, preferredTrainerId]
  );

  const subtotal = selectedPackage?.basePrice || 0;
  const taxAmount = Math.round((subtotal * (selectedPackage?.taxRate || 18)) / 100);
  const grandTotal = subtotal + taxAmount;
  const estimatedExpiry = selectedPackage ? addDaysToDate(startDate, selectedPackage.durationDays) : startDate;

  const {
    register: regCreate,
    handleSubmit: handleCreateSubmit,
    formState: { errors: createErrors },
  } = useForm<CreateAccountForm>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const {
    register: regSignIn,
    handleSubmit: handleSignInSubmit,
    formState: { errors: signInErrors },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: 'aarav.sharma@gmail.com',
      password: 'shadozzz-demo',
    },
  });

  const handleContinueFromPlan = () => {
    if (!selectedPackage) return;
    setPendingEnrollment({
      packageId: selectedPackage.id,
      startDate,
      preferredTrainerId: preferredTrainerId || undefined,
    });
    setStep(currentUser ? 3 : 2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onCreateAccount = (data: CreateAccountForm) => {
    registerVisitorAccount({
      name: data.name,
      email: data.email,
      phone: data.phone,
    });
    setPendingEnrollment({
      packageId: selectedPackage.id,
      startDate,
      preferredTrainerId: preferredTrainerId || undefined,
    });
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSignIn = (data: SignInForm) => {
    loginAsRole('member', data.email);
    setPendingEnrollment({
      packageId: selectedPackage.id,
      startDate,
      preferredTrainerId: preferredTrainerId || undefined,
    });
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickDemoMember = () => {
    loginAsRole('member');
    setPendingEnrollment({
      packageId: selectedPackage.id,
      startDate,
      preferredTrainerId: preferredTrainerId || undefined,
    });
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteEnrollment = () => {
    if (!selectedPackage || processing) return;
    setProcessing(true);
    window.setTimeout(() => {
      const result = completePublicEnrollment(paymentMethod, {
        packageId: selectedPackage.id,
        startDate,
        preferredTrainerId: preferredTrainerId || undefined,
      });
      setCompletedResult(result);
      setProcessing(false);
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 650);
  };

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#151A19] flex flex-col">
      <PublicNavbar solidAlways />

      <main className="flex-1 pt-24 pb-20">
        {/* Editorial Header Band */}
        <section className="bg-[#151A19] text-[#F5F2EA] border-b border-white/10">
          <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A8B0A8] hover:text-white transition-colors mb-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Shadozzz Studio
                </Link>
                <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl tracking-tight text-white leading-none">
                  START YOUR MEMBERSHIP.
                </h1>
                <p className="text-sm text-[#A8B0A8] mt-2.5 max-w-xl">
                  Select a training tier, configure your start date, and generate your instant digital studio pass in under two minutes.
                </p>
              </div>

              {/* 4-Step Progress Bar */}
              <div className="grid grid-cols-4 gap-2 sm:gap-4 md:min-w-[440px]">
                {STEPS.map((item) => {
                  const isActive = step === item.num;
                  const isDone = step > item.num;
                  return (
                    <button
                      key={item.num}
                      type="button"
                      disabled={item.num > step || step === 4}
                      onClick={() => {
                        if (item.num < step && step < 4) setStep(item.num);
                      }}
                      className={`text-left border-t-2 pt-2.5 transition-colors ${
                        isActive
                          ? 'border-[#FF6347] text-white'
                          : isDone
                          ? 'border-emerald-400 text-[#F5F2EA] cursor-pointer'
                          : 'border-white/15 text-[#A8B0A8]/60 cursor-default'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-mono">
                        {isDone ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <span>{item.code}</span>
                        )}
                      </div>
                      <p className="text-xs font-semibold mt-0.5 truncate">{item.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1260px] mx-auto px-5 sm:px-8 pt-10">
          <AnimatePresence mode="wait">
            {/* STEP 1: PLAN SELECTION */}
            {step === 1 && selectedPackage && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* Plan Cards */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-baseline justify-between border-b border-[#151A19]/12 pb-3">
                    <h2 className="font-editorial font-bold text-2xl tracking-wide text-[#151A19]">
                      01 · CHOOSE YOUR MEMBERSHIP TIER
                    </h2>
                    <span className="text-xs text-[#5A635E]">All plans include locker &amp; QR pass</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activePackages.map((pkg) => {
                      const isSelected = pkg.id === selectedPackage.id;
                      const total = Math.round(pkg.basePrice * (1 + pkg.taxRate / 100));
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPackageId(pkg.id)}
                          className={`text-left p-6 rounded-lg border transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#151A19] text-white border-[#151A19] shadow-lg'
                              : 'bg-white text-[#151A19] border-[#151A19]/12 hover:border-[#151A19]/35'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p
                                  className={`text-[11px] uppercase tracking-[0.16em] font-semibold ${
                                    isSelected ? 'text-[#FF6347]' : 'text-[#C94129]'
                                  }`}
                                >
                                  {pkg.durationMonths} Month{pkg.durationMonths > 1 ? 's' : ''} · {pkg.audience}
                                </p>
                                <h3 className="font-editorial font-bold text-2xl tracking-wide mt-1">
                                  {pkg.name}
                                </h3>
                              </div>
                              <span
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                                  isSelected
                                    ? 'bg-[#FF6347] border-[#FF6347] text-white'
                                    : 'border-[#151A19]/25'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" />}
                              </span>
                            </div>

                            <div className="mt-4 flex items-baseline gap-2">
                              <span className="font-mono text-2xl font-bold tabular-nums">
                                {formatCurrency(pkg.basePrice)}
                              </span>
                              <span className={`text-xs ${isSelected ? 'text-[#A8B0A8]' : 'text-[#5A635E]'}`}>
                                + {pkg.taxRate}% GST ({formatCurrency(total)} total)
                              </span>
                            </div>

                            <p
                              className={`text-xs mt-3 pb-3 border-b ${
                                isSelected
                                  ? 'text-[#F5F2EA]/80 border-white/10'
                                  : 'text-[#5A635E] border-[#151A19]/8'
                              }`}
                            >
                              PT Access: {pkg.personalTrainingAvailability}
                            </p>

                            <ul className="mt-3 space-y-1.5">
                              {pkg.includedServices.slice(0, 4).map((srv) => (
                                <li
                                  key={srv}
                                  className={`text-xs flex items-start gap-2 ${
                                    isSelected ? 'text-[#F5F2EA]/90' : 'text-[#151A19]/80'
                                  }`}
                                >
                                  <Check
                                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                      isSelected ? 'text-[#FF6347]' : 'text-[#151A19]'
                                    }`}
                                  />
                                  <span>{srv}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <p
                            className={`text-[11px] mt-4 pt-3 border-t ${
                              isSelected
                                ? 'text-[#A8B0A8] border-white/10'
                                : 'text-[#5A635E] border-[#151A19]/8'
                            }`}
                          >
                            {pkg.conditions}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Start Date & Preferred Coach */}
                  <div className="bg-white border border-[#151A19]/12 rounded-lg p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-2">
                        Preferred Activation Date
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#5A635E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/50 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-2">
                        Onboarding Coach Preference
                      </label>
                      <select
                        value={preferredTrainerId}
                        onChange={(e) => setPreferredTrainerId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/50 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                      >
                        <option value="">Assign best available studio coach</option>
                        {trainers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} — {t.specialization}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Sticky Summary Column */}
                <aside className="lg:col-span-4 bg-white border border-[#151A19]/12 rounded-lg p-6 lg:sticky lg:top-24">
                  <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#C94129]">
                    Membership Summary
                  </p>
                  <h3 className="font-editorial font-bold text-3xl text-[#151A19] mt-1">
                    {selectedPackage.name}
                  </h3>
                  <p className="text-xs text-[#5A635E] mt-1">
                    {formatDate(startDate)} → {formatDate(estimatedExpiry)} ({selectedPackage.durationDays} days)
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#151A19]/10 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">Plan Base Fee</span>
                      <span className="font-mono font-semibold tabular-nums">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">GST ({selectedPackage.taxRate}%)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(taxAmount)}</span>
                    </div>
                    {selectedTrainer && (
                      <div className="flex justify-between">
                        <span className="text-[#5A635E]">Onboarding Coach</span>
                        <span className="font-medium text-right">{selectedTrainer.name}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-3 border-t border-[#151A19]/12 text-base font-bold">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums text-[#151A19]">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleContinueFromPlan}
                    className="mt-6 w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {currentUser ? 'Continue to Demo Review' : 'Continue to Account Setup'}
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-[#5A635E] text-center mt-3">
                    No real payment is charged. Frontend demonstration flow.
                  </p>
                </aside>
              </motion.div>
            )}

            {/* STEP 2: ACCOUNT CREATION / SIGN IN */}
            {step === 2 && selectedPackage && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-7 bg-white border border-[#151A19]/12 rounded-lg p-6 sm:p-8">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A635E] hover:text-[#151A19] mb-5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Change Selected Plan
                  </button>

                  {currentUser ? (
                    <div className="space-y-6">
                      <div className="p-5 rounded-lg bg-[#F5F2EA] border border-[#151A19]/12 flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <div className="w-11 h-11 rounded-full bg-[#151A19] text-[#F5F2EA] flex items-center justify-center font-bold text-sm shrink-0">
                            {currentUser.initials}
                          </div>
                          <div>
                            <p className="text-xs uppercase tracking-[0.14em] text-[#C94129] font-semibold">
                              Signed In
                            </p>
                            <h3 className="text-lg font-bold text-[#151A19]">{currentUser.name}</h3>
                            <p className="text-xs text-[#5A635E]">{currentUser.email}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={logout}
                          className="text-xs font-semibold text-[#5A635E] hover:text-[#151A19] underline cursor-pointer"
                        >
                          Switch account
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        Proceed to Review &amp; Demo Checkout
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="font-editorial font-bold text-3xl text-[#151A19]">
                        02 · CREATE YOUR MEMBER ACCOUNT
                      </h2>
                      <p className="text-sm text-[#5A635E] mt-1">
                        Your selected <strong className="text-[#151A19]">{selectedPackage.name}</strong> plan stays reserved while you sign up or log in.
                      </p>

                      {/* Auth Tabs */}
                      <div className="mt-6 grid grid-cols-2 border-b border-[#151A19]/12">
                        <button
                          type="button"
                          onClick={() => setAuthTab('register')}
                          className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                            authTab === 'register'
                              ? 'border-[#FF6347] text-[#151A19]'
                              : 'border-transparent text-[#5A635E] hover:text-[#151A19]'
                          }`}
                        >
                          New Visitor Registration
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthTab('login')}
                          className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                            authTab === 'login'
                              ? 'border-[#FF6347] text-[#151A19]'
                              : 'border-transparent text-[#5A635E] hover:text-[#151A19]'
                          }`}
                        >
                          Existing Member Sign In
                        </button>
                      </div>

                      {authTab === 'register' ? (
                        <form onSubmit={handleCreateSubmit(onCreateAccount)} className="mt-6 space-y-4">
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                              Full Name
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Meera Krishnan"
                              {...regCreate('name')}
                              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                            />
                            {createErrors.name && (
                              <p className="text-xs text-[#C94129] mt-1">{createErrors.name.message}</p>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                                Email Address
                              </label>
                              <input
                                type="email"
                                placeholder="you@example.com"
                                {...regCreate('email')}
                                className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                              />
                              {createErrors.email && (
                                <p className="text-xs text-[#C94129] mt-1">{createErrors.email.message}</p>
                              )}
                            </div>
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                                Mobile Number
                              </label>
                              <input
                                type="tel"
                                placeholder="+91 98450 12345"
                                {...regCreate('phone')}
                                className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                              />
                              {createErrors.phone && (
                                <p className="text-xs text-[#C94129] mt-1">{createErrors.phone.message}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                                Password
                              </label>
                              <div className="relative">
                                <input
                                  type={showPass ? 'text' : 'password'}
                                  placeholder="Min. 6 characters"
                                  {...regCreate('password')}
                                  className="w-full pl-3.5 pr-10 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPass((v) => !v)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A635E] hover:text-[#151A19]"
                                >
                                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                              {createErrors.password && (
                                <p className="text-xs text-[#C94129] mt-1">{createErrors.password.message}</p>
                              )}
                            </div>
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                                Confirm Password
                              </label>
                              <div className="relative">
                                <input
                                  type={showConfirmPass ? 'text' : 'password'}
                                  placeholder="Re-enter password"
                                  {...regCreate('confirmPassword')}
                                  className="w-full pl-3.5 pr-10 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowConfirmPass((v) => !v)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A635E] hover:text-[#151A19]"
                                >
                                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                              {createErrors.confirmPassword && (
                                <p className="text-xs text-[#C94129] mt-1">{createErrors.confirmPassword.message}</p>
                              )}
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            Create Account &amp; Continue
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </form>
                      ) : (
                        <form onSubmit={handleSignInSubmit(onSignIn)} className="mt-6 space-y-4">
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                              Member Email
                            </label>
                            <input
                              type="email"
                              {...regSignIn('email')}
                              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                            />
                            {signInErrors.email && (
                              <p className="text-xs text-[#C94129] mt-1">{signInErrors.email.message}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                              Password
                            </label>
                            <input
                              type="password"
                              {...regSignIn('password')}
                              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm focus:outline-none focus:border-[#151A19]"
                            />
                            {signInErrors.password && (
                              <p className="text-xs text-[#C94129] mt-1">{signInErrors.password.message}</p>
                            )}
                          </div>
                          <button
                            type="submit"
                            className="w-full py-3.5 px-5 rounded-md bg-[#151A19] hover:bg-[#232B2A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            Sign In &amp; Keep Selected Plan
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </form>
                      )}

                      {/* 1-Click Demo Helper */}
                      <div className="mt-6 pt-5 border-t border-[#151A19]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs text-[#5A635E]">
                          Presenting a live demo? Skip form entry instantly:
                        </span>
                        <button
                          type="button"
                          onClick={handleQuickDemoMember}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md border border-[#151A19]/20 hover:bg-[#F5F2EA] text-xs font-semibold text-[#151A19] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#FF6347]" />
                          1-Click Demo Member
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Selected Plan Lock-In Card */}
                <aside className="lg:col-span-5 bg-[#151A19] text-[#F5F2EA] rounded-lg p-6 sm:p-7">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#FF6347] font-semibold">
                    Reserved Selection
                  </p>
                  <h3 className="font-editorial font-bold text-3xl text-white mt-1">
                    {selectedPackage.name}
                  </h3>
                  <p className="text-xs text-[#A8B0A8] mt-1">
                    Active from {formatDate(startDate)} to {formatDate(estimatedExpiry)}
                  </p>

                  <div className="mt-6 space-y-2.5 text-sm border-t border-white/10 pt-5">
                    <div className="flex justify-between">
                      <span className="text-[#A8B0A8]">Base Price</span>
                      <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8B0A8]">GST ({selectedPackage.taxRate}%)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(taxAmount)}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-white/10 text-base font-bold text-white">
                      <span>Total Due (Demo)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-5 border-t border-white/10 space-y-2">
                    {selectedPackage.includedServices.slice(0, 4).map((s) => (
                      <div key={s} className="flex items-start gap-2 text-xs text-[#F5F2EA]/85">
                        <Check className="w-3.5 h-3.5 text-[#FF6347] shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </aside>
              </motion.div>
            )}

            {/* STEP 3: REVIEW & SIMULATED DEMO PAYMENT PREVIEW */}
            {step === 3 && selectedPackage && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-7 space-y-6">
                  {/* Clear Demo Notice */}
                  <div className="p-4 sm:p-5 rounded-lg bg-[#FFF5F2] border border-[#FF6347]/35 flex items-start gap-3.5">
                    <ShieldCheck className="w-5 h-5 text-[#C94129] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] font-bold text-[#C94129]">
                        Simulated Demo Checkout — Frontend Preview Only
                      </p>
                      <p className="text-xs text-[#151A19]/80 mt-1 leading-relaxed">
                        No real payment gateway, bank transaction, or card charge occurs. Clicking{' '}
                        <strong>Complete Demo Enrollment</strong> generates a simulated invoice PDF and activates your digital QR studio pass in this browser session.
                      </p>
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div className="bg-white border border-[#151A19]/12 rounded-lg p-6 sm:p-8">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="font-editorial font-bold text-3xl text-[#151A19]">
                        03 · CHOOSE DEMO PAYMENT METHOD
                      </h2>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-semibold text-[#5A635E] hover:text-[#151A19] underline cursor-pointer"
                      >
                        Edit Plan
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {PAYMENT_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`text-left p-4 rounded-lg border transition-all flex items-start gap-3 cursor-pointer ${
                              active
                                ? 'bg-[#151A19] text-white border-[#151A19]'
                                : 'bg-[#F5F2EA]/50 text-[#151A19] border-[#151A19]/15 hover:border-[#151A19]/40'
                            }`}
                          >
                            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${active ? 'text-[#FF6347]' : 'text-[#5A635E]'}`} />
                            <div>
                              <p className="text-sm font-semibold">{opt.label}</p>
                              <p className={`text-xs mt-0.5 ${active ? 'text-[#A8B0A8]' : 'text-[#5A635E]'}`}>
                                {opt.subtitle}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Contextual Simulated Input Preview */}
                    <div className="mt-6 pt-5 border-t border-[#151A19]/10">
                      {paymentMethod === 'UPI' && (
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                            Demo UPI ID (Not Charged)
                          </label>
                          <input
                            type="text"
                            value={upiHandle}
                            onChange={(e) => setUpiHandle(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/40 text-sm font-mono focus:outline-none focus:border-[#151A19]"
                          />
                        </div>
                      )}
                      {paymentMethod === 'Card' && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                              Demo Card Number
                            </label>
                            <input
                              type="text"
                              readOnly
                              value="4242  ••••  ••••  4242"
                              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/15 bg-[#F5F2EA] text-sm font-mono text-[#5A635E]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A635E] mb-1.5">
                              Expiry (Demo)
                            </label>
                            <input
                              type="text"
                              readOnly
                              value="08 / 29"
                              className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/15 bg-[#F5F2EA] text-sm font-mono text-[#5A635E]"
                            />
                          </div>
                        </div>
                      )}
                      {paymentMethod === 'Bank Transfer' && (
                        <p className="text-xs text-[#5A635E] bg-[#F5F2EA] p-3.5 rounded-md">
                          Simulated IMPS/NEFT reference will be generated automatically for Shadozzz Studio Indiranagar Account.
                        </p>
                      )}
                      {paymentMethod === 'Cash' && (
                        <p className="text-xs text-[#5A635E] bg-[#F5F2EA] p-3.5 rounded-md">
                          Your membership pass is generated immediately for preview; front desk staff can verify settlement on arrival.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Final Order Review */}
                <aside className="lg:col-span-5 bg-white border border-[#151A19]/12 rounded-lg p-6 sm:p-7">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#C94129] font-semibold">
                    Final Enrollment Review
                  </p>
                  <h3 className="font-editorial font-bold text-3xl text-[#151A19] mt-1">
                    {selectedPackage.name}
                  </h3>

                  <div className="mt-5 space-y-2.5 text-xs border-y border-[#151A19]/10 py-4">
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">Member Name</span>
                      <span className="font-semibold text-[#151A19]">{currentUser?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">Email</span>
                      <span className="font-medium text-[#151A19]">{currentUser?.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">Validity Window</span>
                      <span className="font-mono text-[#151A19]">
                        {formatDate(startDate)} → {formatDate(estimatedExpiry)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">Coach Assignment</span>
                      <span className="font-medium text-[#151A19]">
                        {selectedTrainer?.name || 'Auto-assigned on arrival'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">Subtotal</span>
                      <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A635E]">GST ({selectedPackage.taxRate}%)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(taxAmount)}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-[#151A19]/12 text-lg font-bold">
                      <span>Demo Total</span>
                      <span className="font-mono tabular-nums text-[#151A19]">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleCompleteEnrollment}
                    className="mt-6 w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {processing ? (
                      <>
                        <Sparkles className="w-4 h-4 animate-spin" />
                        Generating Digital Pass &amp; Receipt...
                      </>
                    ) : (
                      <>
                        Complete Demo Enrollment
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </aside>
              </motion.div>
            )}

            {/* STEP 4: CONFIRMATION SCREEN */}
            {step === 4 && completedResult && selectedPackage && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="max-w-4xl mx-auto"
              >
                <div className="bg-white border border-[#151A19]/12 rounded-xl p-6 sm:p-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#151A19]/10">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] font-semibold text-emerald-700">
                          Enrollment Confirmed · Demo Pass Active
                        </p>
                        <h2 className="font-editorial font-extrabold text-4xl text-[#151A19] leading-tight mt-0.5">
                          WELCOME TO SHADOZZZ, {completedResult.member.name.split(' ')[0].toUpperCase()}.
                        </h2>
                      </div>
                    </div>
                    <div className="text-left sm:text-right font-mono">
                      <p className="text-[11px] uppercase text-[#5A635E]">Member ID</p>
                      <p className="text-lg font-bold text-[#151A19]">{completedResult.member.memberCode}</p>
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-6">
                      <DigitalMembershipCard
                        member={completedResult.member}
                        pkg={selectedPackage}
                      />
                    </div>

                    <div className="lg:col-span-6 space-y-5">
                      <div className="bg-[#F5F2EA] rounded-lg p-5 space-y-2.5 text-sm">
                        <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#5A635E]">
                          Demo Transaction Summary
                        </p>
                        <div className="flex justify-between">
                          <span className="text-[#5A635E]">Receipt No.</span>
                          <span className="font-mono font-semibold">{completedResult.payment.invoiceNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5A635E]">Plan</span>
                          <span className="font-semibold">{selectedPackage.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5A635E]">Method</span>
                          <span>{completedResult.payment.method} (Demo)</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-[#151A19]/10 font-bold">
                          <span>Amount Recorded</span>
                          <span className="font-mono tabular-nums">
                            {formatCurrency(completedResult.payment.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <button
                          type="button"
                          onClick={() => navigate('/dashboard/member')}
                          className="w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          Go to My Member Dashboard
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => downloadInvoicePDF(completedResult.payment)}
                            className="py-2.5 px-4 rounded-md border border-[#151A19]/20 hover:bg-[#F5F2EA] text-xs font-semibold text-[#151A19] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewInvoice(completedResult.payment)}
                            className="py-2.5 px-4 rounded-md border border-[#151A19]/20 hover:bg-[#F5F2EA] text-xs font-semibold text-[#151A19] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View Receipt
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <PublicFooter />

      <InvoicePreviewModal payment={previewInvoice} onClose={() => setPreviewInvoice(null)} />
    </div>
  );
}
