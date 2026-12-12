import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CalendarClock,
  CreditCard,
  FileText,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { DAILY_ATTENDANCE_SERIES, HISTORICAL_MONTHLY_ANALYTICS } from '../data/mockData';
import type { PaymentRecord } from '../types/gym';
import { formatCurrency, formatDate, getDaysRemaining } from '../utils/format';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { StatusText } from '../components/ui/StatusText';
import { InvoicePreviewModal } from '../components/ui/InvoicePreviewModal';

type RangeFilter = '7D' | '30D' | 'Quarter' | '6M';

const PIE_COLORS = ['#151A19', '#FF6347', '#5A635E', '#A8B0A8', '#D97706'];

export function AdminDashboard() {
  const {
    members,
    packages,
    payments,
    attendance,
    trainers,
    activities,
    performMembershipAction,
  } = useGym();

  const [range, setRange] = useState<RangeFilter>('6M');
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentRecord | null>(null);

  const metrics = useMemo(() => {
    const activeCount = members.filter((m) => m.status === 'active').length;
    const expiringCount = members.filter((m) => m.status === 'expiring').length;
    const expiredCount = members.filter((m) => m.status === 'expired').length;
    const pendingDues = members.reduce((sum, m) => sum + m.pendingBalance, 0);
    const pendingMembersCount = members.filter((m) => m.pendingBalance > 0).length;
    const todayAttendance = attendance.filter((a) => a.date === '2026-12-11').length;
    const totalRevenueCollected = payments.reduce((sum, p) => sum + p.totalAmount, 0);
    const monthlyRunRate = 378400 + Math.max(0, totalRevenueCollected - 260000);

    return {
      totalMembers: members.length,
      activeCount,
      expiringCount,
      expiredCount,
      pendingDues,
      pendingMembersCount,
      todayAttendance,
      activeTrainers: trainers.filter((t) => t.status === 'Active').length,
      monthlyRunRate,
    };
  }, [members, payments, attendance, trainers]);

  const revenueData = useMemo(() => {
    const sliceCount = range === '7D' ? 3 : range === '30D' ? 4 : range === 'Quarter' ? 5 : 6;
    return HISTORICAL_MONTHLY_ANALYTICS.slice(-sliceCount);
  }, [range]);

  const attendanceData = useMemo(() => {
    const sliceCount = range === '7D' ? 7 : DAILY_ATTENDANCE_SERIES.length;
    return DAILY_ATTENDANCE_SERIES.slice(-sliceCount);
  }, [range]);

  const packageDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    members.forEach((m) => {
      const pkg = packages.find((p) => p.id === m.packageId);
      const name = pkg ? pkg.name.replace(' Unisex', '') : 'Standard';
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [members, packages]);

  const upcomingExpirations = useMemo(() => {
    return members
      .filter((m) => m.status === 'expiring' || m.status === 'expired')
      .sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate))
      .slice(0, 6);
  }, [members]);

  return (
    <div className="space-y-8">
      {/* Editorial Executive Header & Time Horizon Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C94129]">
            Studio Executive Console · Indiranagar Flagship
          </p>
          <h1 className="font-editorial font-extrabold text-4xl sm:text-5xl text-[#151A19] leading-none mt-1.5">
            CLUB PERFORMANCE &amp; LEDGER
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md bg-white border border-[#151A19]/12 p-1">
            {(['7D', '30D', 'Quarter', '6M'] as RangeFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRange(item)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
                  range === item
                    ? 'bg-[#151A19] text-white'
                    : 'text-[#5A635E] hover:text-[#151A19]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <Link
            to="/dashboard/reports"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Export Reports
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Asymmetric Deep Charcoal Executive Telemetry Strip */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-xl bg-[#151A19] text-[#F5F2EA] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        {/* Primary Dominant Revenue KPI */}
        <div className="lg:col-span-5 lg:pr-8 lg:border-r border-white/12">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF6347] font-semibold">
            December Collected Revenue (Demo)
          </p>
          <div className="mt-2 font-mono text-4xl sm:text-5xl font-bold text-white tabular-nums tracking-tight">
            <AnimatedCounter value={metrics.monthlyRunRate} format="currency" />
          </div>
          <p className="text-xs text-[#A8B0A8] mt-3 leading-relaxed">
            +10.4% vs November baseline · Includes membership renewals, new joins, and personal training packs.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/dashboard/payments"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5 text-[#FF6347]" />
              Open Billing Ledger
            </Link>
            <Link
              to="/dashboard/members"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-white/15 hover:border-white/35 text-xs font-semibold text-[#F5F2EA] transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              Directory ({metrics.totalMembers})
            </Link>
          </div>
        </div>

        {/* Supporting Operational Metrics Strip */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#A8B0A8]">Active Roster</p>
            <p className="font-mono text-3xl font-bold text-white tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.activeCount} />
            </p>
            <p className="text-[11px] text-emerald-400 mt-1">
              {Math.round((metrics.activeCount / Math.max(1, metrics.totalMembers)) * 100)}% healthy
            </p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#A8B0A8]">Expiring / Due</p>
            <p className="font-mono text-3xl font-bold text-[#FF6347] tabular-nums mt-1.5">
              {metrics.expiringCount}
              <span className="text-base text-[#A8B0A8] font-normal"> / {metrics.expiredCount}</span>
            </p>
            <p className="text-[11px] text-[#A8B0A8] mt-1">Need follow-up</p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#A8B0A8]">Pending Dues</p>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mt-1.5">
              {formatCurrency(metrics.pendingDues)}
            </p>
            <p className="text-[11px] text-amber-300 mt-1">{metrics.pendingMembersCount} accounts</p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#A8B0A8]">Today Floor</p>
            <p className="font-mono text-3xl font-bold text-white tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.todayAttendance} />
            </p>
            <p className="text-[11px] text-[#A8B0A8] mt-1">{metrics.activeTrainers} coaches live</p>
          </div>
        </div>
      </motion.section>

      {/* Primary Charts Row */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Revenue & Member Growth Area Chart */}
        <div className="lg:col-span-8 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#151A19]/8">
            <div>
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                MONTHLY REVENUE TRAJECTORY
              </h2>
              <p className="text-xs text-[#5A635E]">Collected fees across memberships &amp; personal training</p>
            </div>
            <span className="font-mono text-xs text-[#5A635E] uppercase">INR · {range} Window</span>
          </div>

          <div className="h-[270px] mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="coralAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6347" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#FF6347" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5A635E' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#5A635E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#151A19',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F5F2EA',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#FF6347"
                  strokeWidth={2.5}
                  fill="url(#coralAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Package Distribution Donut */}
        <div className="lg:col-span-4 bg-white border border-[#151A19]/12 rounded-xl p-6 flex flex-col justify-between">
          <div className="pb-4 border-b border-[#151A19]/8">
            <h2 className="font-editorial font-bold text-2xl text-[#151A19]">MEMBERSHIP MIX</h2>
            <p className="text-xs text-[#5A635E]">Active tier distribution across {members.length} members</p>
          </div>

          <div className="h-[190px] mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={packageDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {packageDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151A19',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F5F2EA',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#151A19]/8">
            {packageDistribution.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="text-[#151A19] truncate">{item.name}</span>
                </div>
                <span className="font-mono font-semibold tabular-nums text-[#5A635E]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Secondary Row: Daily Floor Traffic + Upcoming Expirations */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Daily Check-Ins */}
        <div className="lg:col-span-5 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="pb-4 border-b border-[#151A19]/8 flex items-center justify-between">
            <div>
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">DAILY FLOOR TRAFFIC</h2>
              <p className="text-xs text-[#5A635E]">QR turnstile check-ins per day</p>
            </div>
            <Link to="/dashboard/front-desk" className="text-xs font-semibold text-[#C94129] hover:underline">
              Open Scanner
            </Link>
          </div>
          <div className="h-[225px] mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData} margin={{ top: 5, right: 6, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5A635E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5A635E' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151A19',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F5F2EA',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="checkIns" name="Check-ins" fill="#151A19" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Expirations Ledger */}
        <div className="lg:col-span-7 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="pb-4 border-b border-[#151A19]/8 flex items-center justify-between">
            <div>
              <h2 className="font-editorial font-bold text-2xl text-[#151A19]">
                RENEWAL PRIORITY QUEUE
              </h2>
              <p className="text-xs text-[#5A635E]">Expiring &amp; recently lapsed memberships requiring outreach</p>
            </div>
            <Link to="/dashboard/memberships" className="text-xs font-semibold text-[#C94129] hover:underline">
              Manage All
            </Link>
          </div>

          <div className="mt-3 divide-y divide-[#151A19]/8">
            {upcomingExpirations.map((member) => {
              const days = getDaysRemaining(member.expiryDate);
              const pkg = packages.find((p) => p.id === member.packageId);
              return (
                <div
                  key={member.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <Link
                        to={`/dashboard/members/${member.id}`}
                        className="text-sm font-semibold text-[#151A19] hover:text-[#FF6347] truncate"
                      >
                        {member.name}
                      </Link>
                      <span className="font-mono text-[11px] text-[#5A635E]">{member.memberCode}</span>
                    </div>
                    <p className="text-xs text-[#5A635E] mt-0.5">
                      {pkg?.name} · Expiry {formatDate(member.expiryDate)} (
                      <span className={days < 0 ? 'text-[#C94129] font-semibold' : 'text-amber-700 font-semibold'}>
                        {days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}
                      </span>
                      )
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusText status={member.status} />
                    <button
                      type="button"
                      onClick={() => performMembershipAction(member.id, 'Renewal')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#151A19] hover:bg-[#FF6347] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Renew
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Bottom Row: Recent Payments & Studio Activity */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-7 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="pb-4 border-b border-[#151A19]/8 flex items-center justify-between">
            <h2 className="font-editorial font-bold text-2xl text-[#151A19]">RECENT RECEIPTS</h2>
            <Link to="/dashboard/payments" className="text-xs font-semibold text-[#C94129] hover:underline">
              Full Ledger
            </Link>
          </div>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[11px] uppercase tracking-[0.12em] text-[#5A635E] border-b border-[#151A19]/10">
                  <th className="py-2.5 font-semibold">Invoice</th>
                  <th className="py-2.5 font-semibold">Member</th>
                  <th className="py-2.5 font-semibold">Method</th>
                  <th className="py-2.5 font-semibold text-right">Amount</th>
                  <th className="py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151A19]/8">
                {payments.slice(0, 6).map((pay) => (
                  <tr key={pay.id} className="hover:bg-[#F5F2EA]/50">
                    <td className="py-3 font-mono font-semibold text-[#151A19]">{pay.invoiceNumber}</td>
                    <td className="py-3">
                      <p className="font-medium text-[#151A19]">{pay.memberName}</p>
                      <p className="text-[11px] text-[#5A635E]">{formatDate(pay.date)}</p>
                    </td>
                    <td className="py-3 text-[#5A635E]">{pay.method}</td>
                    <td className="py-3 text-right font-mono font-semibold tabular-nums text-[#151A19]">
                      {formatCurrency(pay.totalAmount)}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(pay)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#151A19] hover:text-[#FF6347] cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#151A19]/12 rounded-xl p-6">
          <div className="pb-4 border-b border-[#151A19]/8 flex items-center justify-between">
            <h2 className="font-editorial font-bold text-2xl text-[#151A19]">LIVE STUDIO LOG</h2>
            <CalendarClock className="w-4 h-4 text-[#5A635E]" />
          </div>
          <div className="mt-3 space-y-4">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="text-[#151A19] leading-snug">
                    <span className="font-semibold">{act.actor}</span>{' '}
                    <span className="text-[#5A635E]">{act.action}</span>{' '}
                    <span className="font-semibold">{act.target}</span>
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#5A635E] whitespace-nowrap shrink-0">
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <InvoicePreviewModal payment={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
