const INTRO_SESSION_KEY = 'sg-intro-seen-v1';

let seenThisLoad = false;

export function introWasSeen(): boolean {
  if (seenThisLoad) return true;
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  seenThisLoad = true;
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Storage can be unavailable in private contexts - in-memory flag still works.
  }
}

export function clearIntroSeen(): void {
  seenThisLoad = false;
  try {
    sessionStorage.removeItem(INTRO_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Plays once per session, on the home page only, never for hash deep links. */
export function shouldPlayIntro(pathname: string, hash: string): boolean {
  if (pathname !== '/' || hash) return false;
  if (prefersReducedMotion()) return false;
  return !introWasSeen();
}
