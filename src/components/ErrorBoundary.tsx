import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Keeps surrounding chrome (nav/footer) visible when used around an outlet. */
  compact?: boolean;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        className={
          this.props.compact
            ? 'mx-auto flex min-h-[50vh] w-full max-w-2xl flex-col items-start justify-center px-5 py-16'
            : 'flex min-h-screen items-center justify-center bg-ivory px-5 py-16'
        }
      >
        <div className="w-full max-w-lg">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white/60 font-serif text-sm text-ink">
            SG
          </span>
          <p className="eyebrow mt-6">A small interruption</p>
          <h1 className="display mt-3 text-4xl leading-[1.05] text-ink sm:text-5xl">
            Something went off-script.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            This part of the portfolio failed to render. The rest of the site is still
            here - try reloading, or head back to the homepage.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Reload page
            </button>
            <a href="/" className="btn-ghost">
              Back to home
            </a>
          </div>
          <details className="mt-8 rounded-xl border border-line bg-white/50 p-4 text-[11px] text-muted">
            <summary className="cursor-pointer uppercase tracking-[0.14em]">
              Technical detail
            </summary>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-[10px] leading-relaxed">
              {this.state.error.message}
            </pre>
          </details>
        </div>
      </div>
    );
  }
}
