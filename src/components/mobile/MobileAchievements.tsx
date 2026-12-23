import { ArrowUpRight } from 'lucide-react';
import { formatDate } from '../../lib/format';
import { useAchievements, useSection } from '../../lib/queries';
import {
  MobileReveal,
  MobileSection,
  MobileSectionHeading,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileAchievements() {
  const { data: achievements } = useAchievements();
  const section = useSection('achievements');

  if (!achievements?.length) return null;

  return (
    <MobileSection id="achievements" className="bg-sand/50">
      <MobileReveal>
        <MobileSectionLabel index="06">
          {section?.eyebrow || 'Recognition'}
        </MobileSectionLabel>
      </MobileReveal>
      <MobileReveal delay={0.05}>
        <MobileSectionHeading>
          {section?.title || 'Milestones worth noting.'}
        </MobileSectionHeading>
      </MobileReveal>

      <div className="mt-6 space-y-4">
        {achievements.map((achievement, index) => (
          <MobileReveal key={achievement.id} delay={0.03 * index}>
            <article className="rounded-2xl border border-line bg-white/70 p-5">
              <div className="flex items-center justify-between gap-3 text-[8px] uppercase tracking-[0.18em]">
                <span className="text-gold">{achievement.category || 'Achievement'}</span>
                <span className="text-muted">{formatDate(achievement.date)}</span>
              </div>
              {achievement.image && (
                <img
                  src={achievement.image}
                  alt={achievement.title}
                  loading="lazy"
                  className="mt-3 aspect-[16/10] w-full rounded-xl object-cover"
                />
              )}
              <h3 className="mt-3 font-serif text-xl leading-tight text-ink">
                {achievement.title}
              </h3>
              {achievement.description && (
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  {achievement.description}
                </p>
              )}
              {achievement.reference_url && (
                <a
                  href={achievement.reference_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink"
                >
                  Reference <ArrowUpRight size={10} aria-hidden />
                </a>
              )}
            </article>
          </MobileReveal>
        ))}
      </div>
    </MobileSection>
  );
}
