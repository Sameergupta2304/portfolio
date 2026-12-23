import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { initials } from '../../lib/format';
import { useProfile } from '../../lib/queries';
import { getLenis } from '../../lib/scroll';
import { useIsMobile } from '../../lib/useMediaQuery';
import { Cursor } from './Cursor';

const TARGET = '[data-intro-target]';
const CLEAR = 'opacity,visibility,transform,clipPath,filter';

type Point = { x: number; y: number };

/**
 * Assembly intro.
 *
 * This is NOT a miniature copy of the site and NOT a video. It drives the real
 * header and hero DOM (tagged with data-intro-target) with GSAP while cursors
 * move over their actual bounding boxes. When the timeline ends, every inline
 * style is cleared and the visitor is left on the untouched homepage - the
 * portrait, navbar and typography never move or re-mount.
 */
export function AssemblyIntro({ onFinish }: { onFinish: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const doneRef = useRef(false);
  const [ready, setReady] = useState(false);

  const compact = useIsMobile();
  const { data: profile } = useProfile();
  const photo = profile?.photo;
  const monogram = initials(profile?.name || 'Sameer Gupta');

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onFinish();
  }, [onFinish]);

  /** Put the real page back exactly as React rendered it. */
  const restore = useCallback(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.remove('intro-active');
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(TARGET));
    if (nodes.length) gsap.set(nodes, { clearProps: CLEAR });
    document.querySelectorAll<HTMLElement>('[data-intro-inert]').forEach((node) => {
      node.removeAttribute('inert');
      node.removeAttribute('data-intro-inert');
    });
  }, []);

  const skip = useCallback(() => {
    tlRef.current?.kill();
    tlRef.current = null;
    restore();
    finish();
  }, [restore, finish]);

  // Hide the real targets before the first paint of this commit.
  useLayoutEffect(() => {
    document.documentElement.classList.add('intro-active');
    return () => document.documentElement.classList.remove('intro-active');
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    getLenis()?.stop();
    ['[data-site-header]', '#main-content', 'footer'].forEach((selector) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((node) => {
        if (!node.hasAttribute('inert')) {
          node.setAttribute('inert', '');
          node.setAttribute('data-intro-inert', '');
        }
      });
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') skip();
    };
    window.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => skipRef.current?.focus(), 250);
    return () => {
      document.body.style.overflow = '';
      getLenis()?.start();
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
    };
  }, [skip]);

  // Defensive: reduced motion never gets an intro, but never trap the page.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  }, [finish]);

  useEffect(() => () => {
    tlRef.current?.kill();
    tlRef.current = null;
    restore();
  }, [restore]);

  // Start as soon as the lazy homepage hero is in the DOM. No waiting on
  // network data: the intro builds whatever the real page is already showing.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      const heroReady =
        Boolean(document.querySelector('[data-intro-anchor="name"]')) &&
        Boolean(document.querySelector('[data-intro-target="portrait"]'));
      if (heroReady) {
        setReady(true);
        return;
      }
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const overlay = overlayRef.current;
    if (!overlay) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }

    const targets = Array.from(document.querySelectorAll<HTMLElement>(TARGET));
    if (!targets.length) return;

    gsap.set(targets, { clearProps: CLEAR });
    gsap.set(targets, { autoAlpha: 0 });
    gsap.set(overlay.querySelectorAll('[data-cursor]'), { autoAlpha: 0, x: 0, y: 0, scale: 1 });
    gsap.set(overlay.querySelectorAll('[data-chip]'), { autoAlpha: 0, x: 0, y: 0, scale: 1 });
    gsap.set(skipRef.current, { autoAlpha: 1 });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onUpdate: () => {
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${tl.progress()})`;
        }
      },
      onComplete: () => {
        tlRef.current = null;
        restore();
        finish();
      },
    });
    tlRef.current = tl;

    const w = window.innerWidth;
    const h = window.innerHeight;

    const q = (selector: string) => document.querySelector<HTMLElement>(selector);
    const target = (name: string) => q(`[data-intro-target="${name}"]`);
    const named = (name: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(`[data-intro-target="${name}"]`));
    const anchor = (name: string) => q(`[data-intro-anchor="${name}"]`) ?? target(name);
    const cursor = (name: string) =>
      overlay.querySelector<HTMLElement>(`[data-cursor="${name}"]`);

    const point = (node: Element | null): Point => {
      if (!node) return { x: w / 2, y: h * 0.45 };
      const rect = node.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };
    const clamp = (p: Point): Point => ({
      x: Math.max(18, Math.min(p.x, w - 18)),
      y: Math.max(18, Math.min(p.y, h - 18)),
    });

    const enter = (node: HTMLElement | null, from: Point, at: number) => {
      if (!node) return;
      tl.set(node, { x: from.x, y: from.y, autoAlpha: 0, scale: 1 }, at);
      tl.to(node, { autoAlpha: 1, duration: 0.22, ease: 'power1.out' }, at);
    };

    const move = (
      node: HTMLElement | null,
      to: () => Element | null,
      at: number,
      duration = 0.4,
    ) => {
      if (!node) return;
      tl.to(
        node,
        {
          x: () => clamp(point(to())).x - 3,
          y: () => clamp(point(to())).y - 2,
          duration,
          ease: 'power3.inOut',
        },
        at,
      );
    };

    const click = (node: HTMLElement | null, at: number) => {
      if (!node) return;
      tl.to(node, { scale: 0.82, duration: 0.07, ease: 'power1.in' }, at);
      tl.to(node, { scale: 1, duration: 0.2, ease: 'power2.out' }, at + 0.07);
      const pulse = node.querySelector<HTMLElement>('[data-pulse]');
      if (pulse) {
        tl.fromTo(
          pulse,
          { autoAlpha: 0.85, scale: 0.3 },
          { autoAlpha: 0, scale: 1.7, duration: 0.5, ease: 'power2.out' },
          at,
        );
      }
    };

    const reveal = (
      node: HTMLElement | null,
      at: number,
      vars: gsap.TweenVars = {},
    ) => {
      if (!node) return;
      tl.to(node, { autoAlpha: 1, duration: 0.4, ease: 'power2.out', ...vars }, at);
    };

    const revealMany = (
      nodes: HTMLElement[],
      at: number,
      stagger = 0.04,
      vars: gsap.TweenVars = {},
    ) => {
      if (!nodes.length) return;
      tl.to(
        nodes,
        { autoAlpha: 1, duration: 0.34, stagger, ease: 'power2.out', ...vars },
        at,
      );
    };

    const nameAnchor = anchor('name');
    const nav = target('nav');
    const navBrand = target('nav-brand');
    const navItems = named('nav-item');
    const navCta = target('nav-cta');
    const navMenu = target('nav-menu');
    const nameChars = named('name-char');
    const nameWords = named('name-word');
    if (nameChars.length) gsap.set(nameChars, { y: 8 });
    if (nameWords.length) gsap.set(nameWords, { y: 8 });
    const eyebrow = target('eyebrow');
    const role = target('role');
    const intro = target('intro');
    const cta = target('cta');
    const socials = target('socials');
    const meta = target('meta');
    const portrait = target('portrait');

    const designer = cursor('designer');
    const developer = cursor('developer');
    const photographer = cursor('photographer');
    const finisher = cursor('finisher');

    const chip = overlay.querySelector<HTMLElement>('[data-chip]');
    const chipStart: Point = { x: w * 0.82, y: h * 0.16 };

    if (compact) {
      // ---- Mobile: two active cursors, short and calm -------------------
      enter(designer, { x: -24, y: h * 0.2 }, 0.02);
      move(designer, () => nav ?? navBrand, 0.08, 0.34);
      click(designer, 0.42);
      reveal(nav, 0.44, { y: 4 });
      reveal(navBrand, 0.5);
      reveal(navMenu, 0.56);

      if (chip) {
        tl.set(chip, { ...chipStart, autoAlpha: 0, scale: 0.85 }, 0.5);
        tl.to(chip, { autoAlpha: 1, scale: 1, duration: 0.2 }, 0.55);
        tl.to(
          chip,
          {
            x: () => clamp(point(portrait)).x - 18,
            y: () => clamp(point(portrait)).y - 22,
            duration: 0.55,
            ease: 'power2.inOut',
          },
          0.6,
        );
        tl.to(chip, { autoAlpha: 0, scale: 0.55, duration: 0.2 }, 1.17);
      }
      enter(photographer, chipStart, 0.5);
      move(photographer, () => portrait, 0.58, 0.55);
      click(photographer, 1.15);
      if (portrait) {
        tl.fromTo(
          portrait,
          { autoAlpha: 0, clipPath: 'inset(100% 0% 0% 0%)' },
          {
            autoAlpha: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.48,
            ease: 'power3.out',
          },
          1.19,
        );
      }
      reveal(target('portrait-meta'), 1.42);

      enter(developer, { x: w + 24, y: h * 0.62 }, 1.0);
      move(developer, () => nameAnchor, 1.08, 0.4);
      click(developer, 1.5);
      reveal(eyebrow, 1.52);
      revealMany(nameWords, 1.56, 0.07, { y: 0 });

      move(developer, () => intro ?? role, 1.74, 0.3);
      click(developer, 2.05);
      reveal(intro, 2.07, { y: 6 });
      reveal(role, 2.16);
      reveal(cta, 2.2);
      reveal(socials, 2.28);

      tl.to(targets, { autoAlpha: 1, duration: 0.28, stagger: 0.01 }, 2.32);
      tl.to([designer, developer, photographer].filter(Boolean), {
        autoAlpha: 0,
        duration: 0.28,
      }, 2.44);
      tl.to(skipRef.current, { autoAlpha: 0, duration: 0.2 }, 2.48);
      tl.to({}, { duration: 0.16 }, 2.62);
    } else {
      // ---- Desktop: four purposeful hands, ~3.8s ------------------------
      enter(designer, { x: -30, y: h * 0.78 }, 0.02);
      move(designer, () => nav ?? navBrand, 0.08, 0.4);
      click(designer, 0.46);
      reveal(nav, 0.5, { y: 6 });
      reveal(navBrand, 0.56);
      revealMany(navItems, 0.62, 0.05);
      reveal(navCta, 0.76);

      enter(developer, { x: w + 30, y: h * 0.58 }, 0.6);
      move(developer, () => nameAnchor, 0.68, 0.4);
      click(developer, 1.1);
      reveal(eyebrow, 1.12);
      revealMany(nameChars, 1.16, 0.022, { y: 0 });

      move(developer, () => intro ?? role, 1.55, 0.35);
      click(developer, 1.92);
      reveal(intro, 1.94, { y: 8 });
      reveal(role, 2.05);

      enter(photographer, chipStart, 1.75);
      if (chip) {
        tl.set(chip, { ...chipStart, autoAlpha: 0, scale: 0.85 }, 1.75);
        tl.to(chip, { autoAlpha: 1, scale: 1, duration: 0.2 }, 1.8);
        tl.to(
          chip,
          {
            x: () => clamp(point(portrait)).x - 20,
            y: () => clamp(point(portrait)).y - 24,
            duration: 0.6,
            ease: 'power2.inOut',
          },
          1.85,
        );
        tl.to(chip, { autoAlpha: 0, scale: 0.55, duration: 0.22 }, 2.47);
      }
      move(photographer, () => portrait, 1.82, 0.6);
      click(photographer, 2.45);
      if (portrait) {
        tl.fromTo(
          portrait,
          { autoAlpha: 0, clipPath: 'inset(100% 0% 0% 0%)' },
          {
            autoAlpha: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.52,
            ease: 'power3.out',
          },
          2.49,
        );
      }

      enter(finisher, { x: w * 0.42, y: h + 24 }, 2.7);
      move(finisher, () => cta, 2.75, 0.4);
      click(finisher, 3.17);
      reveal(cta, 3.19);
      reveal(socials, 3.3);
      reveal(meta, 3.35);

      tl.to(targets, { autoAlpha: 1, duration: 0.28, stagger: 0.01 }, 3.35);
      tl.to([designer, developer, photographer, finisher].filter(Boolean), {
        autoAlpha: 0,
        duration: 0.3,
      }, 3.5);
      tl.to(skipRef.current, { autoAlpha: 0, duration: 0.2 }, 3.55);
      tl.to({}, { duration: 0.18 }, 3.72);
    }

    return () => {
      tl.kill();
      if (tlRef.current === tl) tlRef.current = null;
    };
  }, [ready, compact, restore, finish]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <Cursor name="designer" label="Designer" tone="ivory" />
      <Cursor name="developer" label="Developer" tone="champagne" />
      <Cursor name="photographer" label="Photographer" tone="sand" />
      {!compact && <Cursor name="finisher" label="Finisher" tone="gold" />}

      <div
        data-chip
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-20 h-11 w-9 overflow-hidden rounded-md border border-white bg-white p-0.5 opacity-0 shadow-[0_10px_24px_-10px_rgba(41,40,32,0.45)] sm:h-12 sm:w-10"
      >
        {photo ? (
          <img
            src={photo}
            alt=""
            className="h-full w-full rounded-[3px] object-cover object-[center_18%]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-[3px] bg-champagne font-serif text-[9px] text-ink">
            {monogram}
          </span>
        )}
      </div>

      <button
        ref={skipRef}
        type="button"
        data-intro-skip
        onClick={skip}
        className="pointer-events-auto fixed bottom-5 right-5 z-30 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/70 px-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink shadow-sm backdrop-blur transition hover:border-taupe hover:bg-white sm:bottom-6 sm:right-8"
      >
        Skip intro <ArrowRight size={12} aria-hidden />
      </button>

      <div aria-hidden className="fixed inset-x-0 bottom-0 h-px bg-line/60">
        <div
          ref={progressRef}
          className="h-px origin-left bg-gold/70"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  );
}
