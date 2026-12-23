import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Container } from '../components/ui/Container';
import { Skeleton } from '../components/ui/Primitives';
import { ProjectVisual } from '../components/ui/ProjectVisual';
import { SocialIcon } from '../components/ui/SocialIcon';
import { formatDate, paragraphs } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import { useProject } from '../lib/queries';

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: project, isLoading, isError } = useProject(slug);

  usePageMeta({
    title: project ? `${project.name} - Sameer Gupta` : 'Project - Sameer Gupta',
    description: project?.short_description || undefined,
    image: project?.cover_image || undefined,
    noIndex: isError,
  });

  if (isLoading) {
    return (
      <div className="container-shell pb-24 pt-32 sm:pt-40">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-8 h-16 w-3/4" />
        <Skeleton className="mt-4 h-4 w-1/2" />
        <Skeleton className="mt-12 aspect-[16/9] w-full rounded-[2rem]" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="container-shell flex min-h-[70vh] flex-col items-start justify-center pb-24 pt-32">
        <p className="eyebrow">Not found</p>
        <h1 className="display mt-5 max-w-xl text-5xl leading-[1.02] text-ink sm:text-6xl">
          This project could not be found.
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
          It may not be published yet, or the link may have changed.
        </p>
        <Link to="/" className="btn-ghost mt-8">
          <ArrowLeft size={14} aria-hidden /> Back to portfolio
        </Link>
      </div>
    );
  }

  const links = [
    project.live_url && { label: 'Live site', url: project.live_url, kind: 'live' },
    project.github_url && { label: 'GitHub', url: project.github_url, kind: 'github' },
    ...project.extra_links.map((link) => ({ ...link, kind: 'extra' })),
  ].filter(Boolean) as { label: string; url: string; kind: string }[];

  return (
    <article className="pb-24 pt-28 sm:pt-36">
      <Container>
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={12} aria-hidden /> All work
        </Link>

        <header className="mt-8 grid gap-8 border-b border-line pb-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[9px] uppercase tracking-label text-gold">
              {project.category && <span>{project.category}</span>}
              {project.completed_on && (
                <span className="text-muted">{formatDate(project.completed_on)}</span>
              )}
              {project.featured && <span>Featured</span>}
            </div>
            <h1 className="display mt-5 text-[clamp(2.7rem,7vw,5.6rem)] leading-[0.98] text-ink">
              {project.name}
            </h1>
            {project.short_description && (
              <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-lg">
                {project.short_description}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-5 lg:items-end">
            {project.tech.length > 0 && (
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {project.tech.map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>
            )}
            {links.length > 0 && (
              <div className="flex flex-wrap gap-3 lg:justify-end">
                {links.map((link) => (
                  <a
                    key={`${link.kind}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link.kind === 'live' ? 'btn-primary !min-h-10 !px-5' : 'btn-ghost !min-h-10 !px-5'}
                  >
                    {link.kind === 'github' && (
                      <SocialIcon platform="github" size={13} />
                    )}
                    {link.label}
                    <ArrowUpRight size={12} aria-hidden />
                  </a>
                ))}
              </div>
            )}
          </div>
        </header>

        <div className="mt-10 overflow-hidden rounded-[1.6rem] border border-white/70 sm:rounded-[2.2rem]">
          <div className="aspect-[16/9]">
            <ProjectVisual project={project} priority />
          </div>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.5fr)] lg:gap-20">
          <div>
            {paragraphs(project.description).length > 0 ? (
              paragraphs(project.description).map((paragraph, index) => (
                <p
                  key={index}
                  className={`max-w-prose leading-[1.9] ${
                    index === 0
                      ? 'text-lg text-ink/85 sm:text-xl'
                      : 'mt-6 text-[15px] text-muted sm:text-base'
                  }`}
                >
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="text-sm text-muted">
                A detailed write-up for this project has not been published yet.
              </p>
            )}
          </div>

          <aside className="h-fit rounded-2xl border border-line bg-white/60 p-6">
            <p className="eyebrow">Project details</p>
            <dl className="mt-5 space-y-4 text-sm">
              {project.category && (
                <div className="flex justify-between gap-4 border-b border-line pb-3">
                  <dt className="text-muted">Category</dt>
                  <dd className="text-right text-ink">{project.category}</dd>
                </div>
              )}
              {project.completed_on && (
                <div className="flex justify-between gap-4 border-b border-line pb-3">
                  <dt className="text-muted">Completed</dt>
                  <dd className="text-right text-ink">{formatDate(project.completed_on)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Stack</dt>
                <dd className="text-right text-ink">{project.tech.length || ' - '}</dd>
              </div>
            </dl>
            <Link
              to="/#contact"
              className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
            >
              Start a project <ArrowUpRight size={12} aria-hidden />
            </Link>
          </aside>
        </div>

        {project.images.length > 0 && (
          <section className="mt-16">
            <p className="eyebrow">Gallery</p>

            {/* Mobile: swipeable, snap-aligned gallery */}
            <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 md:hidden">
              {project.images.map((image) => (
                <figure
                  key={image.id}
                  className="w-[86%] shrink-0 snap-center overflow-hidden rounded-2xl border border-line bg-white/60"
                >
                  <img
                    src={image.image}
                    alt={image.caption || `${project.name} detail`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {image.caption && (
                    <figcaption className="px-3 py-2 text-[8px] uppercase tracking-[0.16em] text-muted">
                      {image.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>

            {/* Desktop: editorial grid */}
            <div className="mt-6 hidden gap-5 md:grid md:grid-cols-2">
              {project.images.map((image) => (
                <figure key={image.id} className="overflow-hidden rounded-2xl border border-line">
                  <img
                    src={image.image}
                    alt={image.caption || `${project.name} detail`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.03]"
                  />
                  {image.caption && (
                    <figcaption className="bg-white/60 px-4 py-3 text-[10px] uppercase tracking-[0.16em] text-muted">
                      {image.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}
      </Container>
    </article>
  );
}
