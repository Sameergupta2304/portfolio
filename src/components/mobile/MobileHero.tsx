import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EASE_LUX } from '../../lib/ease';
import { useProfile, useSocialLinks } from '../../lib/queries';
import { useIntroActive } from '../intro/IntroContext';
import { SocialIcon } from '../ui/SocialIcon';
import { MobileContainer } from './MobilePrimitives';

const DEFAULT_ROLES = [
  'Full-Stack Developer',
  'AI/ML Enthusiast',
  'Creative Technologist',
  'Digital Product Builder',
];

export function MobileHero() {
  const reduced = useReducedMotion();
  const introActive = useIntroActive();
  const { data: profile } = useProfile();
  const { data: socials } = useSocialLinks();

  const roles = profile?.roles?.length ? profile.roles : DEFAULT_ROLES;
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (reduced || introActive || roles.length < 2) return;
    const timer = window.setInterval(
      () => setRoleIndex((index) => (index + 1) % roles.length),
      3400,
    );
    return () => window.clearInterval(timer);
  }, [roles.length, reduced, introActive]);

  useEffect(() => {
    if (roleIndex >= roles.length) setRoleIndex(0);
  }, [roles.length, roleIndex]);

  const name = profile?.name || 'Sameer Gupta';
  const words = name.toUpperCase().split(' ');

  return (
    <section id="hero" className="relative overflow-hidden pb-12 pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 top-16 h-72 w-72 rounded-full bg-champagne/70 blur-3xl" />
        <div className="absolute -left-24 top-[38rem] h-64 w-64 rounded-full bg-taupe/15 blur-3xl" />
      </div>

      <MobileContainer>
        <motion.figure
          data-intro-target="portrait"
          initial={reduced || introActive ? false : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: EASE_LUX }}
          className="relative mx-auto m-0 w-full max-w-[430px]"
        >
          <div
            aria-hidden
            className="absolute -inset-2 rounded-[2.3rem] border border-champagne"
          />
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-white/80 bg-sand shadow-lux">
            {profile?.photo ? (
              <img
                src={profile.photo}
                alt={profile.photo_alt || `Portrait of ${name}`}
                className="h-full w-full object-cover object-[center_18%]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(120%_100%_at_20%_0%,#FFFFFF,#F0EDE5_55%,#E3DCCD)]">
                <span className="font-serif text-6xl text-ink/80">SG</span>
                <span className="mt-4 text-[9px] uppercase tracking-[0.24em] text-muted">
                  {name}
                </span>
              </div>
            )}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-white/40"
            />
          </div>
        </motion.figure>

        <div
          data-intro-target="portrait-meta"
          className="mx-auto mt-4 flex w-full max-w-[430px] items-center gap-3"
        >
          <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
          <span className="text-[8px] uppercase tracking-[0.2em] text-muted">{name}</span>
          <span className="h-px flex-1 bg-line" aria-hidden />
          <span className="text-[8px] uppercase tracking-[0.2em] text-muted">
            Portfolio - {new Date().getFullYear()}
          </span>
        </div>

        <div className="mt-10">
          <motion.p
            data-intro-target="eyebrow"
            initial={reduced || introActive ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE_LUX }}
            className="text-[9px] font-semibold uppercase leading-relaxed tracking-[0.24em] text-gold"
          >
            {profile?.positioning || 'Developer. Builder. Creative Thinker.'}
          </motion.p>

          <h1
            data-intro-anchor="name"
            className="mt-4 font-serif text-[clamp(46px,13vw,64px)] leading-[0.95] tracking-[-0.03em] text-ink"
          >
            <span className="sr-only">{name}</span>
            {words.map((word, index) => (
              <span key={`${word}-${index}`} aria-hidden className="block">
                <motion.span
                  data-intro-target="name-word"
                  className="inline-block"
                  initial={reduced || introActive ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.28 + index * 0.1,
                    ease: EASE_LUX,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <div data-intro-target="role" className="mt-4 flex min-h-7 items-center gap-3">
            <span className="h-px w-5 bg-taupe" aria-hidden />
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={roles[roleIndex]}
                  initial={reduced ? false : { y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduced ? undefined : { y: -12, opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE_LUX }}
                  className="font-serif text-base italic text-gold"
                >
                  {roles[roleIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <motion.p
            data-intro-target="intro"
            initial={reduced || introActive ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE_LUX }}
            className="mt-5 text-[14px] leading-[1.8] text-muted"
          >
            {profile?.intro ||
              'Building thoughtful digital experiences where engineering meets creativity.'}
          </motion.p>

          <motion.div
            data-intro-target="cta"
            initial={reduced || introActive ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.62, ease: EASE_LUX }}
            className="mt-7 grid gap-2.5"
          >
            <a href="#projects" className="btn-primary w-full">
              Explore my work
              <ArrowDown size={14} strokeWidth={1.8} aria-hidden />
            </a>
            <a href="#contact" className="btn-ghost w-full">
              Let&apos;s connect
              <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden />
            </a>
          </motion.div>

          {socials?.length ? (
            <motion.div
              data-intro-target="socials"
              initial={reduced || introActive ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.75 }}
              className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-5"
            >
              <span className="text-[8px] uppercase tracking-[0.2em] text-muted">
                Elsewhere
              </span>
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/70"
                >
                  <SocialIcon platform={social.platform} size={12} />
                  {social.label || social.platform}
                </a>
              ))}
            </motion.div>
          ) : null}
        </div>
      </MobileContainer>
    </section>
  );
}
