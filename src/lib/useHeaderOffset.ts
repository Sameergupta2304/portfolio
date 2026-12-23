import { useEffect, type RefObject } from 'react';

/** Publishes the visible navigation height for scroll offset and scroll-padding. */
export function useHeaderOffset(
  ref: RefObject<HTMLElement | null>,
  revision: unknown = 0,
) {
  useEffect(() => {
    const update = () => {
      const element = ref.current;
      if (!element) return;
      const bottom = element.getBoundingClientRect().bottom;
      if (bottom <= 0) return;
      document.documentElement.style.setProperty(
        '--header-offset',
        `${Math.ceil(bottom + 16)}px`,
      );
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref, revision]);
}
