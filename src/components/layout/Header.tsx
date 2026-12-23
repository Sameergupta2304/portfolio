import { useIsMobile } from '../../lib/useMediaQuery';
import { DesktopNavigation } from '../desktop/DesktopNavigation';
import { MobileNavigation } from '../mobile/MobileNavigation';

/**
 * Presentation switch only: both navigations consume the same profile,
 * section and social-link queries.
 */
export function Header() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileNavigation /> : <DesktopNavigation />;
}
