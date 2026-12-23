import { useInterests, useSection } from '../../lib/queries';
import {
  MobileReveal,
  MobileSection,
  MobileSectionHeading,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileInterests() {
  const { data: interests } = useInterests();
  const section = useSection('interests');

  if (!interests?.length) return null;

  return (
    <MobileSection id="interests">
      <MobileReveal>
        <MobileSectionLabel index="07">
          {section?.eyebrow || 'Beyond code'}
        </MobileSectionLabel>
      </MobileReveal>
      <MobileReveal delay={0.05}>
        <MobileSectionHeading>
          {section?.title || 'What keeps me curious.'}
        </MobileSectionHeading>
      </MobileReveal>

      <div className="mt-6 space-y-6">
        {interests.map((interest, index) => (
          <MobileReveal key={interest.id} delay={0.03 * index}>
            <article>
              {interest.image ? (
                <img
                  src={interest.image}
                  alt={interest.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-2xl border border-line object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-line bg-[radial-gradient(120%_100%_at_20%_0%,#FFFFFF,#F0EDE5_55%,#E3DCCD)]">
                  <span className="font-serif text-xl italic text-ink/70">
                    {interest.title}
                  </span>
                </div>
              )}
              <h3 className="mt-3 font-serif text-xl text-ink">{interest.title}</h3>
              {interest.description && (
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                  {interest.description}
                </p>
              )}
            </article>
          </MobileReveal>
        ))}
      </div>
    </MobileSection>
  );
}
