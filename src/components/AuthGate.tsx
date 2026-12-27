import { Link } from 'react-router-dom';
import { ArrowRight, LockKeyhole, type LucideIcon } from 'lucide-react';
import { loginPath, signupPath } from '../context/AuthContext';

interface AuthGateProps {
  title: string;
  message: string;
  returnTo: string;
  icon?: LucideIcon;
  compact?: boolean;
}

/** Shown in place of a protected page or form. Browsing stays open to everyone. */
export function AuthGate({ title, message, returnTo, icon: Icon = LockKeyhole, compact = false }: AuthGateProps) {
  return (
    <section className={compact ? 'auth-gate auth-gate--compact panel' : 'auth-gate panel'} aria-labelledby="auth-gate-title">
      <span className="auth-gate__icon" aria-hidden="true">
        <Icon size={compact ? 22 : 28} strokeWidth={2.3} />
      </span>
      <div className="auth-gate__copy">
        {!compact && <p className="eyebrow">LaunchGecko account</p>}
        <h2 id="auth-gate-title">{title}</h2>
        <p>{message}</p>
      </div>
      <div className="auth-gate__actions">
        <Link to={loginPath(returnTo)} className="btn btn--primary">
          Log in
          <ArrowRight size={17} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <Link to={signupPath(returnTo)} className="btn btn--ghost">
          Create an account
        </Link>
      </div>
    </section>
  );
}
