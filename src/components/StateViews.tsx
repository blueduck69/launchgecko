import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export function PageLoader({ label = 'Loading page…' }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="container">
        <div className="skeleton skeleton--banner" />
        <div className="skeleton-grid">
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
        </div>
      </div>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LaunchGecko UI error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-page" role="alert">
          <div className="error-card">
            <span className="error-card__icon" aria-hidden="true">
              <AlertTriangle size={30} strokeWidth={2.3} />
            </span>
            <p className="eyebrow">Something broke</p>
            <h1>Something went sideways.</h1>
            <p>
              The page hit an unexpected error. Your upvotes, bookmarks and comments are still saved in this browser.
            </p>
            <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
              <RefreshCw size={17} strokeWidth={2.5} aria-hidden="true" />
              Reload LaunchGecko
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
