import type { ReactNode } from 'react';
import { paragraphs } from '../../lib/format';
import { useProfile, useSection } from '../../lib/queries';
import { MobileReveal, MobileSection } from './MobilePrimitives';

function Block({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: ReactNode;
  delay?: number;
}) {
  return (
    <MobileReveal delay={delay}>
      <div>
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-gold">
          {title}
        </p>
        <div className="mt-2 space-y-2.5">{children}</div>
      </div>
    </MobileReveal>
  );
}

function InfoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-white/55 px-4 py-3.5">
      <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-gold">
        {label}
      </p>
      <p className="mt-1.5 text-[13px] leading-snug text-ink/85">{children}</p>
    </div>
  );
}

export function MobileAbout() {
  const { data: profile } = useProfile();
  const section = useSection('about');
  const body = paragraphs(profile?.about_text);
  const firstBlock = body.slice(0, 2);
  const secondBlock = body.slice(2);

  return (
    <MobileSection id="about">
      <MobileReveal>
        <div className="flex items-center gap-2.5">
          <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-gold">
            About me
          </span>
          <span className="font-serif text-[11px] italic text-taupe">/ 01</span>
          <span className="h-px w-8 bg-line" aria-hidden />
        </div>
      </MobileReveal>

      <MobileReveal delay={0.04}>
        <h2 className="mt-3 max-w-[18ch] font-serif text-[clamp(1.95rem,8vw,2.6rem)] leading-[1.04] tracking-[-0.02em] text-ink">
          {profile?.about_heading || 'Engineering-minded, design-led.'}
        </h2>
      </MobileReveal>

      <MobileReveal delay={0.07}>
        <p className="mt-2.5 max-w-[32ch] font-serif text-[15px] italic leading-snug text-muted">
          {section?.description || 'Curious by nature. Driven by building.'}
        </p>
      </MobileReveal>

      <div className="mt-7 space-y-6">
        {firstBlock.length > 0 && (
          <Block title="A little about me">
            {firstBlock.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'text-[15px] leading-[1.7] text-ink/85'
                    : 'text-[15px] leading-[1.7] text-muted'
                }
              >
                {paragraph}
              </p>
            ))}
          </Block>
        )}

        {secondBlock.length > 0 && (
          <Block title="What drives me" delay={0.04}>
            {secondBlock.map((paragraph, index) => (
              <p key={index} className="text-[15px] leading-[1.7] text-muted">
                {paragraph}
              </p>
            ))}
          </Block>
        )}
      </div>

      <MobileReveal delay={0.05}>
        <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
          <InfoCard label="Education">
            {profile?.education || 'B.Tech CSE - AI & Data Science.'}
          </InfoCard>
          <InfoCard label="Current focus">
            Full-stack development and interface engineering.
          </InfoCard>
        </div>
      </MobileReveal>

      {profile?.philosophy && (
        <MobileReveal delay={0.06}>
          <figure className="relative mt-7 overflow-hidden rounded-2xl bg-champagne/70 px-5 py-5">
            <span
              aria-hidden
              className="absolute right-4 top-2 font-serif text-5xl leading-none text-white/60"
            >
              &rdquo;
            </span>
            <blockquote className="relative">
              <p className="pr-6 font-serif text-[19px] leading-[1.35] text-ink">
                {profile.philosophy}
              </p>
            </blockquote>
            <figcaption className="relative mt-3 flex items-center gap-2 text-[8px] uppercase tracking-[0.2em] text-gold">
              <span className="h-px w-4 bg-gold/60" aria-hidden />
              Philosophy
            </figcaption>
          </figure>
        </MobileReveal>
      )}
    </MobileSection>
  );
}
