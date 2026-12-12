import { ShieldCheck } from 'lucide-react';
import type { Member, MembershipPackage } from '../../types/gym';
import { formatDate } from '../../utils/format';
import { QRCodeGraphic } from './QRCodeGraphic';

interface DigitalMembershipCardProps {
  member: Member;
  pkg?: MembershipPackage;
  compact?: boolean;
}

export function DigitalMembershipCard({ member, pkg, compact = false }: DigitalMembershipCardProps) {
  const statusLabel =
    member.status === 'active'
      ? 'ACTIVE PASS'
      : member.status === 'expiring'
        ? 'RENEWAL DUE'
        : member.status === 'frozen'
          ? 'FROZEN PASS'
          : 'EXPIRED PASS';

  const statusColor =
    member.status === 'active'
      ? 'text-[#FF6347]'
      : member.status === 'expiring'
        ? 'text-amber-300'
        : member.status === 'frozen'
          ? 'text-sky-300'
          : 'text-rose-400';

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#151A19] text-white border border-[#2B3330] ${
        compact ? 'p-5' : 'p-6'
      }`}
    >
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, #FF6347 0%, transparent 70%)',
        }}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-2 h-5 bg-[#FF6347]" />
            <span className="font-editorial font-extrabold tracking-wider text-xl leading-none">
              SHADOZZZ
            </span>
          </div>
          <p className="text-xs text-[#A8B0A8] mt-1">Boutique Fitness Club · Member Pass</p>
        </div>

        <div className={`text-right text-xs font-mono font-semibold tracking-wider ${statusColor}`}>
          {statusLabel}
        </div>
      </div>

      <div
        className={`relative mt-6 flex ${
          compact ? 'items-center gap-4' : 'flex-col sm:flex-row sm:items-end justify-between gap-5'
        }`}
      >
        <div className="space-y-3 min-w-0">
          <div>
            <p className="text-[11px] text-[#A8B0A8]">Member Name</p>
            <p className="font-semibold text-lg text-white truncate">{member.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div>
              <p className="text-[11px] text-[#A8B0A8]">Member ID</p>
              <p className="font-mono font-medium text-[#FF6347] tabular-nums">{member.memberCode}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A8B0A8]">Valid Thru</p>
              <p className="font-mono font-medium text-white tabular-nums">{formatDate(member.expiryDate)}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] text-[#A8B0A8]">Tier</p>
              <p className="font-medium text-[#F5F2EA] truncate">{pkg?.name || 'Studio Membership'}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-2 rounded-lg shrink-0 self-start sm:self-end">
          <QRCodeGraphic
            value={`SHADOZZZ:${member.memberCode}:${member.id}`}
            size={compact ? 88 : 104}
            fgColor="#151A19"
          />
        </div>
      </div>

      <div className="relative mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#A8B0A8]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FF6347]" />
          Scan at front-desk turnstile
        </span>
        <span className="font-mono tabular-nums">Member since {formatDate(member.joinDate)}</span>
      </div>
    </div>
  );
}
