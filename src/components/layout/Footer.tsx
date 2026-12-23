import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProfile, useSettings, useSocialLinks } from '../../lib/queries';
import { useIsMobile } from '../../lib/useMediaQuery';
import { useSectionNavigation } from '../../lib/useSectionNavigation';
import { ReplayIntroButton } from '../intro/ReplayIntroButton';
import { MobileFooter } from '../mobile/MobileFooter';
import { Container } from '../ui/Container';
import { SocialIcon } from '../ui/SocialIcon';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'contact', label: 'Contact' },
];

export function Footer() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileFooter /> : <DesktopFooter />;
}

function DesktopFooter() {
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const { data: socials } = useSocialLinks();
  const goToSection = useSectionNavigation();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line/80">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/50 font-serif text-sm">
                SG
              </span>
              <span className="font-serif text-2xl tracking-tight text-ink">
                {profile?.name || 'Sameer Gupta'}
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {profile?.positioning || 'Developer. Builder. Creative Thinker.'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Building thoughtful digital experiences where engineering meets creativity.
            </p>
          </div>

          <div>
            <p className="eyebrow">Navigate</p>
            <ul className="mt-5 space-y-2.5">
              {LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      goToSection(link.id);
                    }}
                    className="link-underline inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ink sm:min-h-0"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">Elsewhere</p>
            <ul className="mt-5 space-y-2.5">
              {socials?.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-ink sm:min-h-0"
                  >
                    <SocialIcon platform={social.platform} size={14} />
                    {social.label || social.platform}
                  </a>
                </li>
              ))}
              {settings?.contact_email && (
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="link-underline inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ink sm:min-h-0"
                  >
                    Email
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-[10px] uppercase tracking-[0.18em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {profile?.name || 'Sameer Gupta'}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <span>{settings?.footer_note || 'Designed and built with care.'}</span>
            <ReplayIntroButton className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-white/40 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-muted transition hover:border-taupe hover:text-ink" />
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'auto'
                    : 'smooth',
                })
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/40 px-3 py-2 transition hover:border-taupe hover:text-ink"
            >
              Top <ArrowUp size={12} aria-hidden />
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
