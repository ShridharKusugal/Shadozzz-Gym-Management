import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { formatCurrency, formatNumber } from '../../utils/format';

interface AnimatedCounterProps {
  value: number;
  format?: 'number' | 'currency' | 'percent';
  durationMs?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  format = 'number',
  durationMs = 1100,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const [displayValue, setDisplayValue] = useState(0);
  const hasAnimatedInitial = useRef(false);

  useEffect(() => {
    if (!isInView) return;

    const startVal = hasAnimatedInitial.current ? displayValue : 0;
    const diff = value - startVal;
    hasAnimatedInitial.current = true;

    if (diff === 0) {
      setDisplayValue(value);
      return;
    }

    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(Math.round(startVal + diff * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, durationMs, isInView]);

  const formatted =
    format === 'currency'
      ? formatCurrency(displayValue)
      : format === 'percent'
        ? `${displayValue}%`
        : formatNumber(displayValue);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatted}
    </span>
  );
}
