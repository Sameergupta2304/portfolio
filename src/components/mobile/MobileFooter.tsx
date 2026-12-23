import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProfile, useSettings, useSocialLinks } from '../../lib/queries';
import { useSectionNavigation } from '../../lib/useSectionNavigation';
import { ReplayIntroButton } from '../intro/ReplayIntroButton';
import { SocialIcon } from '../ui/SocialIcon';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'contact', label: 'Contact' },
];

export function MobileFooter() {
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const { data: socials } = useSocialLinks();
  const goToSection = useSectionNavigation();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full max-w-[560px] px-5 py-10">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 font-serif text-[12px]">
              SG
            </span>
            <span className="font-serif text-lg leading-none text-ink">
              {profile?.name || 'Sameer Gupta'}
            </span>
          </Link>
          <div className="flex items-center gap-1.5">
            <ReplayIntroButton className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-white/40 px-3 text-[9px] uppercase tracking-[0.16em] text-muted" />
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-white/40 px-3 text-[9px] uppercase tracking-[0.16em] text-muted"
            >
              Top <ArrowUp size={11} aria-hidden />
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          {profile?.positioning || 'Developer. Builder. Creative Thinker.'}
        </p>

        <nav className="mt-6 grid grid-cols-2 gap-x-4" aria-label="Footer">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`/#${link.id}`}
              onClick={(event) => {
                event.preventDefault();
                goToSection(link.id);
              }}
              className="inline-flex min-h-10 items-center border-b border-line/70 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted transition hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          {socials?.map((social) => (
            <a
              key={social.id}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 border-b border-line/70 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted transition hover:text-ink"
            >
              <SocialIcon platform={social.platform} size={11} />
              {social.label || social.platform}
            </a>
          ))}
        </nav>

        {settings?.contact_email && (
          <a
            href={`mailto:${settings.contact_email}`}
            className="mt-6 inline-flex min-h-10 items-center font-serif text-base text-ink underline decoration-line underline-offset-4"
          >
            {settings.contact_email}
          </a>
        )}

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-4 text-[8px] uppercase tracking-[0.16em] text-muted">
          <span>
            &copy; {year} {profile?.name || 'Sameer Gupta'}
          </span>
          <span>{settings?.footer_note || 'Designed with care.'}</span>
        </div>
      </div>
    </footer>
  );
}
