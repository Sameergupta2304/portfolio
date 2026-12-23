import { useInterests, useSection } from '../../lib/queries';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function InterestsSection() {
  const { data: interests } = useInterests();
  const section = useSection('interests');

  if (!interests?.length) return null;

  return (
    <section id="interests" className="section-shell">
      <Container>
        <SectionHeader
          index="07"
          eyebrow={section?.eyebrow || 'Beyond code'}
          title={section?.title || 'What keeps me curious.'}
          description={section?.description}
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {interests.map((interest, index) => (
            <Reveal key={interest.id} delay={0.05 * index}>
              <article className="group overflow-hidden rounded-2xl border border-line bg-white/60">
                {interest.image ? (
                  <div className="overflow-hidden">
                    <img
                      src={interest.image}
                      alt={interest.title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]"
                    />
                  </div>
                ) : (
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[radial-gradient(120%_100%_at_20%_0%,#FFFFFF,#F0EDE5_55%,#E3DCCD)]">
                    <span
                      aria-hidden
                      className="absolute h-40 w-40 rounded-full border border-white/80"
                    />
                    <span
                      aria-hidden
                      className="absolute h-24 w-24 rounded-full border border-taupe/30"
                    />
                    <span className="relative font-serif text-2xl italic text-ink/70">
                      {interest.title}
                    </span>
                  </div>
                )}
                <div className="p-6">
                  <h3 className="font-serif text-xl text-ink">{interest.title}</h3>
                  {interest.description && (
                    <p className="mt-2 text-[13px] leading-relaxed text-muted">
                      {interest.description}
                    </p>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
