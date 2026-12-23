import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOrganization, useSection } from '../../lib/queries';
import {
  MobileReveal,
  MobileSection,
  MobileSectionHeading,
  MobileSectionLabel,
} from './MobilePrimitives';

export function MobileOrganization() {
  const { data: organization } = useOrganization();
  const section = useSection('organization');

  if (!organization?.name && !organization?.description) return null;

  return (
    <MobileSection id="organization">
      <MobileReveal>
        <MobileSectionLabel index="02">
          {section?.eyebrow || 'Organisation'}
        </MobileSectionLabel>
      </MobileReveal>
      <MobileReveal delay={0.05}>
        <MobileSectionHeading>
          {section?.title || organization?.name || 'Where I contribute.'}
        </MobileSectionHeading>
      </MobileReveal>

      <MobileReveal delay={0.08}>
        <div className="mt-6 rounded-2xl border border-line bg-white/70 p-5">
          <div className="flex items-center gap-4">
            {organization.logo ? (
              <img
                src={organization.logo}
                alt={`${organization.name} logo`}
                className="h-14 w-14 rounded-xl border border-line bg-white object-contain p-2"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-xl border border-line bg-sand/60 font-serif text-xl text-ink">
                {organization.name?.[0] || 'O'}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="font-serif text-xl leading-tight text-ink">
                {organization.name}
              </h3>
              {organization.role && (
                <p className="mt-1 text-[8px] uppercase tracking-[0.2em] text-gold">
                  {organization.role}
                </p>
              )}
            </div>
          </div>

          {organization.description && (
            <p className="mt-4 text-[13px] leading-[1.8] text-muted">
              {organization.description}
            </p>
          )}

          {organization.activities && (
            <div className="mt-4 rounded-xl bg-sand/60 p-4">
              <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-gold">
                Activities
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink/80">
                {organization.activities}
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {organization.website && (
              <a
                href={organization.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-ivory"
              >
                Website <ArrowUpRight size={11} aria-hidden />
              </a>
            )}
            {organization.socials?.map((social) => (
              <a
                key={`${social.label}-${social.url}`}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-white/60 px-3.5 text-[9px] uppercase tracking-[0.14em] text-muted"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </MobileReveal>

      {organization.images?.length > 0 && (
        <div className="mt-4 space-y-3">
          {organization.images.map((image) => (
            <MobileReveal key={image.id}>
              <figure className="overflow-hidden rounded-2xl border border-line">
                <img
                  src={image.image}
                  alt={image.caption || organization.name}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                {image.caption && (
                  <figcaption className="bg-white/60 px-4 py-2 text-[8px] uppercase tracking-[0.16em] text-muted">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            </MobileReveal>
          ))}
        </div>
      )}

      {organization.projects?.length > 0 && (
        <MobileReveal>
          <div className="mt-6">
            <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-gold">
              Related projects
            </p>
            <div className="mt-2 divide-y divide-line border-y border-line">
              {organization.projects.map((project) => (
                <Link
                  key={project.id}
                  to={`/work/${project.slug}`}
                  className="flex min-h-11 items-center justify-between gap-3 py-3 text-[13px] text-ink"
                >
                  <span className="truncate font-serif text-lg">{project.name}</span>
                  <ArrowUpRight size={13} className="shrink-0 text-taupe" aria-hidden />
                </Link>
              ))}
            </div>
          </div>
        </MobileReveal>
      )}
    </MobileSection>
  );
}
