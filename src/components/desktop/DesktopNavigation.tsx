import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useActiveSection } from '../../lib/useActiveSection';
import { useHeaderOffset } from '../../lib/useHeaderOffset';
import { useSectionNavigation } from '../../lib/useSectionNavigation';
import { useProfile, useSections } from '../../lib/queries';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'contact', label: 'Contact' },
];

export function DesktopNavigation() {
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const { data: profile } = useProfile();
  const { data: sections } = useSections();
  const goToSection = useSectionNavigation();

  const navItems = NAV_ITEMS.filter(
    (item) =>
      !sections || sections.find((section) => section.key === item.id)?.visible !== false,
  );
  const active = useActiveSection(navItems.map((item) => item.id));
  useHeaderOffset(barRef, scrolled);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container-shell">
        <div
          ref={barRef}
          data-site-header
          data-intro-target="nav"
          className={`mt-3 flex items-center justify-between rounded-full px-3 transition-all duration-500 sm:px-5 ${
            scrolled ? 'glass h-14 sm:h-16' : 'h-16 bg-transparent sm:h-20'
          }`}
        >
          <Link
            to="/"
            data-intro-target="nav-brand"
            className="group flex items-center gap-3 rounded-full px-2"
            aria-label="Sameer Gupta - home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 font-serif text-[13px] tracking-wide text-ink transition-colors group-hover:border-taupe">
              SG
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-label text-ink/80 sm:block">
              {profile?.name || 'Sameer Gupta'}
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Primary">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  data-intro-target="nav-item"
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    goToSection(item.id);
                  }}
                  className={`relative rounded-full px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                    isActive
                      ? 'bg-white/70 text-ink'
                      : 'text-muted hover:bg-white/60 hover:text-ink'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="/#contact"
              data-intro-target="nav-cta"
              onClick={(event) => {
                event.preventDefault();
                goToSection('contact');
              }}
              className="btn-primary inline-flex !min-h-10 !px-5 !text-[10px]"
            >
              Let&apos;s talk
              <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
