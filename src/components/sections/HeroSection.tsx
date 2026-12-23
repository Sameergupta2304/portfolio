import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EASE_LUX } from '../../lib/ease';
import { useProfile, useSettings, useSocialLinks } from '../../lib/queries';
import { useIntroActive } from '../intro/IntroContext';
import { Container } from '../ui/Container';
import { Portrait } from '../ui/Portrait';
import { SocialIcon } from '../ui/SocialIcon';

const DEFAULT_ROLES = [
  'Full-Stack Developer',
  'AI/ML Enthusiast',
  'Creative Technologist',
  'Digital Product Builder',
];

export function HeroSection() {
  const reduced = useReducedMotion();
  const introActive = useIntroActive();
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const { data: socials } = useSocialLinks();

  const roles = profile?.roles?.length ? profile.roles : DEFAULT_ROLES;
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (reduced || introActive || roles.length < 2) return;
    const timer = window.setInterval(
      () => setRoleIndex((index) => (index + 1) % roles.length),
      3200,
    );
    return () => window.clearInterval(timer);
  }, [roles.length, reduced, introActive]);

  useEffect(() => {
    if (roleIndex >= roles.length) setRoleIndex(0);
  }, [roles.length, roleIndex]);

  const name = profile?.name || 'Sameer Gupta';
  const words = name.toUpperCase().split(' ');
  const availability = settings?.availability;
  const education = profile?.education;

  return (
    <section
      id="hero"
      className="relative overflow-hidden pb-16 pt-24 sm:pb-20 sm:pt-28 lg:pb-28 lg:pt-32"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-40 top-10 h-[32rem] w-[32rem] animate-drift-slow rounded-full bg-champagne/70 blur-3xl" />
        <div className="absolute -left-32 bottom-0 h-[26rem] w-[26rem] rounded-full bg-taupe/15 blur-3xl" />
        <div className="absolute right-[6%] top-[18%] hidden h-[30rem] w-[30rem] rounded-full border border-taupe/20 lg:block" />
        <div className="absolute right-[9%] top-[22%] hidden h-[23rem] w-[23rem] rounded-full border border-white/70 lg:block" />
      </div>

      <Container>
        <div className="grid items-center gap-10 sm:gap-14 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16 xl:gap-24">
          <div className="relative min-w-0">
            <Portrait profile={profile} />
          </div>

          <div className="relative min-w-0">
            <motion.div
              data-intro-target="eyebrow"
              initial={reduced || introActive ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: EASE_LUX }}
              className="flex items-center gap-4"
            >
              <span className="h-px w-10 bg-gold" aria-hidden />
              <p className="eyebrow min-w-0 text-[9px] tracking-[0.18em] sm:text-[11px] sm:tracking-label">
                {profile?.positioning || 'Developer. Builder. Creative Thinker.'}
              </p>
            </motion.div>

            <h1 data-intro-anchor="name" className="display mt-5 text-ink sm:mt-6">
              <span className="sr-only">{name}</span>
              {words.map((word, wordIndex) => (
                <span
                  key={`${word}-${wordIndex}`}
                  aria-hidden
                  className="block overflow-hidden pb-1 text-[clamp(44px,12vw,106px)] leading-[0.92]"
                >
                  {word.split('').map((character, charIndex) => (
                    <motion.span
                      key={`${character}-${charIndex}`}
                      data-intro-target="name-char"
                      className="inline-block"
                      initial={reduced || introActive ? false : { y: '110%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 1,
                        delay: 0.3 + wordIndex * 0.12 + charIndex * 0.035,
                        ease: EASE_LUX,
                      }}
                    >
                      {character}
                    </motion.span>
                  ))}
                </span>
              ))}
            </h1>

            <div data-intro-target="role" className="mt-4 flex min-h-8 items-center gap-3 sm:mt-6">
              <span className="h-px w-6 bg-taupe" aria-hidden />
              <div className="relative overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={roles[roleIndex]}
                    initial={reduced ? false : { y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduced ? undefined : { y: -14, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE_LUX }}
                    className="font-serif text-lg italic text-gold sm:text-xl"
                  >
                    {roles[roleIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <motion.p
              data-intro-target="intro"
              initial={reduced || introActive ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.75, ease: EASE_LUX }}
              className="mt-5 max-w-xl text-[15px] leading-[1.8] text-muted sm:mt-7 sm:text-base"
            >
              {profile?.intro ||
                'Building thoughtful digital experiences where engineering meets creativity.'}
            </motion.p>

            <motion.div
              data-intro-target="cta"
              initial={reduced || introActive ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.9, ease: EASE_LUX }}
              className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap"
            >
              <a href="#projects" className="btn-primary">
                Explore my work
                <ArrowDown size={14} strokeWidth={1.8} aria-hidden />
              </a>
              <a href="#contact" className="btn-ghost">
                Let&apos;s connect
                <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden />
              </a>
            </motion.div>

            <motion.div
              data-intro-target="socials"
              initial={reduced || introActive ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.1 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 sm:mt-10"
            >
              <span className="text-[9px] uppercase tracking-label text-muted">
                Elsewhere
              </span>
              {socials?.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/70 transition-colors hover:text-gold sm:min-h-8 sm:py-1"
                >
                  <SocialIcon platform={social.platform} size={13} />
                  {social.label || social.platform}
                </a>
              ))}
              {!socials?.length && (
                <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
                  Links coming soon
                </span>
              )}
            </motion.div>

            {(availability || education) && (
              <motion.div
                data-intro-target="meta"
                initial={reduced || introActive ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.2, ease: EASE_LUX }}
                className="glass mt-8 grid gap-5 rounded-2xl p-5 sm:mt-10 sm:grid-cols-2 sm:gap-0 sm:p-6"
              >
                {availability && (
                  <div className="min-w-0 sm:pr-5">
                    <p className="flex items-center gap-2 text-[9px] uppercase tracking-label text-gold">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                      Availability
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-ink/75">
                      {availability}
                    </p>
                  </div>
                )}
                {education && (
                  <div
                    className={`min-w-0 ${
                      availability ? 'sm:border-l sm:border-line sm:pl-5' : ''
                    }`}
                  >
                    <p className="text-[9px] uppercase tracking-label text-gold">
                      Currently
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-ink/75">
                      {education}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </Container>

      <div className="container-shell mt-16 hidden items-center justify-between text-[9px] uppercase tracking-label text-muted lg:flex">
        <span className="flex items-center gap-3">
          <span className="h-px w-10 bg-line" aria-hidden />
          Scroll to explore
        </span>
        <span className="font-serif text-sm italic normal-case tracking-normal text-taupe">
          Portfolio - {new Date().getFullYear()}
        </span>
      </div>
    </section>
  );
}
