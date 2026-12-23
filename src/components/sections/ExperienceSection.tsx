import { ArrowUpRight } from 'lucide-react';
import { dateRange } from '../../lib/format';
import { useExperience, useSection } from '../../lib/queries';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function ExperienceSection() {
  const { data: experience } = useExperience();
  const section = useSection('experience');

  if (!experience?.length) return null;

  return (
    <section id="experience" className="section-shell">
      <Container>
        <SectionHeader
          index="05"
          eyebrow={section?.eyebrow || 'Experience'}
          title={section?.title || 'A working timeline.'}
          description={section?.description}
        />

        <ol className="mt-12 border-t border-line">
          {experience.map((item, index) => (
            <Reveal key={item.id} delay={0.03 * index}>
              <li className="group grid gap-4 border-b border-line py-8 sm:grid-cols-[170px_1fr_auto] sm:gap-8 sm:py-10">
                <p className="text-[10px] uppercase tracking-label text-muted sm:pt-2">
                  {dateRange(item.start_date, item.end_date, item.is_current)}
                </p>
                <div>
                  <h3 className="font-serif text-2xl leading-tight text-ink sm:text-[1.7rem]">
                    {item.position}
                  </h3>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-gold">
                    {item.organization}
                  </p>
                  {item.description && (
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>
                  )}
                </div>
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/40 text-muted transition-all duration-300 hover:border-taupe hover:text-ink sm:mt-1"
                    aria-label={`Open ${item.organization}`}
                  >
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                )}
              </li>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}
