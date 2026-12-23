import { useRef } from 'react';
import { paragraphs } from '../../lib/format';
import { useLineReveal } from '../../lib/motion';
import { useProfile, useSection } from '../../lib/queries';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function AboutSection() {
  const { data: profile } = useProfile();
  const section = useSection('about');
  const ruleRef = useRef<HTMLSpanElement>(null);
  useLineReveal(ruleRef);

  const aboutParagraphs = paragraphs(profile?.about_text);

  return (
    <section id="about" className="section-shell bg-sand/60">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-20">
          <div>
            <SectionHeader
              index="01"
              eyebrow={section?.eyebrow || 'About'}
              title={profile?.about_heading || 'Engineering-minded, design-led.'}
              description={section?.description}
            />

            <Reveal delay={0.1}>
              <div className="mt-10 flex items-center gap-4">
                <span className="font-serif text-5xl italic text-taupe/70">SG</span>
                <span ref={ruleRef} className="h-px flex-1 bg-line" aria-hidden />
              </div>
            </Reveal>

            {profile?.education && (
              <Reveal delay={0.15}>
                <dl className="mt-8 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="eyebrow">Education</dt>
                    <dd className="mt-2 text-sm leading-relaxed text-ink/85">
                      {profile.education}
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Focus</dt>
                    <dd className="mt-2 text-sm leading-relaxed text-ink/85">
                      Full-stack development and interface engineering.
                    </dd>
                  </div>
                </dl>
              </Reveal>
            )}

            {profile?.resume && (
              <Reveal delay={0.18}>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost mt-8"
                >
                  Download resume
                </a>
              </Reveal>
            )}
          </div>

          <div className="lg:pt-16">
            {aboutParagraphs.length > 0 ? (
              aboutParagraphs.map((paragraph, index) => (
                <Reveal key={index} delay={0.06 * index}>
                  <p
                    className={`max-w-prose leading-[1.85] text-muted ${
                      index === 0
                        ? 'text-lg text-ink/85 sm:text-xl'
                        : 'mt-6 text-[15px] sm:text-base'
                    }`}
                  >
                    {paragraph}
                  </p>
                </Reveal>
              ))
            ) : (
              <p className="text-sm text-muted">
                About content will appear here once it is added in the dashboard.
              </p>
            )}

            {profile?.philosophy && (
              <Reveal delay={0.18}>
                <blockquote className="relative mt-10 rounded-2xl border border-champagne bg-white/60 p-7 sm:p-9">
                  <span
                    aria-hidden
                    className="absolute -top-5 left-7 font-serif text-6xl leading-none text-taupe/50"
                  >
                    &ldquo;
                  </span>
                  <p className="font-serif text-xl leading-snug text-ink sm:text-2xl">
                    {profile.philosophy}
                  </p>
                  <footer className="mt-5 text-[9px] uppercase tracking-label text-muted">
                    Working philosophy
                  </footer>
                </blockquote>
              </Reveal>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
