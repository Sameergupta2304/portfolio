import { ArrowUpRight } from 'lucide-react';
import { stripIndex } from '../../lib/format';
import { useSection, useSettings, useSocialLinks } from '../../lib/queries';
import { ContactForm } from '../shared/ContactForm';
import { Container } from '../ui/Container';
import { BreakableEmail } from '../ui/Primitives';
import { SocialIcon } from '../ui/SocialIcon';

export function ContactSection() {
  const { data: settings } = useSettings();
  const { data: socials } = useSocialLinks();
  const section = useSection('contact');

  return (
    <section id="contact" className="section-shell pb-16 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white/45 p-6 sm:rounded-[2.5rem] sm:p-10 lg:p-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_100%_0%,#F0EDE5_0%,transparent_60%),radial-gradient(60%_50%_at_0%_100%,#E9E4D9_0%,transparent_65%)]"
          />
          <div className="relative grid gap-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <span className="font-serif text-sm italic text-taupe">08</span>
                <p className="eyebrow">{stripIndex(section?.eyebrow) || 'Contact'}</p>
                <span className="h-px w-12 bg-line" aria-hidden />
              </div>
              <h2 className="display mt-6 text-[clamp(2.3rem,5.5vw,4.2rem)] leading-[1.02] text-ink">
                {section?.title || "Let's make something considered."}
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
                {section?.description ||
                  'Open to frontend and full-stack opportunities, collaborations and good conversations.'}
              </p>

              {settings?.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="group mt-9 flex max-w-full items-baseline gap-3 border-b border-line pb-2 font-serif text-xl text-ink transition-colors hover:border-taupe sm:text-2xl lg:text-3xl"
                >
                  <span className="min-w-0">
                    <BreakableEmail email={settings.contact_email} />
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="shrink-0 translate-y-0.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-1"
                    aria-hidden
                  />
                </a>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {socials?.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/60 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted transition hover:border-taupe hover:text-ink"
                  >
                    <SocialIcon platform={social.platform} size={13} />
                    {social.label || social.platform}
                  </a>
                ))}
              </div>

              {settings?.availability && (
                <p className="mt-8 flex items-start gap-2 text-[9px] uppercase tracking-label text-gold">
                  <span
                    className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                    aria-hidden
                  />
                  {settings.availability}
                </p>
              )}
              {settings?.location && (
                <p className="mt-3 text-[9px] uppercase tracking-label text-muted">
                  {settings.location}
                </p>
              )}
            </div>

            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
