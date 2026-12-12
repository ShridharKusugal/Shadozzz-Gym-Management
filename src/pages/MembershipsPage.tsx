import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Plus,
  Edit3,
  Archive,
  RotateCcw,
  Eye,
  Check,
  RefreshCw,
  ArrowUpCircle,
  Snowflake,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { MembershipPackage } from '../types/gym';
import { formatCurrency, formatDate, getDaysRemaining } from '../utils/format';
import { Modal } from '../components/ui/Modal';
import { StatusText } from '../components/ui/StatusText';

export function MembershipsPage() {
  const {
    packages,
    members,
    addPackage,
    updatePackage,
    toggleArchivePackage,
    performMembershipAction,
  } = useGym();

  const [showArchived, setShowArchived] = useState(false);
  const [viewPkg, setViewPkg] = useState<MembershipPackage | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<MembershipPackage | null>(null);

  // Package Form State
  const [name, setName] = useState('');
  const [audience, setAudience] = useState('');
  const [durationMonths, setDurationMonths] = useState(3);
  const [basePrice, setBasePrice] = useState(6500);
  const [taxRate, setTaxRate] = useState(18);
  const [servicesText, setServicesText] = useState('');

  // Lifecycle Console State
  const [selectedMemberId, setSelectedMemberId] = useState(members[2]?.id || members[0]?.id || '');
  const [upgradePkgId, setUpgradePkgId] = useState('pkg-annual');
  const [freezeDays, setFreezeDays] = useState(14);

  const visiblePackages = useMemo(
    () => packages.filter((p) => (showArchived ? true : p.status === 'active')),
    [packages, showArchived]
  );

  const lifecycleMember = members.find((m) => m.id === selectedMemberId) || members[0];
  const lifecyclePkg = packages.find((p) => p.id === lifecycleMember?.packageId);

  const lifecycleProgress = useMemo(() => {
    if (!lifecycleMember || !lifecyclePkg) return { daysLeft: 0, pct: 0 };
    const daysLeft = getDaysRemaining(lifecycleMember.expiryDate);
    const total = Math.max(1, lifecyclePkg.durationDays);
    const pct = Math.max(0, Math.min(100, Math.round((daysLeft / total) * 100)));
    return { daysLeft, pct };
  }, [lifecycleMember, lifecyclePkg]);

  const openAddModal = () => {
    setEditingPkg(null);
    setName('');
    setAudience('For goal-driven studio members');
    setDurationMonths(3);
    setBasePrice(7500);
    setTaxRate(18);
    setServicesText(
      'Full gym floor & turf access\nMonthly InBody composition scan\nDigital QR turnstile pass'
    );
    setEditModalOpen(true);
  };

  const openEditModal = (pkg: MembershipPackage) => {
    setEditingPkg(pkg);
    setName(pkg.name);
    setAudience(pkg.audience);
    setDurationMonths(pkg.durationMonths);
    setBasePrice(pkg.basePrice);
    setTaxRate(pkg.taxRate);
    setServicesText(pkg.includedServices.join('\n'));
    setEditModalOpen(true);
  };

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    const includedServices = servicesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingPkg) {
      updatePackage({
        ...editingPkg,
        name,
        audience,
        durationMonths,
        durationDays: durationMonths * 30,
        basePrice,
        taxRate,
        includedServices,
      });
    } else {
      addPackage({
        name,
        audience,
        durationMonths,
        durationDays: durationMonths * 30,
        basePrice,
        taxRate,
        includedServices,
        personalTrainingAvailability: 'Optional 1-on-1 coaching add-on available',
        conditions: 'Standard studio etiquette & 14-day freeze eligibility apply.',
        status: 'active',
      });
    }
    setEditModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Membership Packages &amp; Lifecycle
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Configure tiered studio plans, GST tax breakdowns, and demonstrate real-time renewals, upgrades, and freezes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowArchived((v) => !v)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 whitespace-nowrap"
          >
            {showArchived ? 'Hide Archived' : 'Show Archived'}
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white font-display font-bold text-xs transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Package
          </button>
        </div>
      </div>

      {/* Membership Package Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visiblePackages.map((pkg, idx) => {
          const taxAmt = Math.round((pkg.basePrice * pkg.taxRate) / 100);
          const total = pkg.basePrice + taxAmt;
          const subscriberCount = members.filter((m) => m.packageId === pkg.id).length;
          const isArchived = pkg.status === 'archived';

          return (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${
                pkg.featured && !isArchived
                  ? 'bg-[#151A19] text-white border-[#151A19]'
                  : isArchived
                    ? 'bg-zinc-100/70 text-zinc-500 border-zinc-200'
                    : 'bg-white text-[#151A19] border-zinc-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      className={`text-xs font-medium ${
                        pkg.featured && !isArchived ? 'text-[#FF6347]' : 'text-zinc-500'
                      }`}
                    >
                      {pkg.audience}
                    </p>
                    <h3 className="font-display font-bold text-xl mt-1">{pkg.name}</h3>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold whitespace-nowrap ${
                      isArchived
                        ? 'text-zinc-500'
                        : pkg.featured
                          ? 'text-[#FF6347]'
                          : 'text-emerald-700'
                    }`}
                  >
                    {isArchived ? 'Archived' : 'Active'}
                  </span>
                </div>

                <div className="mt-5 pb-5 border-b border-current/10">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-extrabold text-3xl tabular-nums">
                      {formatCurrency(total)}
                    </span>
                    <span
                      className={`text-xs ${
                        pkg.featured && !isArchived ? 'text-zinc-400' : 'text-zinc-500'
                      }`}
                    >
                      / {pkg.durationMonths} {pkg.durationMonths === 1 ? 'month' : 'months'}
                    </span>
                  </div>
                  <p
                    className={`text-xs font-mono mt-1 tabular-nums ${
                      pkg.featured && !isArchived ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  >
                    Base {formatCurrency(pkg.basePrice)} + {pkg.taxRate}% GST ({formatCurrency(taxAmt)}) ·{' '}
                    {subscriberCount} members
                  </p>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs">
                  {pkg.includedServices.map((srv, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          pkg.featured && !isArchived ? 'text-[#FF6347]' : 'text-emerald-600'
                        }`}
                      />
                      <span
                        className={
                          pkg.featured && !isArchived ? 'text-zinc-200' : 'text-zinc-700'
                        }
                      >
                        {srv}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-current/10 flex items-center justify-between gap-2">
                <button
                  onClick={() => setViewPkg(pkg)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline ${
                    pkg.featured && !isArchived ? 'text-white' : 'text-[#151A19]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Details
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(pkg)}
                    className={`p-2 rounded-lg transition-colors ${
                      pkg.featured && !isArchived
                        ? 'text-zinc-300 hover:bg-white/10 hover:text-white'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#151A19]'
                    }`}
                    title="Edit Package"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleArchivePackage(pkg.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      pkg.featured && !isArchived
                        ? 'text-zinc-300 hover:bg-white/10 hover:text-white'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#151A19]'
                    }`}
                    title={isArchived ? 'Restore Package' : 'Archive Package'}
                  >
                    {isArchived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Membership Lifecycle Interactive Console */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
          <div>
            <h3 className="font-display font-bold text-lg text-[#151A19]">
              Membership Lifecycle Simulator
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Demonstrate Renewal, Tier Upgrade, Freeze/Unfreeze, and automated expiry date calculations on any member.
            </p>
          </div>
          <select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-[#151A19] font-medium max-w-xs"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.memberCode} — {m.name} ({m.status})
              </option>
            ))}
          </select>
        </div>

        {lifecycleMember && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-display font-bold text-lg text-[#151A19]">
                    {lifecycleMember.name}
                  </h4>
                  <p className="text-xs text-zinc-500 font-mono">
                    {lifecycleMember.memberCode} · {lifecyclePkg?.name}
                  </p>
                </div>
                <StatusText status={lifecycleMember.status} />
              </div>

              {/* Expiry Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-600 font-medium">
                    Validity Window: {formatDate(lifecycleMember.startDate)} →{' '}
                    {formatDate(lifecycleMember.expiryDate)}
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      lifecycleProgress.daysLeft <= 7
                        ? 'text-rose-700'
                        : lifecycleProgress.daysLeft <= 20
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {lifecycleProgress.daysLeft >= 0
                      ? `${lifecycleProgress.daysLeft} days left`
                      : `Expired ${Math.abs(lifecycleProgress.daysLeft)}d ago`}
                  </span>
                </div>
                <div className="h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${lifecycleProgress.pct}%` }}
                    transition={{ duration: 0.45 }}
                    className={`h-full rounded-full ${
                      lifecycleMember.status === 'expired'
                        ? 'bg-rose-600'
                        : lifecycleMember.status === 'expiring'
                          ? 'bg-amber-500'
                          : lifecycleMember.status === 'frozen'
                            ? 'bg-sky-500'
                            : 'bg-[#151A19]'
                    }`}
                  />
                </div>
                {lifecycleMember.frozenUntil && (
                  <p className="text-xs text-sky-700 font-medium">
                    Currently frozen until {formatDate(lifecycleMember.frozenUntil)} (expiry auto-extended).
                  </p>
                )}
              </div>
            </div>

            {/* Interactive Lifecycle Controls */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                onClick={() => performMembershipAction(lifecycleMember.id, 'Renewal')}
                className="p-4 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white text-left transition-colors"
              >
                <RefreshCw className="w-4 h-4 mb-2" />
                <p className="font-display font-bold text-sm">Renew Current Plan</p>
                <p className="text-xs text-white/90 mt-0.5">
                  Extends expiry by +{lifecyclePkg?.durationDays || 30} days
                </p>
              </button>

              <div className="p-4 rounded-xl border border-zinc-200 bg-[#F5F2EA]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <ArrowUpCircle className="w-4 h-4 text-[#151A19]" />
                  <select
                    value={upgradePkgId}
                    onChange={(e) => setUpgradePkgId(e.target.value)}
                    className="text-xs bg-white border border-zinc-300 rounded px-2 py-1"
                  >
                    {packages
                      .filter((p) => p.status === 'active')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </div>
                <button
                  onClick={() =>
                    performMembershipAction(lifecycleMember.id, 'Upgrade', upgradePkgId)
                  }
                  className="w-full py-1.5 rounded-lg bg-[#151A19] text-white text-xs font-semibold hover:bg-zinc-800"
                >
                  Apply Tier Upgrade
                </button>
              </div>

              <div className="sm:col-span-2 p-4 rounded-xl border border-zinc-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Snowflake className="w-4 h-4 text-sky-600" />
                  <div>
                    <p className="text-xs font-bold text-[#151A19]">Membership Freeze Control</p>
                    <p className="text-[11px] text-zinc-500">
                      Pauses billing window and adds freeze days to expiry date
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {lifecycleMember.status !== 'frozen' && (
                    <select
                      value={freezeDays}
                      onChange={(e) => setFreezeDays(Number(e.target.value))}
                      className="text-xs border border-zinc-300 rounded-lg px-2.5 py-1.5 bg-white"
                    >
                      <option value={7}>7 Days</option>
                      <option value={14}>14 Days</option>
                      <option value={30}>30 Days</option>
                    </select>
                  )}
                  <button
                    onClick={() =>
                      performMembershipAction(
                        lifecycleMember.id,
                        lifecycleMember.status === 'frozen' ? 'Unfreeze' : 'Freeze',
                        undefined,
                        freezeDays
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg border border-zinc-300 hover:bg-zinc-100 text-xs font-semibold text-[#151A19]"
                  >
                    {lifecycleMember.status === 'frozen' ? 'Unfreeze Now' : 'Freeze Plan'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* View Package Details Modal */}
      <Modal
        open={Boolean(viewPkg)}
        onClose={() => setViewPkg(null)}
        title={viewPkg?.name || ''}
        subtitle={viewPkg?.audience}
        size="md"
      >
        {viewPkg && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-3 bg-[#F5F2EA]/70 p-4 rounded-xl">
              <div>
                <p className="text-xs text-zinc-500">Duration</p>
                <p className="font-mono font-bold text-[#151A19] mt-0.5">
                  {viewPkg.durationMonths} Mo ({viewPkg.durationDays}d)
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Base + Tax</p>
                <p className="font-mono font-bold text-[#151A19] mt-0.5 tabular-nums">
                  {formatCurrency(viewPkg.basePrice)} + {viewPkg.taxRate}%
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Total Fee</p>
                <p className="font-mono font-bold text-emerald-700 mt-0.5 tabular-nums">
                  {formatCurrency(Math.round(viewPkg.basePrice * (1 + viewPkg.taxRate / 100)))}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-500 mb-2">Included Services</p>
              <ul className="space-y-2">
                {viewPkg.includedServices.map((s, i) => (
                  <li key={i} className="flex items-center gap-2 text-zinc-700">
                    <Check className="w-4 h-4 text-emerald-600" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Package Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={editingPkg ? `Edit ${editingPkg.name}` : 'Create Membership Package'}
        subtitle="Changes apply immediately across registration and billing modules"
        size="md"
      >
        <form onSubmit={handleSavePackage} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Package Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend Warrior Pass"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Target Audience</label>
            <input
              required
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Months</label>
              <input
                type="number"
                min={1}
                max={24}
                required
                value={durationMonths}
                onChange={(e) => setDurationMonths(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Base Price (₹)</label>
              <input
                type="number"
                min={500}
                required
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">GST (%)</label>
              <input
                type="number"
                min={0}
                max={28}
                required
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Included Services (one per line)
            </label>
            <textarea
              rows={4}
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#FF6347] hover:bg-[#E55036] text-white rounded-lg"
            >
              {editingPkg ? 'Save Changes' : 'Create Package'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
