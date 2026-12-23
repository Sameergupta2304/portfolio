import type Lenis from 'lenis';

let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
}

export function getLenis(): Lenis | null {
  return lenis;
}

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Distance from the document top that content should start at, measured live. */
export function headerOffset(): number {
  const fromVariable = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--header-offset'),
  );
  if (Number.isFinite(fromVariable) && fromVariable > 0) return fromVariable;
  const bar = document.querySelector<HTMLElement>('[data-site-header]');
  return bar ? Math.ceil(bar.getBoundingClientRect().bottom + 20) : 96;
}

/**
 * Single source of truth for section scrolling: Lenis when available,
 * native scrolling otherwise (reduced motion / no Lenis).
 */
export function scrollToSection(
  id: string,
  options: { immediate?: boolean } = {},
): boolean {
  const element = document.getElementById(id);
  if (!element) return false;

  const top = Math.max(
    0,
    window.scrollY + element.getBoundingClientRect().top - headerOffset(),
  );
  const instant = Boolean(options.immediate) || reducedMotion();

  if (lenis) {
    lenis.scrollTo(top, instant ? { immediate: true } : { duration: 1.1 });
  } else {
    window.scrollTo({ top, behavior: instant ? 'auto' : 'smooth' });
  }
  return true;
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo({ top: 0, behavior: 'auto' });
}

/**
 * Waits for a section to exist (lazy routes + async content), scrolls to it,
 * then re-aligns after webfonts/images settle the layout.
 */
export function scrollToSectionWhenReady(id: string, timeout = 4000): () => void {
  let cancelled = false;
  const started = performance.now();
  let detachLoad: (() => void) | null = null;

  const align = (immediate = false) => {
    if (!cancelled) scrollToSection(id, { immediate });
  };

  const onSettled = () => align(true);

  const attempt = () => {
    if (cancelled) return;
    if (scrollToSection(id)) {
      document.fonts?.ready.then(onSettled).catch(() => undefined);
      if (document.readyState !== 'complete') {
        window.addEventListener('load', onSettled, { once: true });
        detachLoad = () => window.removeEventListener('load', onSettled);
      }
      window.setTimeout(onSettled, 600);
      return;
    }
    if (performance.now() - started < timeout) {
      window.setTimeout(attempt, 100);
    } else {
      scrollToTop();
    }
  };

  const raf = requestAnimationFrame(attempt);
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    detachLoad?.();
  };
}
