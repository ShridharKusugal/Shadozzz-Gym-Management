import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download, FileText, Printer, Search, ArrowUpDown } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { HISTORICAL_MONTHLY_ANALYTICS } from '../data/mockData';
import { downloadCSV, formatCurrency, formatDate } from '../utils/format';
import { downloadSummaryReportPDF } from '../utils/pdfExport';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';

type ReportTab = 'revenue' | 'members' | 'attendance' | 'trainers';

export function ReportsPage() {
  const { members, payments, attendance, trainers, packages, addToast } = useGym();

  const [reportTab, setReportTab] = useState<ReportTab>('revenue');
  const [period, setPeriod] = useState<'dec' | 'q4' | '6m'>('6m');
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(false);

  const summary = useMemo(() => {
    const dailyRevenue = payments
      .filter((p) => p.date === '2026-12-11')
      .reduce((s, p) => s + p.totalAmount, 0);
    const monthlyRevenue =
      285000 +
      payments
        .filter((p) => p.date.startsWith('2026-12'))
        .reduce((s, p) => s + p.totalAmount, 0);
    const totalCollections = payments.reduce((s, p) => s + p.totalAmount, 0);
    const pendingDues = members.reduce((s, m) => s + m.pendingBalance, 0);
    const activeMembers = members.filter((m) => m.status === 'active').length;
    const expiredMembers = members.filter((m) => m.status === 'expired').length;
    const newRegistrations = members.filter((m) => m.joinDate >= '2026-12-01').length;
    const avgAttendance = Math.round(
      members.reduce((s, m) => s + m.monthlyCheckIns, 0) / Math.max(1, members.length)
    );
    return {
      dailyRevenue,
      monthlyRevenue,
      totalCollections,
      pendingDues,
      activeMembers,
      expiredMembers,
      newRegistrations,
      avgAttendance,
    };
  }, [members, payments]);

  const chartData = useMemo(() => {
    if (period === 'dec') return HISTORICAL_MONTHLY_ANALYTICS.slice(-2);
    if (period === 'q4') return HISTORICAL_MONTHLY_ANALYTICS.slice(-3);
    return HISTORICAL_MONTHLY_ANALYTICS;
  }, [period]);

  // Dynamic filtered rows for table & CSV/PDF export
  const tableConfig = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (reportTab === 'revenue') {
      const rows = payments
        .filter(
          (p) =>
            !q ||
            p.memberName.toLowerCase().includes(q) ||
            p.invoiceNumber.toLowerCase().includes(q) ||
            p.method.toLowerCase().includes(q)
        )
        .sort((a, b) => (sortAsc ? a.totalAmount - b.totalAmount : b.totalAmount - a.totalAmount))
        .map((p) => [
          p.invoiceNumber,
          formatDate(p.date),
          p.memberName,
          p.paymentType,
          p.method,
          formatCurrency(p.totalAmount),
        ]);
      return {
        title: 'Revenue & Collections Report',
        headers: ['Invoice #', 'Date', 'Member', 'Type', 'Method', 'Amount'],
        rows,
      };
    }

    if (reportTab === 'members') {
      const rows = members
        .filter(
          (m) =>
            !q ||
            m.name.toLowerCase().includes(q) ||
            m.memberCode.toLowerCase().includes(q) ||
            m.status.toLowerCase().includes(q)
        )
        .sort((a, b) =>
          sortAsc ? a.pendingBalance - b.pendingBalance : b.pendingBalance - a.pendingBalance
        )
        .map((m) => {
          const pkg = packages.find((p) => p.id === m.packageId);
          return [
            m.memberCode,
            m.name,
            pkg?.name || '—',
            m.status.toUpperCase(),
            formatDate(m.expiryDate),
            formatCurrency(m.pendingBalance),
          ];
        });
      return {
        title: 'Membership & Pending Dues Report',
        headers: ['Member ID', 'Name', 'Package', 'Status', 'Expiry', 'Pending Dues'],
        rows,
      };
    }

    if (reportTab === 'attendance') {
      const rows = attendance
        .filter(
          (a) =>
            !q ||
            a.memberName.toLowerCase().includes(q) ||
            a.memberCode.toLowerCase().includes(q) ||
            a.method.toLowerCase().includes(q)
        )
        .map((a) => [
          formatDate(a.date),
          a.checkInTime,
          a.memberCode,
          a.memberName,
          a.method,
          a.outcome === 'granted' ? 'Granted' : a.outcome === 'pending_dues' ? 'Dues Warning' : 'Blocked',
        ]);
      return {
        title: 'Studio Attendance Statistics',
        headers: ['Date', 'Check-In', 'Member ID', 'Member', 'Method', 'Outcome'],
        rows,
      };
    }

    const rows = trainers
      .filter((t) => !q || t.name.toLowerCase().includes(q) || t.specialization.toLowerCase().includes(q))
      .sort((a, b) =>
        sortAsc
          ? a.completedSessionsMonth - b.completedSessionsMonth
          : b.completedSessionsMonth - a.completedSessionsMonth
      )
      .map((t) => [
        t.code,
        t.name,
        t.specialization,
        String(members.filter((m) => m.assignedTrainerId === t.id).length),
        String(t.completedSessionsMonth),
        `${t.rating} / 5.0`,
      ]);
    return {
      title: 'Trainer Activity & PT Productivity',
      headers: ['Code', 'Trainer', 'Specialization', 'Assigned Clients', 'Month PT', 'Rating'],
      rows,
    };
  }, [reportTab, search, sortAsc, payments, members, packages, attendance, trainers]);

  const handleExportCSV = () => {
    downloadCSV(
      `Shadozzz_${reportTab}_report.csv`,
      tableConfig.headers,
      tableConfig.rows
    );
    addToast({
      type: 'success',
      title: 'CSV Downloaded',
      description: `${tableConfig.rows.length} rows exported for ${tableConfig.title}.`,
    });
  };

  const handleExportPDF = () => {
    downloadSummaryReportPDF(
      tableConfig.title,
      period === 'dec' ? 'December 2026' : period === 'q4' ? 'Q4 2026' : 'Jul – Dec 2026',
      [
        { label: 'Monthly Revenue (Dec)', value: `INR ${summary.monthlyRevenue.toLocaleString('en-IN')}` },
        { label: 'Pending Dues', value: `INR ${summary.pendingDues.toLocaleString('en-IN')}` },
        { label: 'Active / Expired Members', value: `${summary.activeMembers} Active / ${summary.expiredMembers} Expired` },
        { label: 'Avg Monthly Visits', value: `${summary.avgAttendance} check-ins / member` },
      ],
      tableConfig.headers,
      tableConfig.rows
    );
    addToast({
      type: 'success',
      title: 'PDF Report Downloaded',
      description: `${tableConfig.title} compiled successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Reports &amp; Financial Analytics
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Audit studio revenue, dues, attendance, and coaching output with live CSV, PDF, and print exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-[#151A19] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF6347] hover:bg-[#E55036] text-xs font-bold text-white whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            Download PDF
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#151A19] hover:bg-zinc-800 text-xs font-semibold text-white whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Preview
          </button>
        </div>
      </div>

      {/* 8 Summary Metric Cells */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Daily Revenue (Today)', value: summary.dailyRevenue, format: 'currency' as const },
          { label: 'Monthly Revenue (Dec)', value: summary.monthlyRevenue, format: 'currency' as const, dark: true },
          { label: 'Pending Dues', value: summary.pendingDues, format: 'currency' as const },
          { label: 'Active Members', value: summary.activeMembers, format: 'number' as const },
          { label: 'Expired Members', value: summary.expiredMembers, format: 'number' as const },
          { label: 'New Registrations (Dec)', value: summary.newRegistrations, format: 'number' as const },
          { label: 'Avg Check-Ins / Member', value: summary.avgAttendance, format: 'number' as const },
          { label: 'Active Coaches', value: trainers.filter((t) => t.status === 'Active').length, format: 'number' as const },
        ].map((item) => (
          <div
            key={item.label}
            className={`p-4 rounded-xl border ${
              item.dark
                ? 'bg-[#151A19] text-white border-[#151A19]'
                : 'bg-white text-[#151A19] border-zinc-200'
            }`}
          >
            <p className={`text-xs ${item.dark ? 'text-zinc-400' : 'text-zinc-500'}`}>{item.label}</p>
            <AnimatedCounter
              value={item.value}
              format={item.format}
              className={`block mt-1.5 font-display font-bold text-xl ${
                item.dark ? 'text-[#FF6347]' : 'text-[#151A19]'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Interactive Chart Section */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-base text-[#151A19]">
              Revenue vs Attendance Performance
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Compare monthly collection volume across studio reporting periods
            </p>
          </div>
          <div className="inline-flex p-1 bg-zinc-100 rounded-lg no-print">
            {(
              [
                { key: 'dec', label: 'Recent 2 Mo' },
                { key: 'q4', label: 'Q4 2026' },
                { key: '6m', label: '6 Months' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                onClick={() => setPeriod(opt.key)}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  period === opt.key ? 'bg-[#151A19] text-white' : 'text-zinc-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                tick={{ fontSize: 11, fill: '#71717A' }}
                axisLine={false}
                tickLine={false}
                width={54}
              />
              <Tooltip
                formatter={(v) => [formatCurrency(Number(v)), 'Revenue']}
                contentStyle={{
                  backgroundColor: '#151A19',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="revenue" fill="#151A19" radius={[6, 6, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Report Dataset Tabs + Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden print-surface">
        <div className="p-5 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'revenue', label: 'Revenue & Collections' },
                { key: 'members', label: 'Members & Dues' },
                { key: 'attendance', label: 'Attendance Logs' },
                { key: 'trainers', label: 'Trainer Activity' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setReportTab(t.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  reportTab === t.key
                    ? 'bg-[#151A19] text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:text-[#151A19]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter table rows..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-[#F5F2EA]/70 focus:bg-white focus:border-[#151A19] outline-none"
              />
            </div>
            <button
              onClick={() => setSortAsc((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-700 whitespace-nowrap"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#F5F2EA]/60 border-b border-zinc-200 text-xs text-zinc-500">
                {tableConfig.headers.map((h, i) => (
                  <th
                    key={h}
                    className={`py-3 px-5 font-semibold ${
                      i === tableConfig.headers.length - 1 ? 'text-right' : ''
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {tableConfig.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-zinc-50">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3 px-5 whitespace-nowrap ${
                        cIdx === 0 || cIdx === row.length - 1
                          ? 'font-mono font-semibold text-[#151A19] tabular-nums'
                          : 'text-zinc-700'
                      } ${cIdx === row.length - 1 ? 'text-right' : ''}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
