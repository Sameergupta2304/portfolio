import { ArrowUpRight } from 'lucide-react';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'ghost' | 'gold' | 'quiet';

const variants: Record<Variant, string> = {
  primary: 'btn-primary',
  ghost: 'btn-ghost',
  gold: 'btn-gold',
  quiet:
    'btn text-ink hover:text-gold px-0 min-h-0 tracking-[0.14em] text-[11px] uppercase',
};

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  withArrow?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  withArrow = false,
  to,
  href,
}: CommonProps & { to?: string; href?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  const handleMove = (event: MouseEvent<HTMLAnchorElement>) => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none)').matches) return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.12;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
    element.style.transform = `translate(${x}px, ${y}px)`;
  };

  const handleLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  const content = (
    <>
      <span>{children}</span>
      {withArrow && <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden />}
    </>
  );

  const shared = {
    className: `${variants[variant]} ${className}`.trim(),
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    ref,
  };

  if (to) {
    return (
      <Link to={to} {...shared}>
        {content}
      </Link>
    );
  }

  const external = Boolean(href?.startsWith('http'));
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      {...shared}
    >
      {content}
    </a>
  );
}
