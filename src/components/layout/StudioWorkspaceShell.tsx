import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  RotateCcw,
  X,
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import type { UserRole } from '../../types/gym';

interface NavItem {
  label: string;
  to: string;
  roles: UserRole[];
}

const WORKSPACE_NAV: NavItem[] = [
  { label: 'Executive', to: '/dashboard/admin', roles: ['admin'] },
  { label: 'Front Desk', to: '/dashboard/front-desk', roles: ['admin', 'front-desk'] },
  { label: 'Coach Hub', to: '/dashboard/trainer', roles: ['trainer'] },
  { label: 'My Studio', to: '/dashboard/member', roles: ['member'] },
  { label: 'Members', to: '/dashboard/members', roles: ['admin', 'front-desk', 'trainer'] },
  { label: 'Memberships', to: '/dashboard/memberships', roles: ['admin', 'front-desk'] },
  { label: 'Payments', to: '/dashboard/payments', roles: ['admin', 'front-desk'] },
  { label: 'Coaches', to: '/dashboard/trainers', roles: ['admin', 'front-desk'] },
  { label: 'Programs', to: '/dashboard/plans', roles: ['admin', 'trainer'] },
  { label: 'Events', to: '/dashboard/events', roles: ['admin', 'front-desk', 'trainer', 'member'] },
  { label: 'Reports', to: '/dashboard/reports', roles: ['admin'] },
];

const ROLE_META: { role: UserRole; label: string; home: string }[] = [
  { role: 'admin', label: 'Admin / Owner', home: '/dashboard/admin' },
  { role: 'front-desk', label: 'Front Desk Staff', home: '/dashboard/front-desk' },
  { role: 'trainer', label: 'Studio Coach', home: '/dashboard/trainer' },
  { role: 'member', label: 'Member Portal', home: '/dashboard/member' },
];

export function StudioWorkspaceShell({ children }: { children: React.ReactNode }) {
  const { currentUser, switchRole, logout, resetDemoData, notifications } = useGym();
  const navigate = useNavigate();
  const location = useLocation();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const navItems = WORKSPACE_NAV.filter((item) => item.roles.includes(currentUser.role));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRoleSwitch = (role: UserRole, home: string) => {
    switchRole(role);
    setRoleMenuOpen(false);
    setMobileMenuOpen(false);
    navigate(home);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#151A19] flex flex-col">
      {/* Top Architectural Command Header */}
      <header className="sticky top-0 z-40 bg-[#151A19] text-[#F5F2EA] border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand & Public Site Return */}
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group whitespace-nowrap">
              <span className="w-2 h-5 bg-[#FF6347] transition-transform group-hover:scale-y-110" />
              <span className="font-editorial font-extrabold text-xl tracking-wider text-white">
                SHADOZZZ
              </span>
            </Link>
            <span className="hidden sm:inline-block h-4 w-px bg-white/15" />
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#A8B0A8] hover:text-white transition-colors whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              Public Site
            </Link>
          </div>

          {/* Center: Horizontal Role Navigation with Sliding Coral Underline */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`px-3 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors relative ${
                    isActive ? 'text-white' : 'text-[#A8B0A8] hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="workspaceNavUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-3 -bottom-[14px] h-[2px] bg-[#FF6347]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Utilities & Role Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {currentUser.role !== 'member' && (
              <Link
                to="/dashboard/notifications"
                className="relative p-2 rounded-md text-[#A8B0A8] hover:text-white hover:bg-white/8 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF6347] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={resetDemoData}
              title="Reset Demo Data to Baseline"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/12 text-xs text-[#A8B0A8] hover:text-white hover:border-white/30 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>

            {/* Demo Role Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-md bg-white/8 hover:bg-white/14 border border-white/10 transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-[#FF6347] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {currentUser.initials}
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold text-white whitespace-nowrap">
                    {currentUser.name.split(' ')[0]}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#A8B0A8]">
                    {currentUser.role.replace('-', ' ')}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#A8B0A8]" />
              </button>

              <AnimatePresence>
                {roleMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setRoleMenuOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-60 rounded-lg bg-[#151A19] border border-white/15 shadow-2xl p-2 z-50 text-[#F5F2EA]"
                    >
                      <div className="px-3 py-2 border-b border-white/10">
                        <p className="text-xs font-semibold text-white">{currentUser.name}</p>
                        <p className="text-[11px] text-[#A8B0A8] truncate">{currentUser.email}</p>
                      </div>

                      <p className="px-3 pt-2.5 pb-1 text-[10px] uppercase tracking-[0.16em] text-[#A8B0A8]">
                        Switch Demo Persona
                      </p>
                      {ROLE_META.map((item) => (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => handleRoleSwitch(item.role, item.home)}
                          className={`w-full text-left px-3 py-2 rounded-md text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                            currentUser.role === item.role
                              ? 'bg-[#FF6347] text-white'
                              : 'text-[#F5F2EA]/85 hover:bg-white/8'
                          }`}
                        >
                          <span>{item.label}</span>
                          {currentUser.role === item.role && (
                            <span className="text-[10px] uppercase tracking-wider">Active</span>
                          )}
                        </button>
                      ))}

                      <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            resetDemoData();
                            setRoleMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-md text-xs text-[#A8B0A8] hover:text-white hover:bg-white/8 flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset Demo Dataset
                        </button>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 rounded-md text-xs text-[#FF6347] hover:bg-white/8 flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out to Website
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-md text-[#F5F2EA] hover:bg-white/10"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-white/10 bg-[#151A19]"
            >
              <div className="px-4 py-4 space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block px-3 py-2.5 rounded-md text-sm font-medium ${
                        isActive ? 'bg-[#FF6347] text-white' : 'text-[#F5F2EA]/85 hover:bg-white/8'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between px-3">
                  <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs text-[#A8B0A8] hover:text-white inline-flex items-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Public Website
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs text-[#FF6347] inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-7 py-7 sm:py-9">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
