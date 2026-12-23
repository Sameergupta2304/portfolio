import { motion, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { EASE_LUX } from '../../lib/ease';
import { useParallax } from '../../lib/motion';
import type { Profile } from '../../lib/types';
import { initials } from '../../lib/format';
import { useIntroActive } from '../intro/IntroContext';

interface PortraitProps {
  profile?: Profile;
}

export function Portrait({ profile }: PortraitProps) {
  const reduced = useReducedMotion();
  const introActive = useIntroActive();
  const imageRef = useRef<HTMLDivElement>(null);
  useParallax(imageRef, 5);

  const name = profile?.name || 'Sameer Gupta';
  const monogram = initials(name) || 'SG';

  return (
    <figure
      data-intro-target="portrait"
      className="relative mx-auto m-0 w-full max-w-[320px] sm:max-w-[400px] lg:max-w-[510px]"
    >
      <div className="relative">
        <div
          aria-hidden
          className="absolute -inset-2 rounded-[2.8rem] border border-champagne sm:-inset-4"
        />
        <motion.div
          initial={reduced || introActive ? false : { clipPath: 'inset(100% 0 0 0)' }}
          animate={{ clipPath: 'inset(0% 0 0 0)' }}
          transition={{ duration: 1.3, ease: EASE_LUX, delay: 0.2 }}
          className="group relative overflow-hidden rounded-[2.2rem] border border-white/80 bg-sand shadow-lux sm:rounded-[2.4rem]"
        >
          <div
            ref={imageRef}
            className="aspect-[4/5] w-full overflow-hidden bg-[#fdfcf9]"
          >
            {profile?.photo ? (
              <img
                src={profile.photo}
                alt={profile.photo_alt || `Portrait of ${name}`}
                className="h-full w-full scale-[1.02] object-cover object-[center_18%] transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.045]"
              />
            ) : (
              <PortraitPlaceholder name={name} monogram={monogram} />
            )}
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-4 rounded-[1.6rem] border border-white/40"
          />
        </motion.div>
      </div>

      <figcaption className="mt-4 flex items-center gap-3 px-1">
        <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
        <span className="text-[9px] uppercase tracking-label text-muted">{name}</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-[9px] uppercase tracking-label text-muted">Portfolio</span>
      </figcaption>
    </figure>
  );
}

function PortraitPlaceholder({ name, monogram }: { name: string; monogram: string }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(120%_100%_at_20%_0%,#FFFFFF_0%,#F0EDE5_45%,#E3DCCD_100%)]">
      <div aria-hidden className="absolute inset-0">
        <span className="absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60" />
        <span className="absolute left-1/2 top-1/2 h-[95%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-taupe/30" />
        <span className="absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80" />
        <span className="absolute -left-10 bottom-16 h-40 w-40 rounded-full bg-champagne/60 blur-2xl" />
      </div>
      <div className="relative flex flex-col items-center">
        <span className="font-serif text-[clamp(4.5rem,14vw,7.5rem)] leading-none tracking-tight text-ink/85">
          {monogram}
        </span>
        <span className="mt-6 h-px w-10 bg-gold/60" aria-hidden />
        <p className="mt-5 max-w-[220px] text-center text-[9px] uppercase tracking-label text-muted">
          {name}
        </p>
      </div>
    </div>
  );
}
