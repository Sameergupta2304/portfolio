import { ArrowUpRight } from 'lucide-react';
import { formatDate } from '../../lib/format';
import { useAchievements, useSection } from '../../lib/queries';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function AchievementsSection() {
  const { data: achievements } = useAchievements();
  const section = useSection('achievements');

  if (!achievements?.length) return null;

  return (
    <section id="achievements" className="section-shell bg-sand/60">
      <Container>
        <SectionHeader
          index="06"
          eyebrow={section?.eyebrow || 'Recognition'}
          title={section?.title || 'Milestones worth noting.'}
          description={section?.description}
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((achievement, index) => (
            <Reveal key={achievement.id} delay={0.05 * index}>
              <article className="group flex h-full flex-col rounded-2xl border border-line bg-white/70 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-taupe/70 hover:shadow-lux">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[9px] uppercase tracking-label text-gold">
                    {achievement.category || 'Achievement'}
                  </span>
                  <span className="font-serif text-xs italic text-taupe">
                    {formatDate(achievement.date)}
                  </span>
                </div>
                {achievement.image && (
                  <div className="mt-5 overflow-hidden rounded-xl">
                    <img
                      src={achievement.image}
                      alt={achievement.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <h3 className="mt-5 font-serif text-xl leading-tight text-ink">
                  {achievement.title}
                </h3>
                {achievement.description && (
                  <p className="mt-3 flex-1 text-[13px] leading-relaxed text-muted">
                    {achievement.description}
                  </p>
                )}
                {achievement.reference_url && (
                  <a
                    href={achievement.reference_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
                  >
                    Reference <ArrowUpRight size={12} aria-hidden />
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
