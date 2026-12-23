import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { registerLenis } from './scroll';

gsap.registerPlugin(ScrollTrigger);

export const EASE_LUX = [0.22, 1, 0.36, 1] as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isSmallScreen(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
}

/** Lenis smooth scrolling, wired into GSAP's ticker and ScrollTrigger. */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    registerLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener('load', refresh, { once: true });
    return () => {
      window.removeEventListener('load', refresh);
      registerLenis(null);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [enabled]);
}

/** Subtle scroll parallax driven by ScrollTrigger (desktop only). */
export function useParallax<T extends HTMLElement>(
  ref: RefObject<T | null>,
  amount = 6,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion() || isSmallScreen()) return;
    const tween = gsap.fromTo(
      element,
      { yPercent: -amount / 2 },
      {
        yPercent: amount / 2,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [ref, amount]);
}

/** Draw-in animation for hairline rules and editorial details. */
export function useLineReveal<T extends HTMLElement>(ref: RefObject<T | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (prefersReducedMotion()) {
      element.style.transform = 'scaleX(1)';
      return;
    }
    const tween = gsap.fromTo(
      element,
      { scaleX: 0, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: element, start: 'top 92%' },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [ref]);
}
