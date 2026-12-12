import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { STUDIO_ASSETS } from '../data/mockData';

const registerSchema = z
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

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { registerVisitorAccount, pendingEnrollment } = useGym();
  const navigate = useNavigate();

  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerVisitorAccount({
      name: data.name,
      email: data.email,
      phone: data.phone,
    });
    navigate('/join');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F2EA] text-[#151A19]">
      {/* Left Architectural Editorial Column */}
      <div className="relative lg:col-span-5 xl:col-span-6 bg-[#151A19] text-white flex flex-col justify-between p-7 sm:p-10 lg:p-12 min-h-[240px] lg:min-h-screen overflow-hidden">
        <img
          src={STUDIO_ASSETS.aboutEditorial}
          alt="Shadozzz boutique training space"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151A19] via-[#151A19]/65 to-[#151A19]/40" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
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

        <div className="relative z-10 max-w-md pt-10 lg:pt-0">
          <p className="text-xs uppercase tracking-[0.2em] text-[#FF6347] font-semibold">
            New Member Onboarding
          </p>
          <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[0.94] mt-3">
            BEGIN YOUR TRAINING CHAPTER.
          </h1>
          <p className="text-sm text-[#F5F2EA]/80 mt-4 leading-relaxed">
            Create your studio profile in seconds. Right after registration, you will confirm your membership tier and generate your instant QR check-in pass.
          </p>
        </div>

        <div className="relative z-10 hidden lg:flex items-center gap-2 pt-8 border-t border-white/12 text-xs text-[#A8B0A8]">
          <ShieldCheck className="w-4 h-4 text-[#FF6347]" />
          <span>Frontend demonstration — credentials remain strictly in local browser session.</span>
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="lg:col-span-7 xl:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-lg"
        >
          {pendingEnrollment && (
            <div className="mb-6 p-4 rounded-lg bg-[#FFF5F2] border border-[#FF6347]/35 text-xs">
              <p className="font-bold text-[#C94129] uppercase tracking-[0.14em]">
                Selected Plan Preserved
              </p>
              <p className="mt-1 text-[#151A19]/80">
                Complete your profile below and we will take you straight to your demo checkout summary.
              </p>
            </div>
          )}

          <p className="text-xs uppercase tracking-[0.18em] text-[#C94129] font-semibold">
            Create Account
          </p>
          <h2 className="font-editorial font-extrabold text-4xl text-[#151A19] mt-1">
            JOIN SHADOZZZ STUDIO
          </h2>
          <p className="text-sm text-[#5A635E] mt-1.5">
            Already have a studio login?{' '}
            <Link to="/login" className="font-semibold text-[#151A19] underline hover:text-[#FF6347]">
              Sign in here
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="e.g., Kabir Malhotra"
                {...register('name')}
                className="w-full px-4 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
              />
              {errors.name && <p className="text-xs text-[#C94129] mt-1">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="w-full px-4 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                />
                {errors.email && <p className="text-xs text-[#C94129] mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98450 54321"
                  {...register('phone')}
                  className="w-full px-4 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                />
                {errors.phone && <p className="text-xs text-[#C94129] mt-1">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Min. 6 characters"
                    {...register('password')}
                    className="w-full pl-4 pr-10 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A635E] hover:text-[#151A19]"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-[#C94129] mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-semibold text-[#5A635E] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    placeholder="Re-enter password"
                    {...register('confirmPassword')}
                    className="w-full pl-4 pr-10 py-3 rounded-md bg-white border border-[#151A19]/18 text-sm text-[#151A19] focus:outline-none focus:border-[#151A19]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A635E] hover:text-[#151A19]"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-[#C94129] mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
            >
              Create Account &amp; Choose Plan
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
