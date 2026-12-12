import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowUpDown, UserPlus, ChevronRight } from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { MembershipStatus } from '../types/gym';
import { formatCurrency, formatDate } from '../utils/format';
import { PersonAvatar, StatusText } from '../components/ui/StatusText';

type FilterStatus = 'all' | MembershipStatus | 'dues';
type SortField = 'name' | 'expiryDate' | 'pendingBalance' | 'memberCode';

export function MembersPage() {
  const { members, packages } = useGym();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [packageFilter, setPackageFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('memberCode');
  const [sortAsc, setSortAsc] = useState(true);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => {
        if (statusFilter === 'dues') {
          if (m.pendingBalance <= 0) return false;
        } else if (statusFilter !== 'all' && m.status !== statusFilter) {
          return false;
        }
        if (packageFilter !== 'all' && m.packageId !== packageFilter) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.memberCode.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortField === 'pendingBalance') return (a.pendingBalance - b.pendingBalance) * dir;
        return a[sortField].localeCompare(b[sortField]) * dir;
      });
  }, [members, query, statusFilter, packageFilter, sortField, sortAsc]);

  const counts = useMemo(
    () => ({
      all: members.length,
      active: members.filter((m) => m.status === 'active').length,
      expiring: members.filter((m) => m.status === 'expiring').length,
      expired: members.filter((m) => m.status === 'expired').length,
      frozen: members.filter((m) => m.status === 'frozen').length,
      dues: members.filter((m) => m.pendingBalance > 0).length,
    }),
    [members]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Member Directory
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            {members.length} registered studio members · Click any member row for full profile, QR pass, and plans.
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard/front-desk')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white font-display font-bold text-xs transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Register New Member
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Member ID, Name, Phone, or Email..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-zinc-200 bg-[#F5F2EA]/70 focus:bg-white focus:border-[#151A19] outline-none"
            />
          </div>

          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-lg border border-zinc-200 bg-white text-[#151A19] focus:border-[#151A19] outline-none"
          >
            <option value="all">All Packages</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Interactive Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'active', label: `Active (${counts.active})` },
              { key: 'expiring', label: `Expiring (${counts.expiring})` },
              { key: 'expired', label: `Expired (${counts.expired})` },
              { key: 'frozen', label: `Frozen (${counts.frozen})` },
              { key: 'dues', label: `Pending Dues (${counts.dues})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab.key
                  ? 'bg-[#151A19] text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:text-[#151A19]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* High-Density Member Data Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-[#F5F2EA]/60 text-xs text-zinc-500">
                <th className="py-3.5 px-5 font-semibold">
                  <button
                    onClick={() => toggleSort('memberCode')}
                    className="inline-flex items-center gap-1 hover:text-[#151A19]"
                  >
                    Member ID <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold">
                  <button
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-[#151A19]"
                  >
                    Member <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold">Phone</th>
                <th className="py-3.5 px-4 font-semibold">Package</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">
                  <button
                    onClick={() => toggleSort('expiryDate')}
                    className="inline-flex items-center gap-1 hover:text-[#151A19]"
                  >
                    Expiry Date <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  <button
                    onClick={() => toggleSort('pendingBalance')}
                    className="inline-flex items-center gap-1 hover:text-[#151A19]"
                  >
                    Pending Balance <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-zinc-500">
                    No members match your current filters. Clear search or register a new member.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const pkg = packages.find((p) => p.id === member.packageId);
                  return (
                    <tr
                      key={member.id}
                      onClick={() => navigate(`/dashboard/members/${member.id}`)}
                      className="hover:bg-zinc-50/90 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-5 font-mono text-xs font-semibold text-zinc-700 tabular-nums whitespace-nowrap">
                        {member.memberCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <PersonAvatar
                            name={member.name}
                            src={member.avatar}
                            tone={member.avatarTone}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#151A19] truncate">{member.name}</p>
                            <p className="text-xs text-zinc-500 truncate">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-zinc-600 whitespace-nowrap tabular-nums">
                        {member.phone}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-zinc-700 whitespace-nowrap">
                        {pkg?.name || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={member.status} />
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-zinc-700 whitespace-nowrap tabular-nums">
                        {formatDate(member.expiryDate)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold whitespace-nowrap tabular-nums">
                        {member.pendingBalance > 0 ? (
                          <span className="text-amber-700">
                            {formatCurrency(member.pendingBalance)}
                          </span>
                        ) : (
                          <span className="text-zinc-400">₹0</span>
                        )}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 group-hover:text-[#151A19]">
                          Profile
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
