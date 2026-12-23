import { cx, initials } from '../../lib/format';
import type { ProjectSummary } from '../../lib/types';

const GRADIENTS = [
  'bg-[radial-gradient(120%_120%_at_15%_10%,#FFFFFF_0%,#F1EDE4_45%,#E2DACA_100%)]',
  'bg-[radial-gradient(120%_120%_at_85%_0%,#FBF9F4_0%,#EDE8DC_50%,#D8CEBB_100%)]',
  'bg-[radial-gradient(120%_120%_at_20%_90%,#FFFFFF_0%,#EFEAE0_50%,#E4DCCC_100%)]',
  'bg-[radial-gradient(120%_120%_at_80%_90%,#FAF8F2_0%,#ECE6DA_55%,#DCD2C0_100%)]',
];

interface ProjectVisualProps {
  project: Pick<
    ProjectSummary,
    'id' | 'name' | 'category' | 'tech' | 'cover_image'
  >;
  className?: string;
  priority?: boolean;
  compact?: boolean;
}

export function ProjectVisual({
  project,
  className = '',
  priority = false,
  compact = false,
}: ProjectVisualProps) {
  if (project.cover_image) {
    return (
      <img
        src={project.cover_image}
        alt={`${project.name} cover`}
        loading={priority ? 'eager' : 'lazy'}
        className={cx(
          'h-full w-full object-cover transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.04]',
          className,
        )}
      />
    );
  }

  const gradient = GRADIENTS[Math.abs(project.id) % GRADIENTS.length];
  const monogram = initials(project.name) || 'SG';

  if (compact) {
    return (
      <div
        className={cx(
          'relative flex h-full w-full items-center justify-center overflow-hidden',
          gradient,
        )}
      >
        <span className="font-serif text-lg text-ink/70">{monogram}</span>
      </div>
    );
  }

  return (
    <div
      className={cx(
        'relative flex h-full w-full flex-col justify-between overflow-hidden p-5 sm:p-7',
        gradient,
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/70" />
        <span className="absolute -right-4 -top-10 h-44 w-44 rounded-full border border-taupe/25" />
        <span className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full border border-white/50" />
        <span className="absolute bottom-10 right-10 h-24 w-24 rounded-full bg-white/25 blur-2xl" />
      </div>

      <div className="relative flex items-start justify-between gap-3">
        <span className="text-[9px] uppercase tracking-label text-gold">
          {project.category || 'Selected work'}
        </span>
        <span className="font-serif text-sm italic text-taupe">SG</span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center gap-3 py-8">
        <span className="font-serif text-[clamp(2.4rem,5vw,4rem)] leading-none text-ink/80">
          {monogram}
        </span>
        <span className="h-px w-8 bg-gold/50" aria-hidden />
      </div>

      <div className="relative flex items-center justify-between gap-3 text-[9px] uppercase tracking-label text-muted">
        <span className="truncate">
          {project.tech.slice(0, 2).join(' / ') || 'Portfolio'}
        </span>
        <span className="h-px w-8 shrink-0 bg-gold/50" aria-hidden />
      </div>
    </div>
  );
}
