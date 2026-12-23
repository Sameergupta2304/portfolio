import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage } from '../../lib/api';
import { EASE_LUX } from '../../lib/ease';
import { useLogin } from '../../lib/queries';
import { Notice } from './ui';

export function LoginPanel({ connectionIssue = false }: { connectionIssue?: boolean }) {
  const reduced = useReducedMotion();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate({ email: email.trim(), password });
  };

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sand/70 p-10 lg:flex xl:p-14">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute -right-32 top-1/4 h-[30rem] w-[30rem] rounded-full border border-white/70" />
          <span className="absolute -right-20 top-1/3 h-[22rem] w-[22rem] rounded-full border border-taupe/25" />
          <span className="absolute -bottom-40 -left-24 h-[26rem] w-[26rem] rounded-full bg-champagne/70 blur-3xl" />
        </div>

        <div className="relative flex items-center justify-between">
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/60 font-serif text-sm">
              SG
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-label text-ink/80">
              Sameer Gupta
            </span>
          </span>
          <span className="flex items-center gap-2 text-[9px] uppercase tracking-label text-muted">
            <Lock size={11} aria-hidden /> Owner access
          </span>
        </div>

        <div className="relative max-w-lg">
          <motion.h2
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_LUX }}
            className="display text-[clamp(2.6rem,4.5vw,4.2rem)] leading-[1.02] text-ink"
          >
            A quiet place to shape the work.
          </motion.h2>
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE_LUX }}
            className="mt-6 max-w-md text-sm leading-relaxed text-muted"
          >
            Projects, profile, writing and settings for the portfolio - managed from one
            private space.
          </motion.p>
        </div>

        <p className="relative text-[9px] uppercase tracking-label text-muted">
          Portfolio control - {new Date().getFullYear()}
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_LUX }}
          className="w-full max-w-md"
        >
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 font-serif text-xs">
                SG
              </span>
              <span className="text-[10px] uppercase tracking-label text-ink/80">
                Control
              </span>
            </span>
            <Link
              to="/"
              className="text-[10px] uppercase tracking-[0.16em] text-muted hover:text-ink"
            >
              View site
            </Link>
          </div>

          <p className="eyebrow">Private dashboard</p>
          <h1 className="display mt-4 text-4xl leading-[1.02] text-ink sm:text-5xl">
            Welcome back.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Sign in with the owner account to edit the portfolio. There are no visitor
            accounts and no public registration.
          </p>

          {connectionIssue && (
            <div className="mt-6">
              <Notice tone="info">
                The dashboard API is not responding right now. You can still try signing
                in - make sure the Django server is running.
              </Notice>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="owner-email" className="field-label">
                Email or username
              </label>
              <input
                id="owner-email"
                className="field-input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="owner-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="owner-password"
                  type={showPassword ? 'text' : 'password'}
                  className="field-input pr-12"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted transition hover:text-ink"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {login.isError && (
              <Notice tone="error">
                {errorMessage(login.error) === 'Please sign in to continue.'
                  ? 'Invalid credentials.'
                  : errorMessage(login.error)}
              </Notice>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {login.isPending ? (
                <>
                  Signing in <Loader2 size={14} className="animate-spin" aria-hidden />
                </>
              ) : (
                <>
                  Sign in <ArrowUpRight size={14} aria-hidden />
                </>
              )}
            </button>
          </form>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted transition hover:text-ink"
          >
            <ArrowLeft size={12} aria-hidden /> Back to portfolio
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
