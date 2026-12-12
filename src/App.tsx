import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { GymProvider, useGym } from './context/GymContext';
import { ToastContainer } from './components/ui/ToastContainer';
import { StudioWorkspaceShell } from './components/layout/StudioWorkspaceShell';
import { PublicHomePage } from './pages/PublicHomePage';
import { JoinMembershipPage } from './pages/JoinMembershipPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { FrontDeskDashboard } from './pages/FrontDeskDashboard';
import { TrainerDashboard } from './pages/TrainerDashboard';
import { MemberPortalPage } from './pages/MemberPortalPage';
import { MembersPage } from './pages/MembersPage';
import { MemberProfilePage } from './pages/MemberProfilePage';
import { MembershipsPage } from './pages/MembershipsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { TrainersPage } from './pages/TrainersPage';
import { PlansPage } from './pages/PlansPage';
import { EventsPage } from './pages/EventsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ReportsPage } from './pages/ReportsPage';
import type { UserRole } from './types/gym';

const ROLE_HOME: Record<UserRole, string> = {
  admin: '/dashboard/admin',
  'front-desk': '/dashboard/front-desk',
  trainer: '/dashboard/trainer',
  member: '/dashboard/member',
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ProtectedWorkspace({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { currentUser } = useGym();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={ROLE_HOME[currentUser.role]} replace />;
  }
  return <StudioWorkspaceShell>{children}</StudioWorkspaceShell>;
}

function DashboardIndexRedirect() {
  const { currentUser } = useGym();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[currentUser.role]} replace />;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Open Public Commercial Website & Joining Funnel */}
        <Route path="/" element={<PageTransition><PublicHomePage /></PageTransition>} />
        <Route path="/join" element={<PageTransition><JoinMembershipPage /></PageTransition>} />
        <Route path="/join/:packageId" element={<PageTransition><JoinMembershipPage /></PageTransition>} />
        <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
        <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />

      {/* Protected Role-Based Studio Workspaces */}
      <Route path="/dashboard" element={<DashboardIndexRedirect />} />
      <Route
        path="/dashboard/admin"
        element={
          <ProtectedWorkspace allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/front-desk"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk']}>
            <FrontDeskDashboard />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/trainer"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'trainer']}>
            <TrainerDashboard />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/member"
        element={
          <ProtectedWorkspace allowedRoles={['member', 'admin']}>
            <MemberPortalPage />
          </ProtectedWorkspace>
        }
      />

      {/* Supporting Studio Management Modules */}
      <Route
        path="/dashboard/members"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk', 'trainer']}>
            <MembersPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/members/:id"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk', 'trainer']}>
            <MemberProfilePage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/memberships"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk']}>
            <MembershipsPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/payments"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk']}>
            <PaymentsPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/trainers"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk']}>
            <TrainersPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/plans"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'trainer']}>
            <PlansPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/events"
        element={
          <ProtectedWorkspace>
            <EventsPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/notifications"
        element={
          <ProtectedWorkspace allowedRoles={['admin', 'front-desk', 'trainer']}>
            <NotificationsPage />
          </ProtectedWorkspace>
        }
      />
      <Route
        path="/dashboard/reports"
        element={
          <ProtectedWorkspace allowedRoles={['admin']}>
            <ReportsPage />
          </ProtectedWorkspace>
        }
      />

        {/* Fallback to Public Homepage */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <GymProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </GymProvider>
  );
}
