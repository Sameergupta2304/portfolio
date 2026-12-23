import { createContext, useContext, type ReactNode } from 'react';

/**
 * True while the assembly intro is controlling the real page.
 * Hero/portrait components use this to defer their own entrance animations so
 * the intro timeline owns the first paint (no competing tweens, no double
 * animation, no layout reset when the intro hands control back).
 */
const IntroContext = createContext(false);

export function IntroProvider({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return <IntroContext.Provider value={active}>{children}</IntroContext.Provider>;
}

export function useIntroActive(): boolean {
  return useContext(IntroContext);
}
