import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_ACTIVITIES,
  INITIAL_ATTENDANCE,
  INITIAL_DIET_PLANS,
  INITIAL_EVENTS,
  INITIAL_MEMBERS,
  INITIAL_MEMBERSHIP_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_PACKAGES,
  INITIAL_PAYMENTS,
  INITIAL_PT_PACKAGES,
  INITIAL_TRAINERS,
  INITIAL_WORKOUT_PLANS,
} from '../data/mockData';
import type {
  ActivityItem,
  AttendanceRecord,
  DemoUser,
  DietPlan,
  GymEvent,
  GymNotification,
  Member,
  MembershipHistoryRecord,
  MembershipPackage,
  PaymentMethod,
  PaymentRecord,
  PaymentType,
  PendingEnrollment,
  PTSessionPackage,
  ToastMessage,
  Trainer,
  UserRole,
  WorkoutPlan,
} from '../types/gym';
import { addDaysToDate, getInitials } from '../utils/format';

const STORAGE_KEY = 'shadozzz_boutique_redesign_v2';
const USER_STORAGE_KEY = 'shadozzz_boutique_user_v2';
const ENROLLMENT_STORAGE_KEY = 'shadozzz_pending_enrollment_v2';
const TODAY = '2026-12-11';

interface PersistedGymState {
  members: Member[];
  packages: MembershipPackage[];
  membershipHistory: MembershipHistoryRecord[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  trainers: Trainer[];
  ptPackages: PTSessionPackage[];
  workoutPlans: WorkoutPlan[];
  dietPlans: DietPlan[];
  events: GymEvent[];
  notifications: GymNotification[];
  activities: ActivityItem[];
}

function getDefaultState(): PersistedGymState {
  return {
    members: INITIAL_MEMBERS,
    packages: INITIAL_PACKAGES,
    membershipHistory: INITIAL_MEMBERSHIP_HISTORY,
    attendance: INITIAL_ATTENDANCE,
    payments: INITIAL_PAYMENTS,
    trainers: INITIAL_TRAINERS,
    ptPackages: INITIAL_PT_PACKAGES,
    workoutPlans: INITIAL_WORKOUT_PLANS,
    dietPlans: INITIAL_DIET_PLANS,
    events: INITIAL_EVENTS,
    notifications: INITIAL_NOTIFICATIONS,
    activities: INITIAL_ACTIVITIES,
  };
}

function loadInitialState(): PersistedGymState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedGymState>;
    if (!parsed.members || !parsed.packages || !parsed.trainers) {
      return getDefaultState();
    }
    return { ...getDefaultState(), ...parsed };
  } catch {
    return getDefaultState();
  }
}

export interface RegisterMemberInput {
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalNotes: string;
  packageId: string;
  assignedTrainerId?: string;
  paymentMethod: PaymentMethod;
  amountPaidNow: number;
  startDate?: string;
  avatar?: string;
}

export interface CollectPaymentInput {
  memberId: string;
  amount: number;
  paymentType: PaymentType;
  method: PaymentMethod;
  transactionRef: string;
  notes?: string;
  description?: string;
}

export interface VisitorAccountInput {
  name: string;
  email: string;
  phone: string;
}

interface GymContextValue extends PersistedGymState {
  currentUser: DemoUser | null;
  pendingEnrollment: PendingEnrollment | null;
  pendingEventId: string | null;
  toasts: ToastMessage[];

  loginAsRole: (role: UserRole, customEmail?: string) => void;
  registerVisitorAccount: (input: VisitorAccountInput) => DemoUser;
  completePublicEnrollment: (
    paymentMethod: PaymentMethod,
    enrollment: PendingEnrollment
  ) => { member: Member; payment: PaymentRecord };
  logout: () => void;
  switchRole: (role: UserRole) => void;

  setPendingEnrollment: (enrollment: PendingEnrollment | null) => void;
  setPendingEventId: (eventId: string | null) => void;

  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  registerMember: (input: RegisterMemberInput) => { member: Member; payment: PaymentRecord };
  updateMemberProfile: (
    memberId: string,
    updates: Partial<Pick<Member, 'name' | 'phone' | 'address' | 'emergencyContactName' | 'emergencyContactPhone' | 'medicalNotes'>>
  ) => void;
  updateMemberPlan: (memberId: string, workoutPlanId?: string, dietPlanId?: string, trainerId?: string) => void;
  performMembershipAction: (
    memberId: string,
    action: 'Renewal' | 'Upgrade' | 'Freeze' | 'Unfreeze',
    targetPackageId?: string,
    freezeDays?: number
  ) => void;

  simulateQRScan: (memberIdOrCode: string, method?: 'QR Scan' | 'Manual Entry') => {
    member: Member | null;
    outcome: 'granted' | 'expired' | 'pending_dues' | 'not_found';
    record?: AttendanceRecord;
  };

  collectPayment: (input: CollectPaymentInput) => PaymentRecord;

  addPackage: (pkg: Omit<MembershipPackage, 'id'>) => void;
  updatePackage: (pkg: MembershipPackage) => void;
  toggleArchivePackage: (packageId: string) => void;

  addTrainer: (trainer: Omit<Trainer, 'id' | 'code' | 'schedule' | 'completedSessionsMonth' | 'upcomingSessionsWeek' | 'rating'>) => void;
  logPTSession: (ptPackageId: string, focus: string, durationMin: number, notes: string) => void;
  createPTPackage: (memberId: string, trainerId: string, packageName: string, sessionsPurchased: number, pricePaid: number) => void;

  addWorkoutPlan: (plan: Omit<WorkoutPlan, 'id'>) => void;
  addDietPlan: (plan: Omit<DietPlan, 'id'>) => void;

  addEvent: (evt: Omit<GymEvent, 'id' | 'registeredMemberIds' | 'attendedMemberIds'>) => void;
  updateEvent: (evt: GymEvent) => void;
  toggleEventRegistration: (eventId: string, memberId: string) => void;
  toggleEventAttendance: (eventId: string, memberId: string) => void;

  markNotificationRead: (id: string, read?: boolean) => void;
  markAllNotificationsRead: () => void;
  triggerDemoNotification: (category: GymNotification['category'], title: string, message: string) => void;
}

const GymContext = createContext<GymContextValue | undefined>(undefined);

export function GymProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedGymState>(loadInitialState);

  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as DemoUser;
    } catch {
      return null;
    }
  });

  const [pendingEnrollment, setPendingEnrollmentState] = useState<PendingEnrollment | null>(() => {
    try {
      const raw = localStorage.getItem(ENROLLMENT_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as PendingEnrollment;
    } catch {
      return null;
    }
  });

  const [pendingEventId, setPendingEventId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const persistUser = (user: DemoUser | null) => {
    setCurrentUser(user);
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  };

  const setPendingEnrollment = useCallback((enrollment: PendingEnrollment | null) => {
    setPendingEnrollmentState(enrollment);
    try {
      if (enrollment) {
        localStorage.setItem(ENROLLMENT_STORAGE_KEY, JSON.stringify(enrollment));
      } else {
        localStorage.removeItem(ENROLLMENT_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const loginAsRole = useCallback(
    (role: UserRole, customEmail?: string) => {
      const base = DEMO_USERS[role];
      const user = customEmail ? { ...base, email: customEmail } : base;
      persistUser(user);
      addToast({
        type: 'success',
        title: `Welcome, ${user.name}`,
        description: `Signed in as ${user.title}`,
      });
    },
    [addToast]
  );

  const registerVisitorAccount = useCallback(
    (input: VisitorAccountInput) => {
      const user: DemoUser = {
        id: `usr-visitor-${Date.now()}`,
        role: 'member',
        name: input.name.trim(),
        title: 'New Studio Member',
        email: input.email.trim(),
        phone: input.phone.trim(),
        initials: getInitials(input.name),
      };
      persistUser(user);
      addToast({
        type: 'success',
        title: `Account created for ${user.name}`,
        description: 'Your selected plan is ready for demo review.',
      });
      return user;
    },
    [addToast]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const user = DEMO_USERS[role];
      persistUser(user);
      addToast({
        type: 'info',
        title: `Switched demo view to ${role.replace('-', ' ').toUpperCase()}`,
        description: `${user.name} · ${user.title}`,
      });
    },
    [addToast]
  );

  const logout = useCallback(() => {
    persistUser(null);
    addToast({ type: 'info', title: 'Signed out of studio session' });
  }, [addToast]);

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
    setPendingEnrollment(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    addToast({
      type: 'success',
      title: 'Demo dataset restored',
      description: 'All 38 members, payments, plans, and schedules reset to baseline.',
    });
  }, [addToast, setPendingEnrollment]);

  const registerMember = useCallback(
    (input: RegisterMemberInput) => {
      const pkg = state.packages.find((p) => p.id === input.packageId) || state.packages[0];
      const totalWithTax = Math.round(pkg.basePrice * (1 + pkg.taxRate / 100));
      const paid = Math.max(0, Math.min(input.amountPaidNow, totalWithTax));
      const pendingBalance = Math.max(0, totalWithTax - paid);

      const nextNum = 1001 + state.members.length;
      const memberId = `mem-${Date.now()}`;
      const memberCode = `SHZ-${nextNum}`;
      const start = input.startDate || TODAY;
      const expiryDate = addDaysToDate(start, pkg.durationDays);

      const newMember: Member = {
        id: memberId,
        memberCode,
        name: input.name,
        email: input.email,
        phone: input.phone,
        gender: input.gender,
        dateOfBirth: input.dateOfBirth,
        address: input.address,
        emergencyContactName: input.emergencyContactName,
        emergencyContactPhone: input.emergencyContactPhone,
        medicalNotes: input.medicalNotes || 'Cleared for full training.',
        avatar: input.avatar,
        avatarTone: 'bg-[#151A19] text-[#F5F2EA]',
        packageId: pkg.id,
        status: 'active',
        joinDate: TODAY,
        startDate: start,
        expiryDate,
        pendingBalance,
        assignedTrainerId: input.assignedTrainerId || 'trn-1',
        workoutPlanId: 'wp-3',
        dietPlanId: 'dp-1',
        monthlyCheckIns: 1,
        streakDays: 1,
      };

      const subtotal = Math.round(paid / (1 + pkg.taxRate / 100));
      const taxAmount = paid - subtotal;
      const invNum = `INV-2026-${1049 + state.payments.length}`;
      const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

      const newPayment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        invoiceNumber: invNum,
        memberId,
        memberCode,
        memberName: input.name,
        memberEmail: input.email,
        memberPhone: input.phone,
        date: TODAY,
        time: nowTime,
        paymentType: pendingBalance > 0 ? 'Partial Payment' : 'Full Payment',
        method: input.paymentMethod,
        subtotal,
        taxAmount,
        totalAmount: paid,
        remainingBalanceAfter: pendingBalance,
        transactionRef: `DEMO-${input.paymentMethod.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
        items: [{ description: `${pkg.name} (${pkg.durationMonths} Month${pkg.durationMonths > 1 ? 's' : ''})`, quantity: 1, unitPrice: subtotal }],
      };

      const historyEntry: MembershipHistoryRecord = {
        id: `mh-${Date.now()}`,
        memberId,
        packageId: pkg.id,
        packageName: pkg.name,
        action: 'New',
        startDate: start,
        endDate: expiryDate,
        amount: paid,
        note: 'Enrolled via Shadozzz Gym website',
      };

      const notif: GymNotification = {
        id: `ntf-${Date.now()}`,
        category: 'payment',
        title: `New Member Enrolled · ${memberCode}`,
        message: `${input.name} joined ${pkg.name} (${paid > 0 ? `₹${paid.toLocaleString('en-IN')} demo payment` : 'Balance pending'}).`,
        timestamp: 'Just now',
        read: false,
        actionRoute: `/dashboard/members/${memberId}`,
      };

      const activity: ActivityItem = {
        id: `act-${Date.now()}`,
        actor: currentUser?.name || input.name,
        action: 'enrolled new member',
        target: `${input.name} (${memberCode})`,
        timestamp: 'Just now',
        category: 'member',
      };

      setState((prev) => ({
        ...prev,
        members: [newMember, ...prev.members],
        payments: [newPayment, ...prev.payments],
        membershipHistory: [historyEntry, ...prev.membershipHistory],
        notifications: [notif, ...prev.notifications],
        activities: [activity, ...prev.activities],
      }));

      addToast({
        type: 'success',
        title: `Membership ${memberCode} Ready`,
        description: `${input.name} added to studio roster with QR pass.`,
      });

      return { member: newMember, payment: newPayment };
    },
    [state.packages, state.members.length, state.payments.length, currentUser?.name, addToast]
  );

  const completePublicEnrollment = useCallback(
    (paymentMethod: PaymentMethod, enrollment: PendingEnrollment) => {
      const pkg = state.packages.find((p) => p.id === enrollment.packageId) || state.packages[0];
      const totalWithTax = Math.round(pkg.basePrice * (1 + pkg.taxRate / 100));
      const user = currentUser || DEMO_USERS.member;

      // Check if existing linked member is upgrading/renewing vs brand new visitor
      const existingMember = user.linkedMemberId
        ? state.members.find((m) => m.id === user.linkedMemberId)
        : state.members.find((m) => m.email.toLowerCase() === user.email.toLowerCase());

      if (existingMember) {
        const newExpiry = addDaysToDate(enrollment.startDate || TODAY, pkg.durationDays);
        const subtotal = pkg.basePrice;
        const taxAmount = totalWithTax - subtotal;
        const invNum = `INV-2026-${1049 + state.payments.length}`;
        const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        const updatedMember: Member = {
          ...existingMember,
          packageId: pkg.id,
          status: 'active',
          startDate: enrollment.startDate || TODAY,
          expiryDate: newExpiry,
          assignedTrainerId: enrollment.preferredTrainerId || existingMember.assignedTrainerId,
          pendingBalance: 0,
        };

        const payment: PaymentRecord = {
          id: `pay-${Date.now()}`,
          invoiceNumber: invNum,
          memberId: existingMember.id,
          memberCode: existingMember.memberCode,
          memberName: existingMember.name,
          memberEmail: existingMember.email,
          memberPhone: existingMember.phone,
          date: TODAY,
          time: nowTime,
          paymentType: 'Renewal',
          method: paymentMethod,
          subtotal,
          taxAmount,
          totalAmount: totalWithTax,
          remainingBalanceAfter: 0,
          transactionRef: `DEMO-${paymentMethod.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
          items: [{ description: `${pkg.name} (${pkg.durationMonths} Months · Demo Checkout)`, quantity: 1, unitPrice: subtotal }],
        };

        setState((prev) => ({
          ...prev,
          members: prev.members.map((m) => (m.id === existingMember.id ? updatedMember : m)),
          payments: [payment, ...prev.payments],
          membershipHistory: [
            {
              id: `mh-${Date.now()}`,
              memberId: existingMember.id,
              packageId: pkg.id,
              packageName: pkg.name,
              action: 'Upgrade',
              startDate: enrollment.startDate || TODAY,
              endDate: newExpiry,
              amount: totalWithTax,
              note: 'Completed via Website Demo Checkout',
            },
            ...prev.membershipHistory,
          ],
          activities: [
            {
              id: `act-${Date.now()}`,
              actor: existingMember.name,
              action: 'completed online demo checkout',
              target: `${pkg.name} (${invNum})`,
              timestamp: 'Just now',
              category: 'payment',
            },
            ...prev.activities,
          ],
        }));

        persistUser({
          ...user,
          role: 'member',
          linkedMemberId: existingMember.id,
          title: `${pkg.name} · ${existingMember.memberCode}`,
        });
        setPendingEnrollment(null);
        return { member: updatedMember, payment };
      }

      // Brand new visitor registration
      const result = registerMember({
        name: user.name,
        email: user.email,
        phone: user.phone || '+91 98451 99000',
        gender: 'Other',
        dateOfBirth: '1996-04-12',
        address: 'Indiranagar, Bengaluru',
        emergencyContactName: 'Studio Emergency Contact',
        emergencyContactPhone: '+91 99001 11223',
        medicalNotes: 'Self-registered via Shadozzz website demo checkout.',
        packageId: pkg.id,
        assignedTrainerId: enrollment.preferredTrainerId || 'trn-1',
        paymentMethod,
        amountPaidNow: totalWithTax,
        startDate: enrollment.startDate || TODAY,
      });

      persistUser({
        ...user,
        role: 'member',
        linkedMemberId: result.member.id,
        title: `${pkg.name} · ${result.member.memberCode}`,
      });
      setPendingEnrollment(null);
      return result;
    },
    [state.packages, state.members, state.payments.length, currentUser, registerMember, setPendingEnrollment]
  );

  const updateMemberProfile = useCallback(
    (
      memberId: string,
      updates: Partial<
        Pick<
          Member,
          'name' | 'phone' | 'address' | 'emergencyContactName' | 'emergencyContactPhone' | 'medicalNotes'
        >
      >
    ) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === memberId ? { ...m, ...updates } : m)),
      }));
      if (currentUser?.linkedMemberId === memberId && updates.name) {
        persistUser({
          ...currentUser,
          name: updates.name,
          initials: getInitials(updates.name),
          phone: updates.phone ?? currentUser.phone,
        });
      }
      addToast({
        type: 'success',
        title: 'Profile Settings Saved',
        description: 'Your personal details have been updated for this demo session.',
      });
    },
    [currentUser, addToast]
  );

  const updateMemberPlan = useCallback(
    (memberId: string, workoutPlanId?: string, dietPlanId?: string, trainerId?: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                workoutPlanId: workoutPlanId ?? m.workoutPlanId,
                dietPlanId: dietPlanId ?? m.dietPlanId,
                assignedTrainerId: trainerId ?? m.assignedTrainerId,
              }
            : m
        ),
      }));
      addToast({
        type: 'success',
        title: 'Member program updated',
        description: 'Assigned coaching, workout, and nutrition preferences saved.',
      });
    },
    [addToast]
  );

  const performMembershipAction = useCallback(
    (
      memberId: string,
      action: 'Renewal' | 'Upgrade' | 'Freeze' | 'Unfreeze',
      targetPackageId?: string,
      freezeDays = 14
    ) => {
      setState((prev) => {
        const member = prev.members.find((m) => m.id === memberId);
        if (!member) return prev;
        const pkg = prev.packages.find((p) => p.id === (targetPackageId || member.packageId)) || prev.packages[0];
        const totalWithTax = Math.round(pkg.basePrice * (1 + pkg.taxRate / 100));

        let updatedMember: Member = { ...member };
        let historyAmount = 0;
        let note = '';

        if (action === 'Renewal' || action === 'Upgrade') {
          const baseStart = member.status === 'expired' ? TODAY : member.expiryDate;
          const newExpiry = addDaysToDate(baseStart, pkg.durationDays);
          updatedMember = {
            ...member,
            packageId: pkg.id,
            status: 'active',
            startDate: TODAY,
            expiryDate: newExpiry,
            frozenUntil: undefined,
          };
          historyAmount = totalWithTax;
          note = action === 'Upgrade' ? `Upgraded to ${pkg.name}` : `Renewed ${pkg.name}`;
        } else if (action === 'Freeze') {
          const frozenUntil = addDaysToDate(TODAY, freezeDays);
          const extendedExpiry = addDaysToDate(member.expiryDate, freezeDays);
          updatedMember = {
            ...member,
            status: 'frozen',
            frozenUntil,
            expiryDate: extendedExpiry,
          };
          note = `Membership frozen for ${freezeDays} days; expiry extended automatically.`;
        } else if (action === 'Unfreeze') {
          updatedMember = {
            ...member,
            status: 'active',
            frozenUntil: undefined,
          };
          note = 'Membership resumed to active status.';
        }

        const historyRec: MembershipHistoryRecord = {
          id: `mh-${Date.now()}`,
          memberId: member.id,
          packageId: pkg.id,
          packageName: pkg.name,
          action,
          startDate: TODAY,
          endDate: updatedMember.expiryDate,
          amount: historyAmount,
          note,
        };

        const activity: ActivityItem = {
          id: `act-${Date.now()}`,
          actor: currentUser?.name || 'Admin',
          action: `${action.toLowerCase()} membership`,
          target: `${member.name} (${pkg.name})`,
          timestamp: 'Just now',
          category: 'member',
        };

        return {
          ...prev,
          members: prev.members.map((m) => (m.id === memberId ? updatedMember : m)),
          membershipHistory: [historyRec, ...prev.membershipHistory],
          activities: [activity, ...prev.activities],
        };
      });

      addToast({
        type: 'success',
        title: `Membership ${action} completed`,
        description: 'Member status and expiry timeline updated immediately.',
      });
    },
    [currentUser?.name, addToast]
  );

  const simulateQRScan = useCallback(
    (memberIdOrCode: string, method: 'QR Scan' | 'Manual Entry' = 'QR Scan') => {
      const q = memberIdOrCode.trim().toLowerCase();
      const member = state.members.find(
        (m) =>
          m.id.toLowerCase() === q ||
          m.memberCode.toLowerCase() === q ||
          m.name.toLowerCase().includes(q)
      );

      if (!member) {
        addToast({
          type: 'error',
          title: 'QR Code Not Recognized',
          description: `No member matched "${memberIdOrCode}".`,
        });
        return { member: null, outcome: 'not_found' as const };
      }

      let outcome: 'granted' | 'expired' | 'pending_dues' = 'granted';
      if (member.status === 'expired' || member.status === 'frozen') {
        outcome = 'expired';
      } else if (member.pendingBalance > 0) {
        outcome = 'pending_dues';
      }

      const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const record: AttendanceRecord = {
        id: `att-${Date.now()}`,
        memberId: member.id,
        memberCode: member.memberCode,
        memberName: member.name,
        date: TODAY,
        checkInTime: nowTime,
        method,
        outcome,
      };

      setState((prev) => ({
        ...prev,
        attendance: [record, ...prev.attendance],
        members:
          outcome === 'expired'
            ? prev.members
            : prev.members.map((m) =>
                m.id === member.id
                  ? { ...m, monthlyCheckIns: m.monthlyCheckIns + 1, streakDays: m.streakDays + 1 }
                  : m
              ),
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: method,
            action: outcome === 'granted' ? 'checked in' : outcome === 'pending_dues' ? 'check-in with dues warning' : 'blocked expired entry',
            target: `${member.name} (${member.memberCode})`,
            timestamp: 'Just now',
            category: 'attendance',
          },
          ...prev.activities,
        ],
      }));

      if (outcome === 'granted') {
        addToast({
          type: 'success',
          title: `Access Granted · ${member.name}`,
          description: `${member.memberCode} checked in at ${nowTime}.`,
        });
      } else if (outcome === 'pending_dues') {
        addToast({
          type: 'warning',
          title: `Pending Balance Alert · ${member.name}`,
          description: `Entry allowed with ₹${member.pendingBalance.toLocaleString('en-IN')} dues pending.`,
        });
      } else {
        addToast({
          type: 'error',
          title: `Membership ${member.status === 'frozen' ? 'Frozen' : 'Expired'} · ${member.name}`,
          description: 'Please direct member to Front Desk for renewal.',
        });
      }

      return { member, outcome, record };
    },
    [state.members, addToast]
  );

  const collectPayment = useCallback(
    (input: CollectPaymentInput) => {
      const member = state.members.find((m) => m.id === input.memberId) || state.members[0];
      const pkg = state.packages.find((p) => p.id === member.packageId);
      const subtotal = Math.round(input.amount / 1.18);
      const taxAmount = input.amount - subtotal;
      const newBalance = Math.max(0, member.pendingBalance - input.amount);
      const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const invNum = `INV-2026-${1049 + state.payments.length}`;

      const record: PaymentRecord = {
        id: `pay-${Date.now()}`,
        invoiceNumber: invNum,
        memberId: member.id,
        memberCode: member.memberCode,
        memberName: member.name,
        memberEmail: member.email,
        memberPhone: member.phone,
        date: TODAY,
        time: nowTime,
        paymentType: input.paymentType,
        method: input.method,
        subtotal,
        taxAmount,
        totalAmount: input.amount,
        remainingBalanceAfter: newBalance,
        transactionRef: input.transactionRef || `DEMO-${input.method.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
        notes: input.notes,
        items: [
          {
            description: input.description || `${input.paymentType} — ${pkg?.name || 'Studio Membership'}`,
            quantity: 1,
            unitPrice: subtotal,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        payments: [record, ...prev.payments],
        members: prev.members.map((m) =>
          m.id === member.id
            ? {
                ...m,
                pendingBalance: newBalance,
                status: input.paymentType === 'Renewal' ? 'active' : m.status,
              }
            : m
        ),
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            category: 'payment',
            title: `Payment Received · ${invNum}`,
            message: `${member.name} paid ₹${input.amount.toLocaleString('en-IN')} via ${input.method}.`,
            timestamp: 'Just now',
            read: false,
            actionRoute: '/dashboard/payments',
          },
          ...prev.notifications,
        ],
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: currentUser?.name || 'Priya Nair',
            action: 'collected payment',
            target: `${member.name} (₹${input.amount.toLocaleString('en-IN')} · ${input.method})`,
            timestamp: 'Just now',
            category: 'payment',
          },
          ...prev.activities,
        ],
      }));

      addToast({
        type: 'success',
        title: `Demo Payment Recorded · ${invNum}`,
        description: `₹${input.amount.toLocaleString('en-IN')} settled via ${input.method}.`,
      });

      return record;
    },
    [state.members, state.packages, state.payments.length, currentUser?.name, addToast]
  );

  const addPackage = useCallback(
    (pkg: Omit<MembershipPackage, 'id'>) => {
      const created: MembershipPackage = { ...pkg, id: `pkg-${Date.now()}` };
      setState((prev) => ({ ...prev, packages: [...prev.packages, created] }));
      addToast({ type: 'success', title: 'Package Created', description: `${pkg.name} is now live on the public website.` });
    },
    [addToast]
  );

  const updatePackage = useCallback(
    (pkg: MembershipPackage) => {
      setState((prev) => ({
        ...prev,
        packages: prev.packages.map((p) => (p.id === pkg.id ? pkg : p)),
      }));
      addToast({ type: 'success', title: 'Package Updated', description: `Saved pricing and benefits for ${pkg.name}.` });
    },
    [addToast]
  );

  const toggleArchivePackage = useCallback(
    (packageId: string) => {
      setState((prev) => ({
        ...prev,
        packages: prev.packages.map((p) =>
          p.id === packageId ? { ...p, status: p.status === 'active' ? 'archived' : 'active' } : p
        ),
      }));
      addToast({ type: 'info', title: 'Package status updated' });
    },
    [addToast]
  );

  const addTrainer = useCallback(
    (trainer: Omit<Trainer, 'id' | 'code' | 'schedule' | 'completedSessionsMonth' | 'upcomingSessionsWeek' | 'rating'>) => {
      const created: Trainer = {
        ...trainer,
        id: `trn-${Date.now()}`,
        code: `TRN-0${state.trainers.length + 1}`,
        rating: 4.8,
        completedSessionsMonth: 0,
        upcomingSessionsWeek: 4,
        schedule: [
          { day: 'Mon', time: '07:00 AM', sessionTitle: 'Onboarding Assessment', type: 'Assessment', status: 'upcoming' },
        ],
      };
      setState((prev) => ({ ...prev, trainers: [...prev.trainers, created] }));
      addToast({ type: 'success', title: 'Trainer Added', description: `${trainer.name} joined the coaching roster.` });
    },
    [state.trainers.length, addToast]
  );

  const logPTSession = useCallback(
    (ptPackageId: string, focus: string, durationMin: number, notes: string) => {
      setState((prev) => ({
        ...prev,
        ptPackages: prev.ptPackages.map((pt) => {
          if (pt.id !== ptPackageId) return pt;
          const nextCompleted = Math.min(pt.sessionsPurchased, pt.sessionsCompleted + 1);
          return {
            ...pt,
            sessionsCompleted: nextCompleted,
            status: nextCompleted >= pt.sessionsPurchased ? 'Completed' : 'Active',
            history: [
              { id: `pth-${Date.now()}`, date: TODAY, focus, durationMin, notes },
              ...pt.history,
            ],
          };
        }),
        trainers: prev.trainers.map((t) => {
          const match = prev.ptPackages.find((pt) => pt.id === ptPackageId);
          if (match && match.trainerId === t.id) {
            return { ...t, completedSessionsMonth: t.completedSessionsMonth + 1 };
          }
          return t;
        }),
      }));
      addToast({ type: 'success', title: 'PT Session Logged', description: `${focus} (${durationMin} min) recorded.` });
    },
    [addToast]
  );

  const createPTPackage = useCallback(
    (memberId: string, trainerId: string, packageName: string, sessionsPurchased: number, pricePaid: number) => {
      const created: PTSessionPackage = {
        id: `pt-${Date.now()}`,
        memberId,
        trainerId,
        packageName,
        sessionsPurchased,
        sessionsCompleted: 0,
        pricePaid,
        startDate: TODAY,
        status: 'Active',
        history: [],
      };
      setState((prev) => ({ ...prev, ptPackages: [created, ...prev.ptPackages] }));
      addToast({ type: 'success', title: 'PT Package Assigned', description: `${sessionsPurchased} sessions added.` });
    },
    [addToast]
  );

  const addWorkoutPlan = useCallback(
    (plan: Omit<WorkoutPlan, 'id'>) => {
      const created: WorkoutPlan = { ...plan, id: `wp-${Date.now()}` };
      setState((prev) => ({ ...prev, workoutPlans: [created, ...prev.workoutPlans] }));
      addToast({ type: 'success', title: 'Workout Plan Created', description: `${plan.name} added to library.` });
    },
    [addToast]
  );

  const addDietPlan = useCallback(
    (plan: Omit<DietPlan, 'id'>) => {
      const created: DietPlan = { ...plan, id: `dp-${Date.now()}` };
      setState((prev) => ({ ...prev, dietPlans: [created, ...prev.dietPlans] }));
      addToast({ type: 'success', title: 'Diet Plan Created', description: `${plan.name} added to nutrition library.` });
    },
    [addToast]
  );

  const addEvent = useCallback(
    (evt: Omit<GymEvent, 'id' | 'registeredMemberIds' | 'attendedMemberIds'>) => {
      const created: GymEvent = {
        ...evt,
        id: `evt-${Date.now()}`,
        registeredMemberIds: [],
        attendedMemberIds: [],
      };
      setState((prev) => ({
        ...prev,
        events: [created, ...prev.events],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            category: 'event',
            title: `New Event · ${evt.title}`,
            message: `Scheduled on ${evt.date} at ${evt.venue} (${evt.totalSeats} seats).`,
            timestamp: 'Just now',
            read: false,
            actionRoute: '/dashboard/events',
          },
          ...prev.notifications,
        ],
      }));
      addToast({ type: 'success', title: 'Event Published', description: `${evt.title} is live on the website.` });
    },
    [addToast]
  );

  const updateEvent = useCallback(
    (evt: GymEvent) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === evt.id ? evt : e)),
      }));
      addToast({ type: 'success', title: 'Event Updated', description: `Saved changes for ${evt.title}.` });
    },
    [addToast]
  );

  const toggleEventRegistration = useCallback(
    (eventId: string, memberId: string) => {
      let registeredNow = false;
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => {
          if (e.id !== eventId) return e;
          const exists = e.registeredMemberIds.includes(memberId);
          registeredNow = !exists;
          if (!exists && e.registeredMemberIds.length >= e.totalSeats) return e;
          return {
            ...e,
            registeredMemberIds: exists
              ? e.registeredMemberIds.filter((id) => id !== memberId)
              : [...e.registeredMemberIds, memberId],
            attendedMemberIds: exists ? e.attendedMemberIds.filter((id) => id !== memberId) : e.attendedMemberIds,
          };
        }),
      }));
      addToast({
        type: registeredNow ? 'success' : 'info',
        title: registeredNow ? 'Spot Reserved' : 'Reservation Cancelled',
      });
    },
    [addToast]
  );

  const toggleEventAttendance = useCallback(
    (eventId: string, memberId: string) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => {
          if (e.id !== eventId) return e;
          const exists = e.attendedMemberIds.includes(memberId);
          return {
            ...e,
            attendedMemberIds: exists
              ? e.attendedMemberIds.filter((id) => id !== memberId)
              : [...e.attendedMemberIds, memberId],
          };
        }),
      }));
      addToast({ type: 'success', title: 'Event attendance updated' });
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id: string, read = true) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast({ type: 'info', title: 'All notifications marked as read' });
  }, [addToast]);

  const triggerDemoNotification = useCallback(
    (category: GymNotification['category'], title: string, message: string) => {
      const created: GymNotification = {
        id: `ntf-${Date.now()}`,
        category,
        title,
        message,
        timestamp: 'Just now',
        read: false,
      };
      setState((prev) => ({ ...prev, notifications: [created, ...prev.notifications] }));
      addToast({ type: 'info', title, description: message });
    },
    [addToast]
  );

  const value = useMemo<GymContextValue>(
    () => ({
      ...state,
      currentUser,
      pendingEnrollment,
      pendingEventId,
      toasts,
      loginAsRole,
      registerVisitorAccount,
      completePublicEnrollment,
      logout,
      switchRole,
      setPendingEnrollment,
      setPendingEventId,
      addToast,
      dismissToast,
      resetDemoData,
      registerMember,
      updateMemberProfile,
      updateMemberPlan,
      performMembershipAction,
      simulateQRScan,
      collectPayment,
      addPackage,
      updatePackage,
      toggleArchivePackage,
      addTrainer,
      logPTSession,
      createPTPackage,
      addWorkoutPlan,
      addDietPlan,
      addEvent,
      updateEvent,
      toggleEventRegistration,
      toggleEventAttendance,
      markNotificationRead,
      markAllNotificationsRead,
      triggerDemoNotification,
    }),
    [
      state,
      currentUser,
      pendingEnrollment,
      pendingEventId,
      toasts,
      loginAsRole,
      registerVisitorAccount,
      completePublicEnrollment,
      logout,
      switchRole,
      setPendingEnrollment,
      setPendingEventId,
      addToast,
      dismissToast,
      resetDemoData,
      registerMember,
      updateMemberProfile,
      updateMemberPlan,
      performMembershipAction,
      simulateQRScan,
      collectPayment,
      addPackage,
      updatePackage,
      toggleArchivePackage,
      addTrainer,
      logPTSession,
      createPTPackage,
      addWorkoutPlan,
      addDietPlan,
      addEvent,
      updateEvent,
      toggleEventRegistration,
      toggleEventAttendance,
      markNotificationRead,
      markAllNotificationsRead,
      triggerDemoNotification,
    ]
  );

  return <GymContext.Provider value={value}>{children}</GymContext.Provider>;
}

export function useGym() {
  const ctx = useContext(GymContext);
  if (!ctx) throw new Error('useGym must be used within GymProvider');
  return ctx;
}
