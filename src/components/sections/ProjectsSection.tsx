import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../lib/format';
import { useParallax } from '../../lib/motion';
import { useProjects, useSection } from '../../lib/queries';
import type { ProjectSummary } from '../../lib/types';
import { Container } from '../ui/Container';
import { EmptyState, Skeleton } from '../ui/Primitives';
import { ProjectVisual } from '../ui/ProjectVisual';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

function ProjectMedia({
  project,
  className = '',
  aspect,
  priority = false,
}: {
  project: ProjectSummary;
  className?: string;
  aspect: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useParallax(ref, 4);

  return (
    <div
      className={`relative overflow-hidden rounded-[1.6rem] border border-white/70 bg-sand sm:rounded-[2rem] ${aspect} ${className}`.trim()}
    >
      <div ref={ref} className="h-full w-full scale-105">
        <ProjectVisual project={project} priority={priority} />
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/40"
      />
    </div>
  );
}

function ProjectMeta({ project }: { project: ProjectSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[9px] uppercase tracking-label text-muted">
      {project.category && <span>{project.category}</span>}
      {project.tech.length > 0 && (
        <>
          <span className="h-px w-4 bg-taupe/60" aria-hidden />
          <span>{project.tech.slice(0, 3).join(' / ')}</span>
        </>
      )}
      {project.completed_on && (
        <>
          <span className="h-px w-4 bg-taupe/60" aria-hidden />
          <span>{formatDate(project.completed_on)}</span>
        </>
      )}
    </div>
  );
}

function ProjectActions({
  project,
  className = '',
}: {
  project: ProjectSummary;
  className?: string;
}) {
  if (!project.live_url) return null;

  return (
    <div className={className}>
      <a
        href={project.live_url}
        target="_blank"
        rel="noopener noreferrer"
        className="group/live inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-white/50 px-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:border-taupe hover:bg-white"
      >
        View Live Project
        <ArrowUpRight
          size={11}
          className="transition-transform duration-300 group-hover/live:-translate-y-0.5 group-hover/live:translate-x-0.5"
          aria-hidden
        />
      </a>
    </div>
  );
}

export function ProjectsSection() {
  const { data: projects, isLoading } = useProjects();
  const section = useSection('projects');

  const [lead, ...rest] = projects ?? [];

  return (
    <section id="projects" className="section-shell">
      <Container>
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeader
            index="03"
            eyebrow={section?.eyebrow || 'Selected work'}
            title={section?.title || 'Projects with a point of view.'}
            description={section?.description}
          />
          {projects && projects.length > 0 && (
            <Reveal delay={0.1}>
              <span className="text-[10px] uppercase tracking-label text-muted">
                {String(projects.length).padStart(2, '0')} projects
              </span>
            </Reveal>
          )}
        </div>

        {isLoading && (
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <Skeleton className="aspect-[16/10] w-full rounded-[2rem]" />
            <Skeleton className="aspect-[4/3] w-full rounded-[2rem]" />
          </div>
        )}

        {!isLoading && !projects?.length && (
          <div className="mt-14">
            <EmptyState
              title="Work is being prepared."
              description="Projects will appear here as soon as they are published from the dashboard."
            />
          </div>
        )}

        {lead && (
          <Reveal className="mt-14">
            <article className="group grid items-end gap-8 border-b border-line pb-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-14">
              <Link to={`/work/${lead.slug}`} className="block">
                <ProjectMedia
                  project={lead}
                  aspect="aspect-[16/10]"
                  priority
                  className="transition-shadow duration-700 group-hover:shadow-lux"
                />
              </Link>
              <div className="lg:pb-4">
                <div className="flex items-center justify-between gap-4 text-[9px] uppercase tracking-label text-gold">
                  <span>Featured - 01</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white/50 transition-all duration-500 group-hover:border-taupe group-hover:bg-white">
                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
                <Link to={`/work/${lead.slug}`}>
                  <h3 className="mt-5 font-serif text-3xl leading-[1.08] text-ink sm:text-4xl lg:text-[2.9rem]">
                    {lead.name}
                  </h3>
                </Link>
                {lead.short_description && (
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                    {lead.short_description}
                  </p>
                )}
                <div className="mt-6">
                  <ProjectMeta project={lead} />
                </div>
                <ProjectActions project={lead} className="mt-7" />
              </div>
            </article>
          </Reveal>
        )}

        {rest.length > 0 && (
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2">
            {rest.map((project, index) => (
              <Reveal key={project.id} delay={0.06 * index}>
                <article className="group">
                  <Link to={`/work/${project.slug}`} className="block">
                    <ProjectMedia
                      project={project}
                      aspect="aspect-[4/3]"
                      className="transition-shadow duration-700 group-hover:shadow-lux"
                    />
                    <div className="mt-5 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-2xl leading-tight text-ink sm:text-[1.7rem]">
                          {project.name}
                        </h3>
                        {project.short_description && (
                          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
                            {project.short_description}
                          </p>
                        )}
                        <div className="mt-4">
                          <ProjectMeta project={project} />
                        </div>
                      </div>
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-white/40 transition-all duration-500 group-hover:border-taupe group-hover:bg-white">
                        <ArrowUpRight size={13} aria-hidden />
                      </span>
                    </div>
                  </Link>
                  <ProjectActions project={project} className="mt-4" />
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
