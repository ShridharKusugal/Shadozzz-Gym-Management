import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Dumbbell,
  Eye,
  EyeOff,
  KeyRound,
  User,
  X,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { DEMO_USERS, STUDIO_ASSETS } from '../data/mockData';
import type { UserRole } from '../types/gym';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid studio email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const ROLE_DESTINATIONS: Record<UserRole, string> = {
  admin: '/dashboard/admin',
  'front-desk': '/dashboard/front-desk',
  trainer: '/dashboard/trainer',
  member: '/dashboard/member',
};

const ROLE_CARDS: {
  role: UserRole;
  label: string;
  person: string;
  desc: string;
  icon: typeof Building2;
}[] = [
  {
    role: 'admin',
    label: 'Admin / Owner',
    person: 'Vikram Shinde',
    desc: 'Revenue, analytics, members, packages & reports',
    icon: Building2,
  },
  {
    role: 'front-desk',
    label: 'Front Desk Staff',
    person: 'Priya Nair',
    desc: 'QR check-in scanner, registrations & dues',
    icon: ClipboardCheck,
  },
  {
    role: 'trainer',
    label: 'Studio Coach',
    person: 'Rohan Deshmukh',
    desc: 'Assigned clients, PT sessions & workout plans',
    icon: Dumbbell,
  },
  {
    role: 'member',
    label: 'Member Portal',
    person: 'Aarav Sharma',
    desc: 'Digital QR pass, workouts, diet & receipts',
    icon: User,
  },
];

export function LoginPage() {
  const {
    loginAsRole,
    pendingEnrollment,
    pendingEventId,
    setPendingEventId,
    toggleEventRegistration,
    addToast,
  } = useGym();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('member');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: DEMO_USERS.member.email,
      password: 'shadozzz-demo',
      remember: true,
    },
  });

  const completeNavigation = (role: UserRole) => {
    if (role === 'member') {
      if (pendingEnrollment) {
        navigate('/join');
        return;
      }
      if (pendingEventId) {
        const linkedId = DEMO_USERS.member.linkedMemberId || 'mem-1';
        toggleEventRegistration(pendingEventId, linkedId);
        setPendingEventId(null);
        navigate('/dashboard/member');
        return;
      }
    }
    navigate(ROLE_DESTINATIONS[role]);
  };

  const handleQuickRole = (role: UserRole) => {
    setSelectedRole(role);
    setValue('email', DEMO_USERS[role].email);
    loginAsRole(role);
    completeNavigation(role);
  };

  const onSubmit = (data: LoginFormValues) => {
    let resolvedRole: UserRole = selectedRole;
    const lower = data.email.toLowerCase();
    if (lower.includes('vikram') || lower.includes('admin')) resolvedRole = 'admin';
    else if (lower.includes('priya') || lower.includes('desk')) resolvedRole = 'front-desk';
    else if (lower.includes('rohan') || lower.includes('trainer')) resolvedRole = 'trainer';

    loginAsRole(resolvedRole, data.email);
    completeNavigation(resolvedRole);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    addToast({
      type: 'success',
      title: 'Demo Reset Link Sent',
      description: `Simulated recovery instructions sent to ${resetEmail}.`,
    });
    setResetEmail('');
    setForgotOpen(false);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F2EA] text-[#151A19]">
      {/* Left Architectural Editorial Column */}
      <div className="relative lg:col-span-5 xl:col-span-6 bg-[#151A19] text-white flex flex-col justify-between p-7 sm:p-10 lg:p-12 min-h-[260px] lg:min-h-screen overflow-hidden">
        <img
          src={STUDIO_ASSETS.heroBoutique}
          alt="Shadozzz Gym architectural studio floor"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151A19] via-[#151A19]/65 to-[#151A19]/45" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="w-2.5 h-6 bg-[#FF6347]" />
            <span className="font-editorial font-extrabold text-2xl tracking-wider text-white">
              SHADOZZZ
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#F5F2EA]/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </Link>
        </div>

        <div className="relative z-10 max-w-md pt-12 lg:pt-0">
          <p className="text-xs uppercase tracking-[0.2em] text-[#FF6347] font-semibold">
            Member &amp; Studio Workspace
          </p>
          <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[0.94] mt-3">
            DISCIPLINE HAS AN ADDRESS.
          </h1>
          <p className="text-sm text-[#F5F2EA]/80 mt-4 leading-relaxed">
            Access your personal QR studio pass, training blueprints, and coaching schedule — or switch into Admin, Front Desk, or Coach workspace views for live demonstration.
          </p>
        </div>

        <div className="relative z-10 hidden lg:flex items-center justify-between pt-8 border-t border-white/12 text-xs text-[#A8B0A8]">
          <span>100 Feet Road, Indiranagar · Bengaluru</span>
          <span>05:30 AM – 10:30 PM Daily</span>
        </div>
      </div>

      {/* Right Authentication Column */}
      <div className="lg:col-span-7 xl:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-lg"
        >
          {pendingEnrollment && (
            <div className="mb-6 p-4 rounded-lg bg-[#FFF5F2] border border-[#FF6347]/35 text-xs text-[#151A19]">
              <p className="font-bold text-[#C94129] uppercase tracking-[0.14em]">
                Membership Plan Reserved
              </p>
              <p className="mt-1 text-[#151A19]/80">
                Sign in below to continue directly to your demo checkout with your selected tier intact.
              </p>
            </div>
          )}

          {pendingEventId && (
            <div className="mb-6 p-4 rounded-lg bg-[#FFF5F2] border border-[#FF6347]/35 text-xs text-[#151A19]">
              <p className="font-bold text-[#C94129] uppercase tracking-[0.14em]">
                Class / Event Reservation Pending
              </p>
              <p className="mt-1 text-[#151A19]/80">
                Sign in as a Member to confirm your spot automatically.
              </p>
            </div>
          )}

          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#C94129] font-semibold">
              Studio Access
            </p>
            <h2 className="font-editorial font-extrabold text-4xl text-[#151A19] mt-1">
              SIGN IN TO SHADOZZZ
            </h2>
            <p className="text-sm text-[#5A635E] mt-1.5">
              Enter your studio credentials or select a demo persona below.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="name@shadozzzgym.studio"
                className="w-full px-4 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
              />
              {errors.email && <p className="text-xs text-[#C94129] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-semibold text-[#C94129] hover:text-[#151A19] transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="w-full pl-4 pr-11 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A635E] hover:text-[#151A19]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#C94129] mt-1">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#5A635E] cursor-pointer">
                <input
                  type="checkbox"
                  {...register('remember')}
                  className="rounded border-[#151A19]/30 accent-[#151A19]"
                />
                Keep me signed in on this browser
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Sign In
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-xs text-[#5A635E] text-center mt-5">
            First time visiting Shadozzz?{' '}
            <Link to="/register" className="font-semibold text-[#151A19] underline hover:text-[#FF6347]">
              Create a member account
            </Link>{' '}
            or{' '}
            <Link to="/join" className="font-semibold text-[#C94129] underline hover:text-[#151A19]">
              explore memberships
            </Link>
          </p>

          {/* One-Click Demo Role Switcher */}
          <div className="mt-8 pt-7 border-t border-[#151A19]/12">
            <div className="flex items-center justify-between mb-3.5">
              <p className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#151A19]">
                One-Click Demo Access
              </p>
              <span className="text-[11px] text-[#5A635E]">Frontend Prototype Roles</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ROLE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.role}
                    type="button"
                    onClick={() => handleQuickRole(card.role)}
                    className="text-left p-3.5 rounded-lg bg-white border border-[#151A19]/12 hover:border-[#151A19] hover:bg-[#151A19] hover:text-white group transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tracking-wide">{card.label}</span>
                      <Icon className="w-4 h-4 text-[#FF6347]" />
                    </div>
                    <p className="text-[11px] font-medium mt-1 text-[#5A635E] group-hover:text-[#F5F2EA]">
                      {card.person}
                    </p>
                    <p className="text-[11px] mt-0.5 text-[#5A635E]/85 group-hover:text-[#A8B0A8] leading-snug">
                      {card.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151A19]/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white rounded-lg border border-[#151A19]/15 max-w-md w-full p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#151A19]/10">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#FF6347]" />
                  <h3 className="font-editorial font-bold text-2xl text-[#151A19]">
                    RESET DEMO PASSWORD
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="p-1 text-[#5A635E] hover:text-[#151A19]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleResetSubmit} className="mt-4 space-y-4">
                <p className="text-xs text-[#5A635E] leading-relaxed">
                  Enter your registered email to trigger a simulated recovery toast. (Frontend demonstration only.)
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#151A19]/20 text-sm focus:outline-none focus:border-[#151A19]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 py-2 rounded-md text-xs font-semibold text-[#5A635E] hover:text-[#151A19]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-[#151A19] text-white text-xs font-semibold hover:bg-[#FF6347] transition-colors cursor-pointer"
                  >
                    Send Demo Link
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
