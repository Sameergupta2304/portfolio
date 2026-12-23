import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOrganization, useSection } from '../../lib/queries';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function OrganizationSection() {
  const { data: organization } = useOrganization();
  const section = useSection('organization');

  if (!organization?.name && !organization?.description) return null;

  return (
    <section id="organization" className="section-shell">
      <Container>
        <SectionHeader
          index="02"
          eyebrow={section?.eyebrow || 'Organisation'}
          title={section?.title || organization?.name || 'Where I contribute.'}
          description={section?.description}
        />

        <Reveal delay={0.08}>
          <div className="glass mt-12 overflow-hidden rounded-[2rem] p-7 sm:p-10 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div>
                <div className="flex items-center gap-5">
                  {organization.logo ? (
                    <img
                      src={organization.logo}
                      alt={`${organization.name} logo`}
                      className="h-16 w-16 rounded-2xl border border-line bg-white object-contain p-2"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-white/70 font-serif text-2xl text-ink">
                      {organization.name?.[0] || 'O'}
                    </span>
                  )}
                  <div>
                    <h3 className="font-serif text-3xl leading-tight text-ink">
                      {organization.name}
                    </h3>
                    {organization.role && (
                      <p className="mt-1 text-[10px] uppercase tracking-label text-gold">
                        {organization.role}
                      </p>
                    )}
                  </div>
                </div>

                {organization.website && (
                  <a
                    href={organization.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
                  >
                    Visit website <ArrowUpRight size={12} aria-hidden />
                  </a>
                )}

                {organization.socials?.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {organization.socials.map((social) => (
                      <a
                        key={`${social.label}-${social.url}`}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chip transition-colors hover:border-taupe hover:text-ink"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                {organization.description && (
                  <p className="max-w-prose text-[15px] leading-[1.85] text-muted">
                    {organization.description}
                  </p>
                )}
                {organization.activities && (
                  <div className="mt-8 border-t border-line pt-5">
                    <p className="eyebrow">Activities</p>
                    <p className="mt-3 text-sm leading-relaxed text-ink/80">
                      {organization.activities}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {organization.images?.length > 0 && (
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {organization.images.map((image) => (
                  <figure key={image.id} className="overflow-hidden rounded-xl">
                    <img
                      src={image.image}
                      alt={image.caption || organization.name}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                    {image.caption && (
                      <figcaption className="mt-2 text-[10px] uppercase tracking-[0.16em] text-muted">
                        {image.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}

            {organization.projects?.length > 0 && (
              <div className="mt-10 border-t border-line pt-6">
                <p className="eyebrow">Related projects</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {organization.projects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/work/${project.slug}`}
                      className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-white/50 px-4 py-3 transition-all hover:border-taupe hover:bg-white"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-serif text-lg text-ink">
                          {project.name}
                        </span>
                        {project.short_description && (
                          <span className="mt-0.5 block truncate text-[11px] text-muted">
                            {project.short_description}
                          </span>
                        )}
                      </span>
                      <ArrowUpRight
                        size={14}
                        className="shrink-0 text-taupe transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
