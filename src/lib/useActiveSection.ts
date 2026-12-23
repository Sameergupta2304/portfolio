import { useEffect, useState } from 'react';

/** Highlights the section currently under the fixed navigation. */
export function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState('');
  const idsKey = ids.join(',');

  useEffect(() => {
    const list = idsKey ? idsKey.split(',') : [];
    let raf = 0;

    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const offset = 150;
        let current = '';
        for (const id of list) {
          const element = document.getElementById(id);
          if (element && element.getBoundingClientRect().top <= offset) current = id;
        }
        const atBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 8;
        if (atBottom && list.length) current = list[list.length - 1];
        setActive(current);
      });
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      cancelAnimationFrame(raf);
    };
  }, [idsKey]);

  return active;
}
