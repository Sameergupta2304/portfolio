import type { ReactNode } from 'react';

export function Tag({ children }: { children: ReactNode }) {
  return <span className="chip">{children}</span>;
}

export function GlassPanel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`glass rounded-2xl ${className}`.trim()}>{children}</div>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-champagne/70 ${className}`.trim()}
      aria-hidden
    />
  );
}

/** Long emails break at the @ first instead of mid-word. */
export function BreakableEmail({ email }: { email: string }) {
  const [user, domain] = email.split('@');
  if (!domain) return <span className="break-words">{email}</span>;
  return (
    <span className="min-w-0 break-words">
      {user}@<wbr />
      {domain}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-taupe/50 bg-white/40 px-6 py-12 text-center">
      <p className="font-serif text-xl text-ink">{title}</p>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
