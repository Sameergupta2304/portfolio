import { DesktopHome } from '../components/desktop/DesktopHome';
import { MobileHome } from '../components/mobile/MobileHome';
import { useIsMobile } from '../lib/useMediaQuery';
import { usePageMeta } from '../lib/seo';
import { useSettings } from '../lib/queries';

export default function HomePage() {
  const { data: settings } = useSettings();
  const isMobile = useIsMobile();

  usePageMeta({
    title: settings?.site_title || 'Sameer Gupta | Developer, Builder, Creative Thinker',
    description:
      settings?.meta_description ||
      'Sameer Gupta is a full-stack developer and B.Tech CSE (AI & DS) student building thoughtful digital experiences with React and Django.',
    image: settings?.og_image || undefined,
  });

  return isMobile ? <MobileHome /> : <DesktopHome />;
}
