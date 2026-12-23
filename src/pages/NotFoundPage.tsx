import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/seo';

export default function NotFoundPage() {
  usePageMeta({
    title: 'Page not found - Sameer Gupta',
    description: 'The page you are looking for does not exist.',
    noIndex: true,
  });

  return (
    <div className="container-shell flex min-h-[75vh] flex-col items-start justify-center pb-24 pt-32">
      <p className="eyebrow">404 - Off the map</p>
      <h1 className="display mt-5 max-w-2xl text-[clamp(3rem,9vw,6rem)] leading-[0.98] text-ink">
        Nothing here, but the ivory looks nice.
      </h1>
      <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
        The page you were looking for may have moved. Let&apos;s get you back to the
        portfolio.
      </p>
      <Link to="/" className="btn-primary mt-9">
        <ArrowLeft size={14} aria-hidden /> Back home
      </Link>
    </div>
  );
}
