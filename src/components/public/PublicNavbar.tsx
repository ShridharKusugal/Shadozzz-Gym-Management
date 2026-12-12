import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import type { UserRole } from '../../types/gym';

const ROLE_HOME: Record<UserRole, string> = {
  admin: '/dashboard/admin',
  'front-desk': '/dashboard/front-desk',
  trainer: '/dashboard/trainer',
  member: '/dashboard/member',
};

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'About Us', href: '#about' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Membership Plans', href: '#memberships' },
  { label: 'Trainers', href: '#trainers' },
  { label: 'Classes & Events', href: '#events' },
  { label: 'Contact', href: '#contact' },
];

export function PublicNavbar({ solidAlways = false }: { solidAlways?: boolean }) {
  const { currentUser } = useGym();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSolid = solidAlways || scrolled;

  const handleAnchorClick = (href: string) => {
    setDrawerOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          isSolid
            ? 'bg-[#151A19]/96 backdrop-blur-md border-b border-white/10 py-3.5 shadow-lg shadow-black/15'
            : 'bg-gradient-to-b from-[#151A19]/75 to-transparent py-5'
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <span className="w-2.5 h-6 bg-[#FF6347] transition-transform group-hover:scale-y-110" />
            <span className="font-editorial font-extrabold text-2xl tracking-wider text-white leading-none">
              SHADOZZZ
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-[#F5F2EA]/85">
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleAnchorClick(item.href)}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 relative py-1 after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#FF6347] after:transition-all cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {currentUser ? (
              <Link
                to={ROLE_HOME[currentUser.role]}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#F5F2EA] hover:text-[#FF6347] transition-colors whitespace-nowrap"
              >
                Dashboard ({currentUser.name.split(' ')[0]})
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-[13px] font-semibold text-[#F5F2EA] hover:text-white transition-colors whitespace-nowrap px-2 py-1.5"
              >
                Login
              </Link>
            )}

            <Link
              to="/join"
              className="px-5 py-2.5 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Join Now
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="xl:hidden p-2 rounded-md text-white hover:bg-white/10 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </motion.header>

      {/* Mobile Animated Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-[#151A19]/75 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 w-80 max-w-[86vw] bg-[#151A19] text-white p-6 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-5 bg-[#FF6347]" />
                    <span className="font-editorial font-extrabold text-2xl tracking-wider">
                      SHADOZZZ
                    </span>
                  </div>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="p-2 text-[#A8B0A8] hover:text-white rounded-md"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => handleAnchorClick(item.href)}
                      className="text-left py-3 px-2 text-lg font-editorial tracking-wide text-[#F5F2EA] hover:text-[#FF6347] border-b border-white/6 transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="space-y-3 pt-6 border-t border-white/10">
                {currentUser ? (
                  <Link
                    to={ROLE_HOME[currentUser.role]}
                    onClick={() => setDrawerOpen(false)}
                    className="w-full py-3 px-4 rounded-md bg-white/10 hover:bg-white/15 text-white text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    Open Dashboard
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full py-3 px-4 rounded-md border border-white/20 text-white text-sm font-semibold text-center block hover:bg-white/8"
                  >
                    Member &amp; Staff Login
                  </Link>
                )}
                <Link
                  to="/join"
                  onClick={() => setDrawerOpen(false)}
                  className="w-full py-3 px-4 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-sm font-semibold text-center block"
                >
                  Join Shadozzz Now
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
