import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../lib/format';
import { useProjects, useSection } from '../../lib/queries';
import { ProjectVisual } from '../ui/ProjectVisual';
import {
  MobileReveal,
  MobileSection,
  MobileSectionHeading,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileProjects() {
  const { data: projects } = useProjects();
  const section = useSection('projects');

  return (
    <MobileSection id="projects">
      <MobileReveal>
        <MobileSectionLabel index="03">
          {section?.eyebrow || 'Selected work'}
        </MobileSectionLabel>
      </MobileReveal>
      <MobileReveal delay={0.05}>
        <MobileSectionHeading>
          {section?.title || 'Projects with a point of view.'}
        </MobileSectionHeading>
      </MobileReveal>
      {section?.description && (
        <MobileReveal delay={0.08}>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            {section.description}
          </p>
        </MobileReveal>
      )}

      {!projects?.length && (
        <p className="mt-8 rounded-2xl border border-dashed border-taupe/40 px-5 py-8 text-center text-[13px] text-muted">
          Work is being prepared.
        </p>
      )}

      <div className="mt-8">
        {projects?.map((project, index) => (
          <MobileReveal key={project.id} delay={0.03 * index}>
            <article className="border-t border-line/80 py-8 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between gap-3 text-[8px] uppercase tracking-[0.2em]">
                <span className="text-gold">
                  {String(index + 1).padStart(2, '0')} -{' '}
                  {project.category || 'Selected work'}
                </span>
                {project.completed_on && (
                  <span className="text-muted">{formatDate(project.completed_on)}</span>
                )}
              </div>

              <Link
                to={`/work/${project.slug}`}
                className="group mt-3 block overflow-hidden rounded-2xl border border-white/70"
                aria-label={`View ${project.name}`}
              >
                <div className="aspect-[4/3]">
                  <ProjectVisual project={project} priority={index === 0} />
                </div>
              </Link>

              <h3 className="mt-4 font-serif text-2xl leading-tight tracking-tight text-ink">
                {project.name}
              </h3>

              {project.short_description && (
                <p className="mt-2 text-[13px] leading-[1.75] text-muted">
                  {project.short_description}
                </p>
              )}

              {project.tech.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-line bg-white/60 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-x-5">
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Live <ArrowUpRight size={11} aria-hidden />
                  </a>
                )}
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    GitHub <ArrowUpRight size={11} aria-hidden />
                  </a>
                )}
                <Link
                  to={`/work/${project.slug}`}
                  className="ml-auto inline-flex min-h-10 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-gold"
                >
                  Case study <ArrowRight size={11} aria-hidden />
                </Link>
              </div>
            </article>
          </MobileReveal>
        ))}
      </div>
    </MobileSection>
  );
}
