import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Thin coral scroll-progress hairline pinned at the very top of the viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 inset-x-0 h-[3px] bg-[#FF6347] origin-left z-50 pointer-events-none"
    />
  );
}

/**
 * Scroll-triggered upward reveal with smooth architectural easing.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 32,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked editorial headline line-by-line upward slide reveal.
 */
export function MaskedLines({
  lines,
  className = '',
  delay = 0,
  as = 'h2',
  immediate = false,
}: {
  lines: string[];
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3';
  immediate?: boolean;
}) {
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={line + i} className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
          <motion.span
            className="block"
            initial={{ y: '108%', opacity: 0 }}
            {...(immediate
              ? { animate: { y: '0%', opacity: 1 } }
              : {
                  whileInView: { y: '0%', opacity: 1 },
                  viewport: { once: true, amount: 0.2 },
                })}
            transition={{
              duration: 0.72,
              delay: delay + i * 0.11,
              ease: EDITORIAL_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Scroll-linked vertical parallax & gentle zoom frame for editorial photography.
 */
export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  offset = 36,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.04, 1.1]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={{ y, scale }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}

/**
 * Continuous GPU-accelerated studio marquee ticker (pauses smoothly on hover).
 */
const TICKER_ITEMS = [
  'CALIBRATED ELEIKO IRON',
  '18,800 SQ.FT ARCHITECTURAL FLOOR',
  'BIOMECHANICS & STRENGTH COACHING',
  'CAPPED CLUB CAPACITY · ZERO RACK WAITS',
  'SPORTS RECOVERY & MOBILITY LOFT',
  'INDIRANAGAR FLAGSHIP STUDIO',
];

export function StudioMarquee() {
  return (
    <div
      className="bg-[#151A19] border-y border-white/10 py-4 overflow-hidden select-none group"
      aria-hidden="true"
    >
      <div className="flex w-max animate-studio-marquee group-hover:[animation-play-state:paused]">
        {[0, 1].map((track) => (
          <div key={track} className="flex items-center shrink-0">
            {TICKER_ITEMS.map((item) => (
              <div key={`${track}-${item}`} className="flex items-center shrink-0">
                <span className="font-editorial font-bold text-lg sm:text-xl tracking-[0.12em] text-[#F5F2EA]/85 px-6 whitespace-nowrap">
                  {item}
                </span>
                <span className="w-1.5 h-1.5 bg-[#FF6347] rotate-45 shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
