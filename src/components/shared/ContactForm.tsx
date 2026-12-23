import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, Loader2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { errorMessage, fieldErrors } from '../../lib/api';
import { EASE_LUX } from '../../lib/ease';
import { useContact } from '../../lib/queries';
import type { ContactPayload } from '../../lib/types';

const EMPTY: ContactPayload = {
  name: '',
  email: '',
  subject: '',
  message: '',
  company: '',
};

/**
 * Shared contact form: one implementation of validation, submission and
 * feedback, rendered inside both the desktop and mobile contact compositions.
 */
export function ContactForm({ compact = false }: { compact?: boolean }) {
  const reduced = useReducedMotion();
  const contact = useContact();

  const [form, setForm] = useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);

  const update = (key: keyof ContactPayload, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Please share your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 3) next.subject = 'Add a short subject.';
    if (form.message.trim().length < 10) {
      next.message = 'Tell me a little more (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;
    try {
      await contact.mutateAsync(form);
      setSent(true);
      setForm(EMPTY);
    } catch (error) {
      setErrors(fieldErrors(error));
      setServerError(errorMessage(error));
    }
  };

  return (
    <div
      className={`min-w-0 rounded-2xl border border-line bg-white/85 shadow-glass ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      {sent ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_LUX }}
          className="flex min-h-[22rem] flex-col items-start justify-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-taupe/50 bg-champagne/60 text-gold">
            <Check size={22} strokeWidth={1.6} aria-hidden />
          </span>
          <h3 className="mt-6 font-serif text-3xl text-ink">Message received.</h3>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Thank you for reaching out. I&apos;ll read it carefully and reply as soon as I
            can.
          </p>
          <button type="button" onClick={() => setSent(false)} className="btn-ghost mt-8">
            Send another
          </button>
        </motion.div>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-serif text-2xl text-ink">Start a conversation</h3>
            <Send size={16} className="text-taupe" aria-hidden />
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="field-label">
                Name
              </label>
              <input
                id="contact-name"
                className="field-input"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                autoComplete="name"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
              />
              {errors.name && (
                <p id="contact-name-error" className="mt-1.5 text-[11px] text-[#8a4b3a]">
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="contact-email" className="field-label">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                className="field-input"
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                autoComplete="email"
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
              />
              {errors.email && (
                <p id="contact-email-error" className="mt-1.5 text-[11px] text-[#8a4b3a]">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="contact-subject" className="field-label">
              Subject
            </label>
            <input
              id="contact-subject"
              className="field-input"
              value={form.subject}
              onChange={(event) => update('subject', event.target.value)}
              required
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            />
            {errors.subject && (
              <p id="contact-subject-error" className="mt-1.5 text-[11px] text-[#8a4b3a]">
                {errors.subject}
              </p>
            )}
          </div>

          <div className="mt-5">
            <label htmlFor="contact-message" className="field-label">
              Message
            </label>
            <textarea
              id="contact-message"
              className="field-textarea"
              rows={compact ? 4 : 5}
              value={form.message}
              onChange={(event) => update('message', event.target.value)}
              required
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
            />
            {errors.message && (
              <p id="contact-message-error" className="mt-1.5 text-[11px] text-[#8a4b3a]">
                {errors.message}
              </p>
            )}
          </div>

          {/* Honeypot: hidden from people, tempting to bots. */}
          <div className="hidden" aria-hidden>
            <label htmlFor="contact-company">Company</label>
            <input
              id="contact-company"
              tabIndex={-1}
              autoComplete="off"
              value={form.company}
              onChange={(event) => update('company', event.target.value)}
            />
          </div>

          {serverError && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-[#d8b7a9] bg-[#f7ece7] px-4 py-3 text-[12px] text-[#8a4b3a]"
            >
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={contact.isPending}
            className="btn-primary mt-7 w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {contact.isPending ? (
              <>
                Sending <Loader2 size={14} className="animate-spin" aria-hidden />
              </>
            ) : (
              <>
                Send message <ArrowUpRight size={14} aria-hidden />
              </>
            )}
          </button>

          <p className="mt-4 text-center text-[9px] uppercase tracking-[0.16em] text-muted">
            Your details are only used to reply to you.
          </p>
        </form>
      )}
    </div>
  );
}
