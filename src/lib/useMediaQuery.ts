import { useEffect, useState } from 'react';

/** Synchronous first value (client-only app), then live updates. */
export function useMediaQuery(query: string, fallback = false): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return fallback;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** The dedicated mobile presentation is used below the md breakpoint. */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)');
}
