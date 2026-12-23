import type { ReactNode } from 'react';
import { stripIndex } from '../../lib/format';
import { Reveal } from './Reveal';

interface SectionHeaderProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  index?: string;
  align?: 'left' | 'center';
  className?: string;
  children?: ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  index,
  align = 'left',
  className = '',
  children,
}: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <div className={`${centered ? 'mx-auto text-center' : ''} ${className}`.trim()}>
      {(eyebrow || index) && (
        <Reveal>
          <div
            className={`flex items-center gap-4 ${centered ? 'justify-center' : ''}`}
          >
            {index && (
              <span className="font-serif text-sm italic text-taupe">{index}</span>
            )}
            {eyebrow && <p className="eyebrow">{stripIndex(eyebrow)}</p>}
            <span className="hidden h-px w-16 bg-line sm:block" aria-hidden />
          </div>
        </Reveal>
      )}
      {title && (
        <Reveal delay={0.06}>
          <h2 className="display mt-6 max-w-4xl text-[clamp(2.2rem,5.5vw,4.4rem)] leading-[1.02] text-ink">
            {title}
          </h2>
        </Reveal>
      )}
      {description && (
        <Reveal delay={0.12}>
          <p
            className={`mt-6 max-w-prose text-[15px] leading-relaxed text-muted sm:text-base ${
              centered ? 'mx-auto' : ''
            }`}
          >
            {description}
          </p>
        </Reveal>
      )}
      {children}
    </div>
  );
}
