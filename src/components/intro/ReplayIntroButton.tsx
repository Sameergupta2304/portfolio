import { RotateCcw } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { clearIntroSeen } from '../../lib/intro';

/** Discreet replay control, only shown on the home page. */
export function ReplayIntroButton({ className = '' }: { className?: string }) {
  const { pathname } = useLocation();
  if (pathname !== '/') return null;

  return (
    <button
      type="button"
      onClick={() => {
        clearIntroSeen();
        window.location.assign('/');
      }}
      className={className}
      aria-label="Replay the portfolio intro"
    >
      <RotateCcw size={11} aria-hidden />
      Replay intro
    </button>
  );
}
