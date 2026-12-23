import { useLocation, useNavigate } from 'react-router-dom';
import { scrollToSection } from './scroll';

/** Navigate to a home-page section from anywhere in the app. */
export function useSectionNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  return (id: string) => {
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: id } });
    } else {
      scrollToSection(id);
    }
  };
}
