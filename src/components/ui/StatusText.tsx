import { CheckCircle2, AlertTriangle, XCircle, Snowflake } from 'lucide-react';
import { useState } from 'react';
import type { MembershipStatus } from '../../types/gym';
import { getInitials } from '../../utils/format';

export function StatusText({ status }: { status: MembershipStatus }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Active
      </span>
    );
  }
  if (status === 'expiring') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Expiring Soon
      </span>
    );
  }
  if (status === 'frozen') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 whitespace-nowrap">
        <Snowflake className="w-3.5 h-3.5 shrink-0" />
        Frozen
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C94129] whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" />
      Expired
    </span>
  );
}

interface AvatarProps {
  name: string;
  src?: string;
  tone?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export function PersonAvatar({
  name,
  src,
  tone = 'bg-[#151A19] text-[#F5F2EA]',
  size = 'md',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-lg object-cover shrink-0 border border-[#151A19]/10`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} ${tone} rounded-lg font-editorial font-bold flex items-center justify-center shrink-0 select-none tracking-wide`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
