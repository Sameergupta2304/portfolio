const TONES = {
  ivory: 'border-line bg-white/90 text-ink',
  champagne: 'border-champagne bg-champagne/90 text-ink',
  sand: 'border-line bg-sand/95 text-ink',
  gold: 'border-gold/30 bg-gold text-white',
} as const;

export type CursorTone = keyof typeof TONES;

export function Cursor({
  name,
  label,
  tone = 'ivory',
  className = '',
}: {
  name: string;
  label: string;
  tone?: CursorTone;
  className?: string;
}) {
  return (
    <div
      data-cursor={name}
      aria-hidden
      className={`pointer-events-none absolute left-0 top-0 z-30 opacity-0 will-change-transform ${className}`.trim()}
    >
      <div className="relative">
        <svg
          width="20"
          height="24"
          viewBox="0 0 17 21"
          className="drop-shadow-[0_2px_3px_rgba(41,40,32,0.28)]"
        >
          <path
            d="M1.5 1.3 14.8 9l-5.6 1.4L6.4 19.6 1.5 1.3Z"
            fill="#292820"
            stroke="#F7F5EF"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className={`absolute left-4 top-5 whitespace-nowrap rounded-full border px-2 py-[3px] text-[7px] font-semibold uppercase tracking-[0.14em] shadow-sm sm:text-[8px] ${TONES[tone]}`}
        >
          {label}
        </span>
        <span
          data-pulse
          className="absolute -left-1.5 -top-1.5 h-6 w-6 rounded-full border border-gold/70 opacity-0"
        />
      </div>
    </div>
  );
}
