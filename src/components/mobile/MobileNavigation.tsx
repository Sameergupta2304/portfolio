import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { EASE_LUX } from '../../lib/ease';
import { useProfile, useSections, useSettings, useSocialLinks } from '../../lib/queries';
import { getLenis, scrollToSection } from '../../lib/scroll';
import { useActiveSection } from '../../lib/useActiveSection';
import { useHeaderOffset } from '../../lib/useHeaderOffset';
import { BreakableEmail } from '../ui/Primitives';
import { SocialIcon } from '../ui/SocialIcon';

const NAV_ITEMS = [
  { id: 'about', label: 'About', index: '01' },
  { id: 'projects', label: 'Work', index: '02' },
  { id: 'skills', label: 'Toolkit', index: '03' },
  { id: 'contact', label: 'Contact', index: '04' },
];

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const barRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const { data: socials } = useSocialLinks();
  const { data: sections } = useSections();

  const navItems = NAV_ITEMS.filter(
    (item) =>
      !sections || sections.find((section) => section.key === item.id)?.visible !== false,
  );
  const active = useActiveSection(navItems.map((item) => item.id));

  useHeaderOffset(barRef, `${scrolled}-${open}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      getLenis()?.stop();
      window.setTimeout(() => closeRef.current?.focus(), 120);
    } else {
      document.body.style.overflow = '';
      getLenis()?.start();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const goToSection = (id: string) => {
    setOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: id } });
      return;
    }
    window.setTimeout(() => scrollToSection(id), 90);
  };

  const closeMenu = () => {
    setOpen(false);
    window.setTimeout(() => menuRef.current?.focus(), 80);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          ref={barRef}
          data-site-header
          data-intro-target="nav"
          className={`mx-auto flex h-16 w-full max-w-[560px] items-center justify-between px-5 transition-colors duration-500 ${
            scrolled || open ? 'glass border-b border-white/60' : 'bg-transparent'
          }`}
        >
          <Link
            to="/"
            data-intro-target="nav-brand"
            className="flex items-center gap-2.5"
            aria-label="Sameer Gupta - home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 font-serif text-[12px] tracking-wide text-ink">
              SG
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/80">
              {profile?.name || 'Sameer Gupta'}
            </span>
          </Link>

          <button
            ref={menuRef}
            type="button"
            data-intro-target="nav-menu"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white/50 px-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-taupe"
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
          >
             <Menu size={15} aria-hidden />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[60] cursor-default bg-ink/25 backdrop-blur-sm"
              tabIndex={-1}
            />
            <motion.aside
              id="mobile-nav-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={reduced ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reduced ? undefined : { x: '100%' }}
              transition={{ duration: 0.55, ease: EASE_LUX }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[88%] max-w-[360px] flex-col border-l border-line bg-ivory shadow-[-30px_0_80px_-40px_rgba(41,40,32,0.4)]"
            >
              <div className="flex items-center justify-between border-b border-line px-6 py-4">
                <span className="text-[9px] font-semibold uppercase tracking-label text-muted">
                  Navigation
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={closeMenu}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white/60 text-ink transition hover:border-taupe"
                  aria-label="Close menu"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 pb-8">
                <nav className="mt-4" aria-label="Mobile">
                  {navItems.map((item, index) => {
                    const isActive = active === item.id;
                    return (
                      <motion.a
                        key={item.id}
                        href={`/#${item.id}`}
                        aria-current={isActive ? 'location' : undefined}
                        initial={reduced ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.5,
                          delay: 0.12 + index * 0.06,
                          ease: EASE_LUX,
                        }}
                        onClick={(event) => {
                          event.preventDefault();
                          goToSection(item.id);
                        }}
                        className="group flex items-baseline gap-3 border-b border-line py-4"
                      >
                        <span
                          className={`font-serif text-[11px] italic ${
                            isActive ? 'text-gold' : 'text-taupe'
                          }`}
                        >
                          {item.index}
                        </span>
                        <span
                          className={`font-serif text-[2rem] leading-none tracking-tight transition-colors group-hover:text-gold ${
                            isActive ? 'text-gold' : 'text-ink'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`ml-auto h-1.5 w-1.5 rounded-full transition-colors ${
                            isActive ? 'bg-gold' : 'bg-line group-hover:bg-taupe'
                          }`}
                          aria-hidden
                        />
                      </motion.a>
                    );
                  })}
                </nav>

                <div className="mt-8 space-y-5">
                  {settings?.contact_email && (
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="font-serif text-lg text-ink underline decoration-line underline-offset-4"
                    >
                      <BreakableEmail email={settings.contact_email} />
                    </a>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {socials?.map((social) => (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white/60 px-3.5 text-[9px] uppercase tracking-[0.16em] text-muted"
                      >
                        <SocialIcon platform={social.platform} size={12} />
                        {social.label || social.platform}
                      </a>
                    ))}
                  </div>
                  {settings?.availability && (
                    <p className="flex items-start gap-2 text-[9px] uppercase leading-relaxed tracking-[0.16em] text-gold">
                      <span
                        className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold"
                        aria-hidden
                      />
                      {settings.availability}
                    </p>
                  )}
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                    {profile?.positioning || 'Developer. Builder. Creative Thinker.'}
                  </p>
                </div>
              </div>

              <div className="border-t border-line px-6 py-4">
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                  Portfolio - {new Date().getFullYear()}
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
