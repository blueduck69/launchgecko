import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { loginPath } from '../context/AuthContext';
import { authClient } from '../lib/auth-client';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      document.getElementById('forgot-email')?.focus();
      return;
    }
    setBusy(true);
    try {
      const { error: requestError } = await authClient.requestPasswordReset({
        email: trimmed,
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (requestError) {
        setError(requestError.message || 'Could not send the reset email. Please try again.');
        return;
      }
      setSentTo(trimmed);
    } catch {
      setError('Could not send the reset email. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we will send you a link to choose a new password."
    >
      {sentTo ? (
        <div className="auth-success" role="status">
          <span className="auth-success__icon" aria-hidden="true">
            <Mail size={24} strokeWidth={2.4} />
          </span>
          <h2>Check your inbox</h2>
          <p>
            If an account exists for <strong>{sentTo}</strong>, we sent a password reset link. The link expires in one
            hour.
          </p>
          <p className="auth-switch">
            <Link to={loginPath()}>Back to log in</Link>
          </p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="forgot-email" className="field-label">
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              className="input"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError('');
              }}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              required
              disabled={busy}
            />
          </div>

          {error && (
            <p className="auth-alert auth-alert--error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--primary btn--full auth-submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>

          <p className="auth-switch">
            <Link to={loginPath()}>Back to log in</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
