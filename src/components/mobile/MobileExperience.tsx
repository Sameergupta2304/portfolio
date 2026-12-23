import { ArrowUpRight } from 'lucide-react';
import { dateRange } from '../../lib/format';
import { useExperience, useSection } from '../../lib/queries';
import {
  MobileReveal,
  MobileSection,
  MobileSectionHeading,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileExperience() {
  const { data: experience } = useExperience();
  const section = useSection('experience');

  if (!experience?.length) return null;

  return (
    <MobileSection id="experience">
      <MobileReveal>
        <MobileSectionLabel index="05">
          {section?.eyebrow || 'Experience'}
        </MobileSectionLabel>
      </MobileReveal>
      <MobileReveal delay={0.05}>
        <MobileSectionHeading>
          {section?.title || 'A working timeline.'}
        </MobileSectionHeading>
      </MobileReveal>

      <ol className="mt-7">
        {experience.map((item, index) => (
          <MobileReveal key={item.id} delay={0.03 * index}>
            <li className="grid grid-cols-[14px_1fr] gap-3">
              <div className="relative flex justify-center" aria-hidden>
                <span className="absolute top-2 h-2 w-2 rounded-full bg-gold" />
                {index < experience.length - 1 && (
                  <span className="absolute bottom-0 top-5 w-px bg-line" />
                )}
              </div>
              <div className="pb-7">
                <p className="text-[8px] uppercase tracking-[0.18em] text-muted">
                  {dateRange(item.start_date, item.end_date, item.is_current)}
                </p>
                <h3 className="mt-1.5 font-serif text-xl leading-tight text-ink">
                  {item.position}
                </h3>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.16em] text-gold">
                  {item.organization}
                </p>
                {item.description && (
                  <p className="mt-2 text-[12px] leading-relaxed text-muted">
                    {item.description}
                  </p>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink"
                  >
                    Visit <ArrowUpRight size={10} aria-hidden />
                  </a>
                )}
              </div>
            </li>
          </MobileReveal>
        ))}
      </ol>
    </MobileSection>
  );
}
