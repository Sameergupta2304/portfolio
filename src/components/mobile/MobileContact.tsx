import { ArrowUpRight } from 'lucide-react';
import { stripIndex } from '../../lib/format';
import { useSection, useSettings, useSocialLinks } from '../../lib/queries';
import { ContactForm } from '../shared/ContactForm';
import { BreakableEmail } from '../ui/Primitives';
import { SocialIcon } from '../ui/SocialIcon';
import {
  MobileReveal,
  MobileSection,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileContact() {
  const { data: settings } = useSettings();
  const { data: socials } = useSocialLinks();
  const section = useSection('contact');

  return (
    <MobileSection id="contact" className="bg-sand/40">
      <MobileReveal>
        <MobileSectionLabel index="08">
          {stripIndex(section?.eyebrow) || 'Contact'}
        </MobileSectionLabel>
      </MobileReveal>

      <MobileReveal delay={0.05}>
        <h2 className="mt-4 font-serif text-[clamp(2rem,9vw,2.8rem)] leading-[1.03] tracking-[-0.02em] text-ink">
          {section?.title || "Let's make something considered."}
        </h2>
      </MobileReveal>

      <MobileReveal delay={0.08}>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          {section?.description ||
            'Open to frontend and full-stack opportunities, collaborations and good conversations.'}
        </p>
      </MobileReveal>

      {settings?.contact_email && (
        <MobileReveal delay={0.1}>
          <a
            href={`mailto:${settings.contact_email}`}
            className="mt-6 flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-line bg-white/75 px-4 py-3"
          >
            <span className="min-w-0">
              <span className="block text-[8px] uppercase tracking-[0.2em] text-gold">
                Email
              </span>
              <span className="mt-1 block font-serif text-lg leading-tight text-ink">
                <BreakableEmail email={settings.contact_email} />
              </span>
            </span>
            <ArrowUpRight size={16} className="shrink-0 text-taupe" aria-hidden />
          </a>
        </MobileReveal>
      )}

      {socials?.length ? (
        <MobileReveal delay={0.12}>
          <div className="mt-3 flex flex-wrap gap-2">
            {socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white/60 px-3.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted"
              >
                <SocialIcon platform={social.platform} size={12} />
                {social.label || social.platform}
              </a>
            ))}
          </div>
        </MobileReveal>
      ) : null}

      {settings?.availability && (
        <MobileReveal delay={0.14}>
          <p className="mt-5 flex items-start gap-2 text-[8px] uppercase leading-relaxed tracking-[0.18em] text-gold">
            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
            {settings.availability}
          </p>
        </MobileReveal>
      )}

      <MobileReveal delay={0.16}>
        <div className="mt-7">
          <ContactForm compact />
        </div>
      </MobileReveal>
    </MobileSection>
  );
}
