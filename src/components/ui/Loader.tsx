export function Loader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-5">
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-line">
        <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-gold [animation-duration:1.6s]" />
        <span className="font-serif text-sm tracking-[0.2em] text-ink">SG</span>
      </span>
      <span className="text-[10px] uppercase tracking-label text-muted">{label}</span>
    </div>
  );
}
