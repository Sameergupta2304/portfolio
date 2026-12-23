import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { EASE_LUX } from '../../lib/ease';
import { stripIndex } from '../../lib/format';

export function MobileContainer({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[560px] px-5 ${className}`.trim()}>
      {children}
    </div>
  );
}

/** Lighter, shorter motion than the desktop reveal system. */
export function MobileReveal({
  children,
  delay = 0,
  y = 14,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: EASE_LUX }}
    >
      {children}
    </motion.div>
  );
}

export function MobileSectionLabel({
  index,
  children,
}: {
  index: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-serif text-[11px] italic text-taupe">{index}</span>
      <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-gold">
        {typeof children === 'string' ? stripIndex(children) : children}
      </span>
      <span className="h-px w-8 bg-line" aria-hidden />
    </div>
  );
}

export function MobileSectionHeading({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`mt-4 font-serif text-[clamp(1.9rem,8vw,2.6rem)] leading-[1.05] tracking-[-0.02em] text-ink ${className}`.trim()}
    >
      {children}
    </h2>
  );
}

export function MobileSection({
  id,
  children,
  className = '',
  bordered = true,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  bordered?: boolean;
}) {
  return (
    <section
      id={id}
      className={`py-14 ${bordered ? 'border-t border-line/70' : ''} ${className}`.trim()}
    >
      <MobileContainer>{children}</MobileContainer>
    </section>
  );
}
