import { useSkills, useSection } from '../../lib/queries';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function SkillsSection() {
  const { data: categories } = useSkills();
  const section = useSection('skills');

  if (!categories?.length) return null;

  return (
    <section id="skills" className="section-shell bg-sand/60">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeader
              index="04"
              eyebrow={section?.eyebrow || 'Toolkit'}
              title={section?.title || 'Tools I reach for.'}
              description={
                section?.description ||
                'The stack is intentional - chosen for clarity, not for volume.'
              }
            />
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-sm text-[13px] leading-relaxed text-muted">
                No arbitrary percentages. Just the tools I have actually worked with,
                grouped by where they fit.
              </p>
            </Reveal>
          </div>

          <div>
            {categories.map((category, index) => (
              <Reveal key={category.id} delay={0.04 * index}>
                <div className="grid gap-4 border-t border-line py-8 sm:grid-cols-[150px_1fr] sm:gap-8 lg:py-10">
                  <div>
                    <span className="font-serif text-xs italic text-taupe">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl leading-tight text-ink">
                      {category.name}
                    </h3>
                  </div>
                  <ul className="flex flex-wrap content-start gap-x-6 gap-y-2.5 pt-1">
                    {category.skills.map((skill) => (
                      <li
                        key={skill.id}
                        className="group flex cursor-default items-center gap-2.5 text-sm text-muted transition-colors duration-300 hover:text-ink"
                      >
                        <span
                          className="h-1 w-1 rounded-full bg-taupe transition-colors duration-300 group-hover:bg-gold"
                          aria-hidden
                        />
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
            <div className="border-t border-line" />
          </div>
        </div>
      </Container>
    </section>
  );
}
