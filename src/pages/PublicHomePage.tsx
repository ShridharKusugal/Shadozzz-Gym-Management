import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Award,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import {
  MEMBER_TESTIMONIALS,
  STUDIO_ASSETS,
  STUDIO_FACILITIES,
} from '../data/mockData';
import type { GymEvent, Trainer } from '../types/gym';
import { formatCurrency, formatDate } from '../utils/format';
import { PublicNavbar } from '../components/public/PublicNavbar';
import { PublicFooter } from '../components/public/PublicFooter';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import {
  EDITORIAL_EASE,
  MaskedLines,
  ParallaxImage,
  Reveal,
  ScrollProgressBar,
  StudioMarquee,
} from '../components/ui/MotionPrimitives';
import { Modal } from '../components/ui/Modal';
import { PersonAvatar } from '../components/ui/StatusText';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(8, 'Enter a valid mobile number'),
  interest: z.string().min(1),
  message: z.string().min(8, 'Share a short note about your fitness goals'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function PublicHomePage() {
  const {
    packages,
    trainers,
    events,
    currentUser,
    setPendingEnrollment,
    setPendingEventId,
    toggleEventRegistration,
    addToast,
  } = useGym();
  const navigate = useNavigate();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ['0%', '22%']);
  const heroBgScale = useTransform(heroScroll, [0, 1], [1.04, 1.16]);
  const heroContentY = useTransform(heroScroll, [0, 1], ['0%', '14%']);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.78], [1, 0.15]);

  const [activeFacilityId, setActiveFacilityId] = useState(STUDIO_FACILITIES[0].id);
  const [planView, setPlanView] = useState<'cards' | 'compare'>('cards');
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<GymEvent | null>(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const activePackages = packages.filter((p) => p.status === 'active');
  const activeFacility =
    STUDIO_FACILITIES.find((f) => f.id === activeFacilityId) || STUDIO_FACILITIES[0];
  const currentTestimonial = MEMBER_TESTIMONIALS[testimonialIdx];

  // Auto-advance testimonials every 6.5s unless hovered
  useEffect(() => {
    if (sliderPaused) return;
    const timer = window.setInterval(() => {
      setSlideDir(1);
      setTestimonialIdx((i) => (i + 1) % MEMBER_TESTIMONIALS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [sliderPaused]);

  const goTestimonial = (nextIdx: number, dir: number) => {
    setSlideDir(dir);
    setTestimonialIdx(nextIdx);
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      interest: 'Book a Private Studio Tour',
    },
  });

  const handleJoinPlan = (packageId: string) => {
    setPendingEnrollment({
      packageId,
      startDate: '2026-12-12',
    });
    navigate(`/join/${packageId}`);
  };

  const handleEventBooking = (evt: GymEvent) => {
    if (!currentUser) {
      setPendingEventId(evt.id);
      addToast({
        type: 'info',
        title: 'Sign in required to reserve spot',
        description: `Create a quick member account or sign in to book ${evt.title}.`,
      });
      setSelectedEvent(null);
      navigate('/login');
      return;
    }
    const memberId = currentUser.linkedMemberId || 'mem-1';
    toggleEventRegistration(evt.id, memberId);
  };

  const onContactSubmit = (data: ContactFormValues) => {
    setContactSubmitted(true);
    addToast({
      type: 'success',
      title: 'Inquiry received (Demo)',
      description: `Thank you, ${data.name}. Our Indiranagar concierge team will reach out shortly.`,
    });
    reset();
  };

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#151A19]">
      <ScrollProgressBar />
      <PublicNavbar />

      {/* ================================================================= */}
      {/* B. HOMEPAGE FULL-SCREEN HERO SECTION WITH PARALLAX & MASK REVEAL   */}
      {/* ================================================================= */}
      <section
        id="hero"
        ref={heroRef}
        className="relative min-h-screen flex items-end pb-16 sm:pb-24 pt-28 overflow-hidden bg-[#151A19]"
      >
        <motion.div
          style={{ y: heroBgY, scale: heroBgScale }}
          initial={{ scale: 1.14, opacity: 0.75 }}
          animate={{ scale: 1.04, opacity: 1 }}
          transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={STUDIO_ASSETS.heroBoutique}
            alt="Shadozzz Gym sunlit boutique strength studio"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#151A19] via-[#151A19]/50 to-[#151A19]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#151A19]/85 via-[#151A19]/35 to-transparent" />

        <motion.div
          style={{ y: heroContentY, opacity: heroContentOpacity }}
          className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 w-full will-change-transform"
        >
          <div className="max-w-3xl space-y-6">
            <div className="flex items-center gap-3">
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                className="inline-block w-10 h-[2px] bg-[#FF6347] origin-left"
              />
              <motion.p
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.1, ease: EDITORIAL_EASE }}
                className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#FF6347] uppercase"
              >
                Indiranagar · Unisex Boutique Performance Studio
              </motion.p>
            </div>

            <MaskedLines
              as="h1"
              immediate
              delay={0.14}
              lines={['BUILD YOUR', 'STRONGER SELF.']}
              className="font-editorial font-extrabold text-[clamp(3.25rem,8vw,6.25rem)] leading-[0.94] tracking-tight text-white uppercase"
            />

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.36, ease: EDITORIAL_EASE }}
              className="text-base sm:text-lg text-[#F5F2EA]/85 max-w-xl leading-relaxed"
            >
              Shadozzz Gym pairs architectural training spaces, calibrated Eleiko strength
              equipment, and certified sports coaching into a focused club built for real,
              measurable progress.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.48, ease: EDITORIAL_EASE }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <motion.a
                href="#memberships"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold transition-colors whitespace-nowrap shadow-lg shadow-[#FF6347]/20"
              >
                Explore Memberships
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.a>
              <motion.a
                href="#about"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-md border border-white/30 hover:border-white hover:bg-white/5 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Discover Our Studio
              </motion.a>
            </motion.div>
          </div>

          {/* Bottom Editorial Strip + Animated Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.62, ease: EDITORIAL_EASE }}
            className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A8B0A8]"
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span>Open Daily · 05:30 AM – 10:30 PM</span>
              <span aria-hidden="true">·</span>
              <span>Capped Club Capacity for Zero Rack Waits</span>
              <span aria-hidden="true">·</span>
              <span>Complimentary Trial Orientation</span>
            </div>
            <a
              href="#about"
              className="inline-flex items-center gap-2 text-[#F5F2EA] hover:text-[#FF6347] transition-colors self-start sm:self-auto"
            >
              <span>Scroll to explore</span>
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-4 h-4 text-[#FF6347]" />
              </motion.span>
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Kinetic Studio Marquee Strip */}
      <StudioMarquee />

      {/* ================================================================= */}
      {/* C. ABOUT SHADOZZZ — EDITORIAL PHILOSOPHY & SCROLL STATS           */}
      {/* ================================================================= */}
      <section id="about" className="py-24 sm:py-32">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <Reveal y={18}>
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#C94129] uppercase">
                    01. About Shadozzz
                  </p>
                </Reveal>
                <MaskedLines
                  lines={['Designed for discipline,', 'crafted like a private club.']}
                  className="font-editorial font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[#151A19] uppercase"
                />
                <Reveal delay={0.14}>
                  <p className="text-base text-[#5A635E] leading-relaxed">
                    Founded in Bengaluru for lifters, runners, and busy professionals alike, Shadozzz
                    replaces loud, overcrowded mega-gyms with an intentional unisex studio. Every
                    square foot—from our oak-slatted lifting bays to our daylight cardio terrace—is
                    calibrated to remove friction between you and consistent training.
                  </p>
                </Reveal>
              </div>

              {/* Mission & Values Hairline List */}
              <div className="border-t border-[#151A19]/15 divide-y divide-[#151A19]/12">
                <Reveal delay={0.18} y={20} className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#151A19]">
                    Coaching Philosophy
                  </span>
                  <p className="sm:col-span-2 text-sm text-[#5A635E] leading-relaxed">
                    Strength first, biomechanics always. Every member starts with an InBody scan and
                    movement screen so programming fits your body, not generic templates.
                  </p>
                </Reveal>
                <Reveal delay={0.26} y={20} className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#151A19]">
                    Unisex Community
                  </span>
                  <p className="sm:col-span-2 text-sm text-[#5A635E] leading-relaxed">
                    Welcoming, respectful floor culture with capped peak-hour capacity, spotless
                    locker amenities, and dedicated coaching across all experience levels.
                  </p>
                </Reveal>
              </div>
            </div>

            {/* Editorial Studio Photography Column with Scroll Parallax */}
            <Reveal delay={0.12} y={36} className="lg:col-span-6 relative rounded-lg overflow-hidden min-h-[380px] bg-[#151A19]">
              <ParallaxImage
                src={STUDIO_ASSETS.aboutEditorial}
                alt="Shadozzz Gym warm limestone and timber strength gallery"
                className="w-full h-full min-h-[380px]"
                offset={28}
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#151A19]/90 via-[#151A19]/40 to-transparent text-white pointer-events-none">
                <p className="text-xs font-mono text-[#FF6347]">INDIRANAGAR FLAGSHIP</p>
                <p className="text-sm text-[#F5F2EA] mt-1">
                  Natural limestone, oak acoustics, and calibrated steel across three sunlit floors.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Quantitative Studio Metrics Strip — Staggered Count-Up On Scroll */}
          <div className="mt-16 pt-12 border-t border-[#151A19]/15 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Architectural Studio Space', value: 18800, suffix: ' sq.ft' },
              { label: 'Olympic & Conditioning Stations', value: 42, suffix: '+' },
              { label: 'Certified Performance Coaches', value: 6, suffix: '' },
              { label: 'Annual Member Retention', value: 94, suffix: '%' },
            ].map((stat, idx) => (
              <Reveal key={stat.label} delay={idx * 0.09} y={26}>
                <p className="font-editorial font-extrabold text-4xl sm:text-5xl text-[#151A19] tabular-nums">
                  <AnimatedCounter value={stat.value} durationMs={1250} />
                  <span className="text-[#FF6347]">{stat.suffix}</span>
                </p>
                <p className="text-xs sm:text-sm text-[#5A635E] mt-2">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* D. FACILITIES — ASYMMETRIC IMAGE-LED SHOWCASE                     */}
      {/* ================================================================= */}
      <section id="facilities" className="py-24 sm:py-32 bg-[#151A19] text-[#F5F2EA]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <Reveal y={16}>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#FF6347] uppercase">
                  02. Studio Facilities
                </p>
              </Reveal>
              <MaskedLines
                lines={['Six purpose-built zones', 'under one roof.']}
                className="font-editorial font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-white uppercase"
              />
            </div>
            <Reveal delay={0.14}>
              <p className="text-sm text-[#A8B0A8] max-w-md leading-relaxed">
                Select any training zone to inspect equipment specifications, square footage, and
                daily access hours.
              </p>
            </Reveal>
          </div>

          {/* Interactive Asymmetric Master Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Selector List with Sliding LayoutId Highlight */}
            <Reveal className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10">
              {STUDIO_FACILITIES.map((zone) => {
                const isSelected = zone.id === activeFacility.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveFacilityId(zone.id)}
                    className="relative w-full py-5 px-4 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer group"
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="facilityActiveHighlight"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 bg-white/8 pointer-events-none"
                      />
                    )}
                    <div className="relative z-10 flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums transition-colors ${
                          isSelected ? 'text-[#FF6347] font-bold' : 'text-[#A8B0A8]'
                        }`}
                      >
                        {zone.index}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`font-editorial font-bold text-2xl uppercase tracking-wide truncate transition-colors ${
                            isSelected ? 'text-white' : 'text-[#F5F2EA]/75 group-hover:text-white'
                          }`}
                        >
                          {zone.name}
                        </h3>
                        <p className="text-xs text-[#A8B0A8] mt-0.5 truncate">{zone.tagline}</p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`relative z-10 w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-[#FF6347] translate-x-1'
                          : 'text-white/30 group-hover:translate-x-1 group-hover:text-white/60'
                      }`}
                    />
                  </button>
                );
              })}
            </Reveal>

            {/* Right Active Facility Editorial Panel */}
            <Reveal delay={0.12} className="lg:col-span-7 flex flex-col">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFacility.id}
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.99 }}
                  transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                  className="flex-1 flex flex-col justify-between bg-[#1D2322] rounded-lg overflow-hidden border border-white/10"
                >
                  <div className="relative h-72 sm:h-96 overflow-hidden">
                    <motion.img
                      key={activeFacility.image}
                      src={activeFacility.image}
                      alt={activeFacility.name}
                      referrerPolicy="no-referrer"
                      initial={{ scale: 1.09 }}
                      animate={{ scale: 1.0 }}
                      transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D2322] via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-xs font-mono text-[#F5F2EA]">
                      <span>{activeFacility.areaSqFt}</span>
                      <span>{activeFacility.hours}</span>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-5">
                    <div>
                      <h3 className="font-editorial font-bold text-3xl text-white uppercase">
                        {activeFacility.name}
                      </h3>
                      <p className="text-sm text-[#A8B0A8] mt-2 leading-relaxed">
                        {activeFacility.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#F5F2EA]">
                      {activeFacility.highlights.map((item, idx) => (
                        <motion.span
                          key={item}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.08 + idx * 0.06 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Check className="w-3.5 h-3.5 text-[#FF6347]" />
                          {item}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* E. MEMBERSHIP PLANS — OPEN WITHOUT LOGIN + ANIMATED SWITCHER      */}
      {/* ================================================================= */}
      <section id="memberships" className="py-24 sm:py-32">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <Reveal y={16}>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#C94129] uppercase">
                  03. Transparent Memberships
                </p>
              </Reveal>
              <MaskedLines
                lines={['Choose the commitment', 'that fits your training.']}
                className="font-editorial font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[#151A19] uppercase"
              />
              <Reveal delay={0.14}>
                <p className="text-sm text-[#5A635E] leading-relaxed">
                  Explore every studio tier, tax breakdown, and personal training allowance upfront—no
                  account required to compare plans.
                </p>
              </Reveal>
            </div>

            {/* Interactive View Switcher with Sliding Active Background */}
            <Reveal delay={0.18} className="inline-flex p-1 bg-[#EAE5D9] rounded-md self-start md:self-auto">
              {(
                [
                  { id: 'cards', label: 'Explore Plans' },
                  { id: 'compare', label: 'Compare All Benefits' },
                ] as const
              ).map((tab) => {
                const active = planView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPlanView(tab.id)}
                    className={`relative px-4 py-2 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-white' : 'text-[#5A635E] hover:text-[#151A19]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="planViewIndicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#151A19] rounded"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </Reveal>
          </div>

          <AnimatePresence mode="wait">
            {planView === 'cards' ? (
              <motion.div
                key="plans-cards"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {activePackages.map((pkg, idx) => {
                  const totalWithTax = Math.round(pkg.basePrice * (1 + pkg.taxRate / 100));
                  const monthlyRate = Math.round(totalWithTax / Math.max(1, pkg.durationMonths));
                  const isFeatured = Boolean(pkg.featured);

                  return (
                    <motion.div
                      key={pkg.id}
                      initial={{ opacity: 0, y: 36 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.14 }}
                      transition={{ duration: 0.55, delay: idx * 0.08, ease: EDITORIAL_EASE }}
                      whileHover={{ y: -6, transition: { duration: 0.2 } }}
                      className={`rounded-lg border p-7 flex flex-col justify-between transition-shadow duration-300 ${
                        isFeatured
                          ? 'bg-[#151A19] text-white border-[#151A19] hover:shadow-2xl hover:shadow-[#151A19]/25'
                          : 'bg-white text-[#151A19] border-[#151A19]/12 hover:shadow-xl hover:shadow-[#151A19]/8'
                      }`}
                    >
                      <div className="space-y-6">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p
                              className={`text-xs font-medium ${
                                isFeatured ? 'text-[#FF6347]' : 'text-[#C94129]'
                              }`}
                            >
                              {isFeatured ? 'Most Popular · Best Value' : pkg.audience}
                            </p>
                            <h3 className="font-editorial font-bold text-3xl uppercase mt-1">
                              {pkg.name}
                            </h3>
                          </div>
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isFeatured ? 'text-[#A8B0A8]' : 'text-[#5A635E]'
                            }`}
                          >
                            {pkg.durationMonths} {pkg.durationMonths === 1 ? 'Month' : 'Months'}
                          </span>
                        </div>

                        <div className="pb-6 border-b border-current/12">
                          <div className="flex items-baseline gap-2">
                            <span className="font-editorial font-extrabold text-5xl tabular-nums">
                              {formatCurrency(totalWithTax)}
                            </span>
                            <span
                              className={`text-xs ${
                                isFeatured ? 'text-[#A8B0A8]' : 'text-[#5A635E]'
                              }`}
                            >
                              incl. {pkg.taxRate}% GST
                            </span>
                          </div>
                          <p
                            className={`text-xs font-mono mt-1.5 tabular-nums ${
                              isFeatured ? 'text-[#A8B0A8]' : 'text-[#5A635E]'
                            }`}
                          >
                            Base {formatCurrency(pkg.basePrice)} · Approx.{' '}
                            {formatCurrency(monthlyRate)}/mo
                          </p>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <p
                              className={`text-[11px] font-semibold uppercase tracking-wider mb-2.5 ${
                                isFeatured ? 'text-[#A8B0A8]' : 'text-[#5A635E]'
                              }`}
                            >
                              Facilities &amp; Benefits
                            </p>
                            <ul className="space-y-2.5 text-sm">
                              {pkg.includedServices.map((srv) => (
                                <li key={srv} className="flex items-start gap-2.5">
                                  <Check className="w-4 h-4 text-[#FF6347] shrink-0 mt-0.5" />
                                  <span
                                    className={isFeatured ? 'text-[#F5F2EA]/90' : 'text-[#151A19]/85'}
                                  >
                                    {srv}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div
                            className={`pt-3 border-t text-xs space-y-1.5 ${
                              isFeatured
                                ? 'border-white/10 text-[#A8B0A8]'
                                : 'border-[#151A19]/10 text-[#5A635E]'
                            }`}
                          >
                            <p>
                              <strong className={isFeatured ? 'text-white' : 'text-[#151A19]'}>
                                Personal Training:
                              </strong>{' '}
                              {pkg.personalTrainingAvailability}
                            </p>
                            <p>
                              <strong className={isFeatured ? 'text-white' : 'text-[#151A19]'}>
                                Conditions:
                              </strong>{' '}
                              {pkg.conditions}
                            </p>
                          </div>
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleJoinPlan(pkg.id)}
                        className={`group mt-8 w-full py-3.5 px-5 rounded-md font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          isFeatured
                            ? 'bg-[#FF6347] hover:bg-[#E55036] text-white'
                            : 'bg-[#151A19] hover:bg-[#FF6347] text-white'
                        }`}
                      >
                        Join This Plan
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </motion.button>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              /* Interactive Comparison Matrix */
              <motion.div
                key="plans-compare"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                className="bg-white border border-[#151A19]/12 rounded-lg overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#151A19] text-white text-xs">
                        <th className="py-4 px-6 font-semibold">Membership Tier</th>
                        <th className="py-4 px-4 font-semibold">Duration</th>
                        <th className="py-4 px-4 font-semibold">Total Price (incl. GST)</th>
                        <th className="py-4 px-4 font-semibold">Personal Training</th>
                        <th className="py-4 px-4 font-semibold">Conditions &amp; Freeze</th>
                        <th className="py-4 px-6 font-semibold text-right">Select</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#151A19]/10 text-sm">
                      {activePackages.map((pkg) => {
                        const total = Math.round(pkg.basePrice * (1 + pkg.taxRate / 100));
                        return (
                          <tr key={pkg.id} className="hover:bg-[#F5F2EA]/60 transition-colors">
                            <td className="py-4 px-6">
                              <p className="font-bold text-[#151A19]">{pkg.name}</p>
                              <p className="text-xs text-[#5A635E]">{pkg.audience}</p>
                            </td>
                            <td className="py-4 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                              {pkg.durationMonths} Mo ({pkg.durationDays}d)
                            </td>
                            <td className="py-4 px-4 font-mono font-bold text-[#151A19] tabular-nums whitespace-nowrap">
                              {formatCurrency(total)}
                            </td>
                            <td className="py-4 px-4 text-xs text-[#5A635E]">
                              {pkg.personalTrainingAvailability}
                            </td>
                            <td className="py-4 px-4 text-xs text-[#5A635E] max-w-xs">
                              {pkg.conditions}
                            </td>
                            <td className="py-4 px-6 text-right whitespace-nowrap">
                              <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleJoinPlan(pkg.id)}
                                className="px-4 py-2 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Join This Plan
                              </motion.button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ================================================================= */}
      {/* F. TRAINERS — STAGGERED EDITORIAL COACHING ROSTER                 */}
      {/* ================================================================= */}
      <section id="trainers" className="py-24 sm:py-32 bg-white border-y border-[#151A19]/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <Reveal y={16}>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#C94129] uppercase">
                  04. Coaching Team
                </p>
              </Reveal>
              <MaskedLines
                lines={['Guided by certified', 'performance specialists.']}
                className="font-editorial font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[#151A19] uppercase"
              />
            </div>
            <Reveal delay={0.14}>
              <p className="text-sm text-[#5A635E] max-w-md leading-relaxed">
                Every coach at Shadozzz holds internationally accredited strength, nutrition, or
                rehabilitation credentials—never unverified floor instructors.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trainers.slice(0, 4).map((trainer, idx) => (
              <motion.div
                key={trainer.id}
                initial={{ opacity: 0, y: 38 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.58, delay: idx * 0.09, ease: EDITORIAL_EASE }}
                whileHover={{ y: -6, transition: { duration: 0.22 } }}
                className="group flex flex-col justify-between bg-[#F5F2EA] rounded-lg overflow-hidden border border-[#151A19]/10 hover:shadow-xl hover:shadow-[#151A19]/10 transition-shadow duration-300"
              >
                <div>
                  <div className="relative aspect-[4/4] bg-[#151A19] overflow-hidden">
                    {trainer.avatar ? (
                      <img
                        src={trainer.avatar}
                        alt={trainer.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-108"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-editorial text-5xl text-white">
                        {trainer.name.slice(0, 2)}
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#151A19]/85 to-transparent" />
                    <span className="absolute bottom-3 left-4 text-xs font-mono text-[#F5F2EA]">
                      {trainer.experienceYears} yrs experience
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div>
                      <p className="text-xs font-semibold text-[#C94129]">
                        {trainer.specialization}
                      </p>
                      <h3 className="font-editorial font-bold text-2xl text-[#151A19] uppercase mt-0.5">
                        {trainer.name}
                      </h3>
                    </div>
                    <p className="text-xs text-[#5A635E] leading-relaxed line-clamp-3">
                      {trainer.bio}
                    </p>
                    <p className="text-[11px] font-mono text-[#151A19]/70 pt-1">
                      {trainer.certifications.slice(0, 2).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedTrainer(trainer)}
                    className="w-full py-2.5 rounded-md border border-[#151A19]/20 hover:bg-[#151A19] hover:text-white text-[#151A19] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    View Profile
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* G. CLASSES & EVENTS — STAGGERED CARDS + ANIMATED CAPACITY BARS    */}
      {/* ================================================================= */}
      <section id="events" className="py-24 sm:py-32">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <Reveal y={16}>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#C94129] uppercase">
                  05. Classes &amp; Workshops
                </p>
              </Reveal>
              <MaskedLines
                lines={['Train together in', 'specialty clinics.']}
                className="font-editorial font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[#151A19] uppercase"
              />
            </div>
            <Reveal delay={0.14}>
              <p className="text-sm text-[#5A635E] max-w-md leading-relaxed">
                Browse upcoming studio events and capped small-group workshops openly. Sign in only
                when you are ready to reserve your seat.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((evt, idx) => {
              const seatsLeft = Math.max(0, evt.totalSeats - evt.registeredMemberIds.length);
              const fillPct = Math.round((evt.registeredMemberIds.length / Math.max(1, evt.totalSeats)) * 100);
              return (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, y: 34 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: EDITORIAL_EASE }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className="group bg-white border border-[#151A19]/12 rounded-lg overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:shadow-xl hover:shadow-[#151A19]/8 transition-shadow duration-300"
                >
                  <div className="sm:col-span-5 relative min-h-[210px] bg-[#151A19] overflow-hidden">
                    {evt.coverImage && (
                      <img
                        src={evt.coverImage}
                        alt={evt.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#151A19]/75 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3.5 font-mono text-xs text-white font-semibold tabular-nums">
                      {evt.entryFee === 0 ? 'Complimentary' : formatCurrency(evt.entryFee)}
                    </span>
                  </div>

                  <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-[#C94129] font-semibold">
                        {evt.category} · Coach {evt.instructor}
                      </p>
                      <h3 className="font-editorial font-bold text-2xl text-[#151A19] uppercase leading-tight">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-[#5A635E] leading-relaxed line-clamp-2">
                        {evt.description}
                      </p>

                      {/* Animated Seat Capacity Bar */}
                      <div className="pt-2">
                        <div className="h-1.5 rounded-full bg-[#F5F2EA] overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: fillPct / 100 }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{ duration: 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
                            className="h-full bg-[#FF6347] origin-left rounded-full"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#151A19]/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs font-mono text-[#5A635E] tabular-nums">
                        <p className="text-[#151A19] font-semibold">{formatDate(evt.date)}</p>
                        <p>
                          {evt.time} · {seatsLeft} seats left
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedEvent(evt)}
                        className="px-4 py-2 rounded-md bg-[#151A19] hover:bg-[#FF6347] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        View Details
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* H. TESTIMONIALS — AUTO-ADVANCING DIRECTIONAL EDITORIAL SLIDER     */}
      {/* ================================================================= */}
      <section
        onMouseEnter={() => setSliderPaused(true)}
        onMouseLeave={() => setSliderPaused(false)}
        className="py-24 sm:py-28 bg-[#151A19] text-[#F5F2EA] overflow-hidden"
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-white/12">
            <div>
              <Reveal y={14}>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#FF6347] uppercase">
                  06. Member Outcomes
                </p>
              </Reveal>
              <MaskedLines
                lines={['Real results inside the studio.']}
                className="font-editorial font-bold text-4xl sm:text-5xl text-white uppercase mt-2"
              />
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  goTestimonial(
                    (testimonialIdx - 1 + MEMBER_TESTIMONIALS.length) % MEMBER_TESTIMONIALS.length,
                    -1
                  )
                }
                className="w-11 h-11 rounded-md border border-white/20 hover:border-[#FF6347] hover:bg-white/5 flex items-center justify-center text-white transition-colors cursor-pointer"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  goTestimonial((testimonialIdx + 1) % MEMBER_TESTIMONIALS.length, 1)
                }
                className="w-11 h-11 rounded-md border border-white/20 hover:border-[#FF6347] hover:bg-white/5 flex items-center justify-center text-white transition-colors cursor-pointer"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          <div className="pt-10 min-h-[250px]">
            <AnimatePresence mode="wait" custom={slideDir}>
              <motion.div
                key={currentTestimonial.id}
                initial={{ opacity: 0, x: slideDir * 44 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -slideDir * 44 }}
                transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                className="space-y-8"
              >
                <blockquote className="font-editorial text-2xl sm:text-4xl leading-snug text-white max-w-4xl">
                  “{currentTestimonial.quote}”
                </blockquote>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-lg font-editorial font-bold text-lg flex items-center justify-center ${currentTestimonial.avatarTone}`}
                    >
                      {currentTestimonial.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-base text-white">
                        {currentTestimonial.name}
                      </p>
                      <p className="text-xs text-[#A8B0A8]">
                        {currentTestimonial.membershipTier} · {currentTestimonial.memberSince}
                      </p>
                    </div>
                  </div>

                  <p className="font-mono text-xs text-[#FF6347] font-semibold">
                    {currentTestimonial.outcome}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slider Indicators with Animated Auto-Play Progress */}
            <div className="mt-10 flex items-center gap-2.5">
              {MEMBER_TESTIMONIALS.map((t, idx) => {
                const isActive = idx === testimonialIdx;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goTestimonial(idx, idx > testimonialIdx ? 1 : -1)}
                    aria-label={`View testimonial from ${t.name}`}
                    className={`relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${
                      isActive ? 'w-14 bg-white/20' : 'w-4 bg-white/25 hover:bg-white/45'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        key={`${t.id}-${sliderPaused ? 'p' : 'r'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: sliderPaused ? 0.5 : 1 }}
                        transition={{ duration: sliderPaused ? 0.2 : 6.5, ease: 'linear' }}
                        className="absolute inset-0 bg-[#FF6347] origin-left"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* I. CONTACT & LOCATION WITH ANIMATED STUDIO RADAR MAP              */}
      {/* ================================================================= */}
      <section id="contact" className="py-24 sm:py-32">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Location Info + Architectural Neighborhood Map */}
            <Reveal className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#C94129] uppercase">
                  07. Visit Shadozzz
                </p>
                <MaskedLines
                  lines={['Book a studio tour or', 'ask our concierge.']}
                  className="font-editorial font-bold text-4xl sm:text-5xl leading-[0.98] text-[#151A19] uppercase"
                />
              </div>

              <div className="space-y-4 text-sm text-[#5A635E]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#FF6347] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#151A19]">Indiranagar Flagship Studio</p>
                    <p>42 Apex Boulevard, 12th Main Road, HAL 2nd Stage, Bengaluru 560038</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#FF6347] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#151A19]">Opening Hours</p>
                    <p>Monday – Saturday: 05:30 AM – 10:30 PM</p>
                    <p>Sunday: 06:30 AM – 08:30 PM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#FF6347] shrink-0" />
                  <span className="font-mono text-xs text-[#151A19]">+91 98450 22109</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#FF6347] shrink-0" />
                  <span className="text-[#151A19]">hello@shadozzzgym.studio</span>
                </div>
              </div>

              {/* Stylized Architectural Studio Map Graphic with Animated Radar Rings */}
              <div className="relative rounded-lg overflow-hidden border border-[#151A19]/15 bg-[#151A19] p-6 text-white">
                <svg
                  viewBox="0 0 420 180"
                  className="w-full h-40 opacity-90"
                  aria-label="Indiranagar studio street map graphic"
                >
                  <rect width="420" height="180" fill="#151A19" />
                  <path
                    d="M0 55 H420 M0 125 H420 M95 0 V180 M215 0 V180 M335 0 V180"
                    stroke="#2D3533"
                    strokeWidth="2"
                  />
                  <path
                    d="M0 90 Q140 85 215 90 T420 82"
                    stroke="#5A635E"
                    strokeWidth="4"
                    fill="none"
                  />
                  <rect x="235" y="18" width="76" height="28" fill="#1F2624" stroke="#36403D" />
                  <rect x="115" y="136" width="84" height="30" fill="#1F2624" stroke="#36403D" />

                  {/* Animated Radar Ripples */}
                  <motion.circle
                    cx="215"
                    cy="90"
                    r="12"
                    fill="none"
                    stroke="#FF6347"
                    strokeWidth="1.5"
                    initial={{ scale: 0.8, opacity: 0.7 }}
                    animate={{ scale: 2.8, opacity: 0 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                    style={{ transformOrigin: '215px 90px' }}
                  />
                  <motion.circle
                    cx="215"
                    cy="90"
                    r="12"
                    fill="none"
                    stroke="#FF6347"
                    strokeWidth="1.5"
                    initial={{ scale: 0.8, opacity: 0.7 }}
                    animate={{ scale: 2.8, opacity: 0 }}
                    transition={{ duration: 2.4, delay: 1.2, repeat: Infinity, ease: 'easeOut' }}
                    style={{ transformOrigin: '215px 90px' }}
                  />
                  <circle cx="215" cy="90" r="7" fill="#FF6347" />
                  <text x="232" y="87" fill="#F5F2EA" fontSize="11" fontWeight="700" fontFamily="monospace">
                    SHADOZZZ STUDIO
                  </text>
                  <text x="232" y="102" fill="#A8B0A8" fontSize="9" fontFamily="monospace">
                    12th Main · 4 min from Metro
                  </text>
                </svg>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#A8B0A8]">
                  <span>Dedicated Basement Valet Parking</span>
                  <span className="font-mono text-[#FF6347]">12.9716° N, 77.6412° E</span>
                </div>
              </div>
            </Reveal>

            {/* Contact Inquiry Form */}
            <Reveal delay={0.14} className="lg:col-span-7 bg-white border border-[#151A19]/12 rounded-lg p-7 sm:p-10">
              <AnimatePresence mode="wait">
                {contactSubmitted ? (
                  <motion.div
                    key="contact-done"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    >
                      <CheckCircle2 className="w-14 h-14 text-emerald-600" />
                    </motion.div>
                    <h3 className="font-editorial font-bold text-3xl text-[#151A19] uppercase">
                      Message Sent to Concierge
                    </h3>
                    <p className="text-sm text-[#5A635E] max-w-md">
                      Thank you for reaching out to Shadozzz Gym. This simulated inquiry confirms our
                      frontend form validation and confirmation flow.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="mt-2 px-5 py-2.5 rounded-md bg-[#151A19] hover:bg-[#FF6347] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit(onContactSubmit)}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-editorial font-bold text-3xl text-[#151A19] uppercase">
                        Schedule a Visit
                      </h3>
                      <p className="text-xs text-[#5A635E] mt-1">
                        Tell us what you are training for and we will arrange a complimentary studio
                        walkthrough.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#151A19] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          {...register('name')}
                          placeholder="e.g. Siddharth Nair"
                          className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/50 focus:bg-white focus:border-[#151A19] outline-none transition-colors"
                        />
                        {errors.name && (
                          <p className="text-xs text-[#C94129] mt-1">{errors.name.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#151A19] mb-1.5">
                          Mobile Number *
                        </label>
                        <input
                          {...register('phone')}
                          placeholder="+91 98451 00000"
                          className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/50 focus:bg-white focus:border-[#151A19] outline-none transition-colors"
                        />
                        {errors.phone && (
                          <p className="text-xs text-[#C94129] mt-1">{errors.phone.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#151A19] mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          {...register('email')}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/50 focus:bg-white focus:border-[#151A19] outline-none transition-colors"
                        />
                        {errors.email && (
                          <p className="text-xs text-[#C94129] mt-1">{errors.email.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#151A19] mb-1.5">
                          Inquiry Topic
                        </label>
                        <select
                          {...register('interest')}
                          className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#151A19]/20 bg-white focus:border-[#151A19] outline-none"
                        >
                          <option value="Book a Private Studio Tour">Book a Private Studio Tour</option>
                          <option value="Personal Training Consultation">Personal Training Consultation</option>
                          <option value="Corporate Wellness Membership">Corporate Wellness Membership</option>
                          <option value="General Membership Question">General Membership Question</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#151A19] mb-1.5">
                        Your Goals or Message *
                      </label>
                      <textarea
                        rows={4}
                        {...register('message')}
                        placeholder="Let us know your preferred time to visit or any questions about coaching..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#151A19]/20 bg-[#F5F2EA]/50 focus:bg-white focus:border-[#151A19] outline-none transition-colors"
                      />
                      {errors.message && (
                        <p className="text-xs text-[#C94129] mt-1">{errors.message.message}</p>
                      )}
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ y: -1, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="group px-7 py-3.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      Submit Concierge Inquiry
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </Reveal>
          </div>
        </div>
      </section>

      <PublicFooter />

      {/* ================================================================= */}
      {/* TRAINER PROFILE MODAL                                             */}
      {/* ================================================================= */}
      <Modal
        open={Boolean(selectedTrainer)}
        onClose={() => setSelectedTrainer(null)}
        title={selectedTrainer?.name || ''}
        subtitle={
          selectedTrainer
            ? `${selectedTrainer.specialization} · ${selectedTrainer.experienceYears} Years Experience`
            : ''
        }
        size="lg"
      >
        {selectedTrainer && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <PersonAvatar
                name={selectedTrainer.name}
                src={selectedTrainer.avatar}
                tone={selectedTrainer.avatarTone}
                size="xl"
              />
              <div className="space-y-2">
                <p className="text-sm text-[#5A635E] leading-relaxed">{selectedTrainer.bio}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#151A19] pt-1">
                  <Award className="w-4 h-4 text-[#FF6347]" />
                  <span>{selectedTrainer.certifications.join(' · ')}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-[#151A19]/12 pt-4">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-[#5A635E] mb-3">
                Sample Weekly Coaching Schedule
              </h4>
              <div className="divide-y divide-[#151A19]/10 text-xs">
                {selectedTrainer.schedule.slice(0, 4).map((slot, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between">
                    <span className="font-semibold text-[#151A19]">
                      {slot.day} · {slot.time}
                    </span>
                    <span className="text-[#5A635E]">{slot.sessionTitle}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedTrainer(null)}
                className="px-4 py-2.5 rounded-md border border-[#151A19]/20 text-xs font-semibold text-[#151A19] cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const tId = selectedTrainer.id;
                  setPendingEnrollment({
                    packageId: 'pkg-pt-hybrid',
                    startDate: '2026-12-12',
                    preferredTrainerId: tId,
                  });
                  setSelectedTrainer(null);
                  navigate('/join/pkg-pt-hybrid');
                }}
                className="px-5 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold cursor-pointer"
              >
                Train With {selectedTrainer.name.split(' ')[0]}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ================================================================= */}
      {/* EVENT DETAILS MODAL (PUBLIC VIEW + AUTH-GATED BOOKING)            */}
      {/* ================================================================= */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || ''}
        subtitle={
          selectedEvent
            ? `${selectedEvent.category} · Led by ${selectedEvent.instructor}`
            : ''
        }
        size="md"
      >
        {selectedEvent && (
          <div className="space-y-5">
            {selectedEvent.coverImage && (
              <img
                src={selectedEvent.coverImage}
                alt={selectedEvent.title}
                referrerPolicy="no-referrer"
                className="w-full h-48 object-cover rounded-lg"
              />
            )}
            <p className="text-sm text-[#5A635E] leading-relaxed">{selectedEvent.description}</p>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-[#F5F2EA] text-xs">
              <div>
                <p className="text-[#5A635E] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#FF6347]" /> Date &amp; Time
                </p>
                <p className="font-semibold text-[#151A19] mt-1">
                  {formatDate(selectedEvent.date)} · {selectedEvent.time}
                </p>
              </div>
              <div>
                <p className="text-[#5A635E] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF6347]" /> Venue &amp; Fee
                </p>
                <p className="font-semibold text-[#151A19] mt-1">
                  {selectedEvent.venue} ·{' '}
                  {selectedEvent.entryFee === 0 ? 'Free' : formatCurrency(selectedEvent.entryFee)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#151A19]/10">
              <span className="text-xs font-mono text-[#5A635E] tabular-nums">
                {Math.max(0, selectedEvent.totalSeats - selectedEvent.registeredMemberIds.length)}{' '}
                of {selectedEvent.totalSeats} seats open
              </span>

              <button
                type="button"
                onClick={() => handleEventBooking(selectedEvent)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                {currentUser
                  ? selectedEvent.registeredMemberIds.includes(
                      currentUser.linkedMemberId || 'mem-1'
                    )
                    ? 'Cancel Reservation'
                    : 'Reserve My Spot'
                  : 'Sign In to Reserve Spot'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
