import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  useEffect,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import type { LinkItem } from '../../lib/types';

export function AdminHeader({
  eyebrow = 'Control',
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="admin-title mt-3">{title}</h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className = '',
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`admin-panel ${className}`.trim()}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-serif text-xl text-ink">{title}</h2>}
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
            )}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const NOTICE_STYLES = {
  success: 'border-[#cfd8c3] bg-[#f2f5ec] text-[#4f5b3c]',
  error: 'border-[#d8b7a9] bg-[#f7ece7] text-[#8a4b3a]',
  info: 'border-line bg-sand/70 text-ink',
} as const;

export function Notice({
  tone = 'success',
  children,
  onDismiss,
}: {
  tone?: keyof typeof NOTICE_STYLES;
  children?: ReactNode;
  onDismiss?: () => void;
}) {
  if (!children) return null;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-[12px] leading-relaxed ${NOTICE_STYLES[tone]}`}
    >
      <span className="flex items-start gap-2">
        {tone === 'error' && (
          <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden />
        )}
        {children}
      </span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss">
          <X size={13} aria-hidden />
        </button>
      )}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className = '',
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-[11px] text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-[11px] text-[#8a4b3a]">{error}</p>}
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
  ariaLabel,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  hint?: string;
  ariaLabel?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel || label || undefined}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked ? 'border-gold bg-gold' : 'border-line bg-champagne/60'
        }`}
      >
        <span
          className={`absolute top-0.5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[1.35rem]' : 'translate-x-0.5'
          }`}
          style={{ height: 18, width: 18 }}
        />
      </button>
      {(label || hint) && (
        <span>
          {label && (
            <span className="block text-[13px] font-medium text-ink">{label}</span>
          )}
          {hint && <span className="mt-0.5 block text-[11px] text-muted">{hint}</span>}
        </span>
      )}
    </div>
  );
}

export function SaveButton({
  pending,
  children = 'Save changes',
  disabled,
}: {
  pending?: boolean;
  children?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="btn-primary !min-h-10 !px-5 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <>
          Saving <Loader2 size={13} className="animate-spin" aria-hidden />
        </>
      ) : (
        <>
          <Check size={13} aria-hidden /> {children}
        </>
      )}
    </button>
  );
}

export function DeleteButton({
  onConfirm,
  pending,
  label = 'Delete',
}: {
  onConfirm: () => void;
  pending?: boolean;
  label?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (armed) {
          onConfirm();
          setArmed(false);
        } else {
          setArmed(true);
        }
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
        armed
          ? 'border-[#b98b78] bg-[#f7ece7] text-[#8a4b3a]'
          : 'border-line bg-white/50 text-muted hover:border-[#d8b7a9] hover:text-[#8a4b3a]'
      }`}
    >
      {pending ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
      {armed ? 'Confirm?' : label}
    </button>
  );
}

export function OrderButtons({
  onUp,
  onDown,
  canUp = true,
  canDown = true,
}: {
  onUp: () => void;
  onDown: () => void;
  canUp?: boolean;
  canDown?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onUp}
        disabled={!canUp}
        aria-label="Move up"
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white/50 text-muted transition hover:text-ink disabled:opacity-30"
      >
        <ArrowUp size={12} />
      </button>
      <button
        type="button"
        onClick={onDown}
        disabled={!canDown}
        aria-label="Move down"
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white/50 text-muted transition hover:text-ink disabled:opacity-30"
      >
        <ArrowDown size={12} />
      </button>
    </div>
  );
}

export function ImageField({
  label,
  current,
  onFile,
  accept = 'image/*',
  hint,
}: {
  label: string;
  current?: string | null;
  onFile: (file: File | null) => void;
  accept?: string;
  hint?: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : null);
    onFile(file);
  };

  const src = preview ?? current;

  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-sand">
          {src ? (
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus size={18} className="text-taupe" aria-hidden />
          )}
        </div>
        <div>
          <label className="btn-ghost cursor-pointer !min-h-10 !px-4 !text-[10px]">
            Choose file
            <input type="file" accept={accept} className="hidden" onChange={handleChange} />
          </label>
          {hint && <p className="mt-2 text-[11px] text-muted">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

export function ChipsInput({
  label,
  value,
  onChange,
  placeholder = 'Type and press Enter',
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const item = draft.trim();
    if (item && !value.includes(item)) onChange([...value, item]);
    setDraft('');
  };

  return (
    <Field label={label}>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white/80 p-2.5">
        {value.map((item) => (
          <span key={item} className="chip !normal-case">
            {item}
            <button
              type="button"
              onClick={() => onChange(value.filter((entry) => entry !== item))}
              className="ml-1 text-taupe hover:text-ink"
              aria-label={`Remove ${item}`}
            >
              <X size={10} />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault();
              add();
            }
          }}
          onBlur={add}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-muted/60"
        />
      </div>
    </Field>
  );
}

export function LinksEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: LinkItem[];
  onChange: (value: LinkItem[]) => void;
}) {
  return (
    <Field label={label}>
      <div className="space-y-2">
        {value.map((link, index) => (
          <div key={index} className="flex flex-col gap-2 sm:flex-row">
            <input
              className="field-input sm:max-w-[10rem]"
              placeholder="Label"
              value={link.label}
              onChange={(event) =>
                onChange(
                  value.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, label: event.target.value } : item,
                  ),
                )
              }
            />
            <input
              className="field-input"
              placeholder="https://"
              value={link.url}
              onChange={(event) =>
                onChange(
                  value.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, url: event.target.value } : item,
                  ),
                )
              }
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
              className="flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full border border-line text-muted transition hover:border-[#d8b7a9] hover:text-[#8a4b3a]"
              aria-label="Remove link"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...value, { label: '', url: '' }])}
          className="btn-ghost !min-h-9 !px-4 !text-[10px]"
        >
          <Plus size={12} /> Add link
        </button>
      </div>
    </Field>
  );
}

export function AdminLoading({ label = 'Loading content' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-10 text-[11px] uppercase tracking-label text-muted">
      <Loader2 size={14} className="animate-spin" aria-hidden /> {label}
    </div>
  );
}

export function AdminError({ error }: { error: unknown }) {
  return (
    <Notice tone="error">
      {error instanceof Error ? error.message : 'Unable to load this content.'}
    </Notice>
  );
}
