import { useSkills, useSection } from '../../lib/queries';
import {
  MobileReveal,
  MobileSection,
  MobileSectionHeading,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileSkills() {
  const { data: categories } = useSkills();
  const section = useSection('skills');

  if (!categories?.length) return null;

  return (
    <MobileSection id="skills" className="bg-sand/50">
      <MobileReveal>
        <MobileSectionLabel index="04">
          {section?.eyebrow || 'Toolkit'}
        </MobileSectionLabel>
      </MobileReveal>
      <MobileReveal delay={0.05}>
        <MobileSectionHeading>
          {section?.title || 'Tools I reach for.'}
        </MobileSectionHeading>
      </MobileReveal>
      <MobileReveal delay={0.08}>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          {section?.description ||
            'The stack is intentional - chosen for clarity, not for volume.'}
        </p>
      </MobileReveal>

      <div className="mt-7 space-y-6">
        {categories.map((category, index) => (
          <MobileReveal key={category.id} delay={0.03 * index}>
            <div className="border-t border-line pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-xl leading-tight text-ink">
                  {category.name}
                </h3>
                <span className="font-serif text-[11px] italic text-taupe">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {category.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="rounded-full border border-line bg-white/70 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.12em] text-ink/70"
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          </MobileReveal>
        ))}
      </div>
    </MobileSection>
  );
}
