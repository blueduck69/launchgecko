import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GeckoMark } from './Logo';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Compact, single-card LaunchGecko authentication shell. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="container page-body auth-page">
      <section className="auth-card panel" aria-labelledby="auth-title">
        <div className="auth-brand">
          <GeckoMark size={44} />
          <span className="auth-brand__word">LaunchGecko</span>
        </div>
        <h1 id="auth-title" className="auth-title">
          {title}
        </h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </section>

      <p className="auth-legal">
        By continuing, you agree to the LaunchGecko <Link to="/terms">Terms</Link> and{' '}
        <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </div>
  );
}
