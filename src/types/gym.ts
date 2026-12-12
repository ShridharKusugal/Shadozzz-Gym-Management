export type UserRole = 'admin' | 'front-desk' | 'trainer' | 'member';

export interface DemoUser {
  id: string;
  role: UserRole;
  name: string;
  title: string;
  email: string;
  phone?: string;
  avatar?: string;
  initials: string;
  linkedTrainerId?: string;
  linkedMemberId?: string;
}

export type MembershipStatus = 'active' | 'expiring' | 'expired' | 'frozen';
export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Bank Transfer';
export type PaymentType = 'Full Payment' | 'Partial Payment' | 'Installment' | 'Renewal' | 'PT Package';
export type PackageStatus = 'active' | 'archived';

export interface MembershipPackage {
  id: string;
  name: string;
  audience: string;
  durationMonths: number;
  durationDays: number;
  basePrice: number;
  taxRate: number;
  includedServices: string[];
  personalTrainingAvailability: string;
  conditions: string;
  status: PackageStatus;
  featured?: boolean;
}

export interface FacilityZone {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  highlights: string[];
  hours: string;
  areaSqFt: string;
}

export interface MemberTestimonial {
  id: string;
  name: string;
  initials: string;
  membershipTier: string;
  memberSince: string;
  outcome: string;
  quote: string;
  avatarTone: string;
}

export interface PendingEnrollment {
  packageId: string;
  startDate: string;
  preferredTrainerId?: string;
}

export interface MembershipHistoryRecord {
  id: string;
  memberId: string;
  packageId: string;
  packageName: string;
  action: 'New' | 'Renewal' | 'Upgrade' | 'Freeze' | 'Unfreeze';
  startDate: string;
  endDate: string;
  amount: number;
  note?: string;
}

export interface Member {
  id: string;
  memberCode: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalNotes: string;
  avatar?: string;
  avatarTone: string;
  packageId: string;
  status: MembershipStatus;
  joinDate: string;
  startDate: string;
  expiryDate: string;
  frozenUntil?: string;
  pendingBalance: number;
  assignedTrainerId?: string;
  workoutPlanId?: string;
  dietPlanId?: string;
  monthlyCheckIns: number;
  streakDays: number;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  method: 'QR Scan' | 'Manual Entry';
  outcome: 'granted' | 'expired' | 'pending_dues';
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  date: string;
  time: string;
  paymentType: PaymentType;
  method: PaymentMethod;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  remainingBalanceAfter: number;
  transactionRef: string;
  notes?: string;
  items: InvoiceItem[];
}

export interface TrainerScheduleSlot {
  day: string;
  time: string;
  sessionTitle: string;
  memberName?: string;
  type: 'PT' | 'Group' | 'Assessment';
  status: 'completed' | 'upcoming';
}

export interface Trainer {
  id: string;
  code: string;
  name: string;
  specialization: string;
  bio: string;
  secondarySkills: string[];
  email: string;
  phone: string;
  experienceYears: number;
  certifications: string[];
  status: 'Active' | 'On Leave';
  avatar?: string;
  avatarTone: string;
  rating: number;
  completedSessionsMonth: number;
  upcomingSessionsWeek: number;
  schedule: TrainerScheduleSlot[];
}

export interface PTSessionPackage {
  id: string;
  memberId: string;
  trainerId: string;
  packageName: string;
  sessionsPurchased: number;
  sessionsCompleted: number;
  pricePaid: number;
  startDate: string;
  status: 'Active' | 'Completed';
  history: {
    id: string;
    date: string;
    focus: string;
    durationMin: number;
    notes: string;
  }[];
}

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  instructions: string;
  muscleGroup: string;
}

export interface WorkoutDay {
  dayLabel: string;
  focus: string;
  estimatedMinutes: number;
  exercises: WorkoutExercise[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  goal: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationWeeks: number;
  createdByTrainerId: string;
  days: WorkoutDay[];
}

export interface MealBlock {
  slot: 'Breakfast' | 'Lunch' | 'Evening Snacks' | 'Dinner';
  timeWindow: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  items: string[];
  recommendation: string;
}

export interface DietPlan {
  id: string;
  name: string;
  goal: string;
  dailyCalories: number;
  proteinTarget: number;
  carbsTarget: number;
  fatsTarget: number;
  hydrationLiters: number;
  trainerNotes: string;
  createdByTrainerId: string;
  meals: MealBlock[];
}

export interface GymEvent {
  id: string;
  title: string;
  category: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  instructor: string;
  totalSeats: number;
  registeredMemberIds: string[];
  attendedMemberIds: string[];
  entryFee: number;
  coverImage?: string;
  coverGradient: string;
}

export type NotificationCategory =
  | 'expiry'
  | 'renewal'
  | 'payment'
  | 'pending_due'
  | 'event'
  | 'trainer';

export interface GymNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionRoute?: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  category: 'member' | 'payment' | 'attendance' | 'trainer' | 'event';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description?: string;
}
