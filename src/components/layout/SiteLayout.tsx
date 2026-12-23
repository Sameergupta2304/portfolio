import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { markIntroSeen, shouldPlayIntro } from '../../lib/intro';
import { useSmoothScroll } from '../../lib/motion';
import { scrollToSectionWhenReady, scrollToTop } from '../../lib/scroll';
import { ErrorBoundary } from '../ErrorBoundary';
import { AssemblyIntro } from '../intro/AssemblyIntro';
import { IntroProvider } from '../intro/IntroContext';
import { Footer } from './Footer';
import { Header } from './Header';

function ScrollRestoration() {
  const location = useLocation();

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    const targetId = location.hash
      ? decodeURIComponent(location.hash.slice(1))
      : state?.scrollTo;

    if (targetId) {
      // Sections can arrive asynchronously (lazy route + API data), so wait
      // for the element, then re-align once fonts/images settle.
      return scrollToSectionWhenReady(targetId);
    }

    scrollToTop();
  }, [location.key, location.pathname, location.hash, location.state]);

  return null;
}

export function SiteLayout() {
  useSmoothScroll();
  const location = useLocation();
  const reduced = useReducedMotion();
  const [introOpen, setIntroOpen] = useState(() =>
    shouldPlayIntro(location.pathname, location.hash),
  );

  const closeIntro = useCallback(() => {
    markIntroSeen();
    setIntroOpen(false);
  }, []);

  return (
    <IntroProvider active={introOpen}>
      <div className="flex min-h-screen flex-col">
        <ScrollRestoration />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-[11px] focus:uppercase focus:tracking-[0.16em] focus:text-ivory"
        >
          Skip to content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          <motion.div
            key={location.pathname}
            initial={reduced || introOpen ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <ErrorBoundary compact>
              <Outlet />
            </ErrorBoundary>
          </motion.div>
        </main>
        <Footer />
        {introOpen && <AssemblyIntro onFinish={closeIntro} />}
      </div>
    </IntroProvider>
  );
}
