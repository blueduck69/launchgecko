import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { loginPath } from '../context/AuthContext';
import { authClient } from '../lib/auth-client';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const linkError = searchParams.get('error');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const invalidLink = !token || Boolean(linkError);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!token) return;
    if (password.length < 8) {
      setError('Password must have at least 8 characters.');
      document.getElementById('reset-password')?.focus();
      return;
    }
    if (password.length > 128) {
      setError('Password must have 128 characters or fewer.');
      document.getElementById('reset-password')?.focus();
      return;
    }
    if (password !== confirm) {
      setError('The passwords do not match.');
      document.getElementById('reset-confirm')?.focus();
      return;
    }
    setBusy(true);
    try {
      const { error: resetError } = await authClient.resetPassword({ newPassword: password, token });
      if (resetError) {
        setError(
          resetError.status === 400
            ? 'That reset link is invalid or has expired. Request a new one.'
            : resetError.message || 'Could not reset your password. Please try again.',
        );
        return;
      }
      setDone(true);
      setPassword('');
      setConfirm('');
    } catch {
      setError('Could not reset your password. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Choose a new password">
        <div className="auth-success" role="status">
          <span className="auth-success__icon" aria-hidden="true">
            <CheckCircle2 size={24} strokeWidth={2.4} />
          </span>
          <h2>Password updated</h2>
          <p>Your password is changed. Log in with your new password.</p>
          <Link to={loginPath()} className="btn btn--primary btn--full">
            Log in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (invalidLink) {
    return (
      <AuthLayout title="Choose a new password">
        <p className="auth-alert auth-alert--error" role="alert">
          That reset link is invalid or has expired. Request a new one.
        </p>
        <p className="auth-switch">
          <Link to="/forgot-password">Request a new reset link</Link>
        </p>
        <p className="auth-switch">
          <Link to={loginPath()}>Back to log in</Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Enter a new password for your LaunchGecko account.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="reset-password" className="field-label">
            New password
          </label>
          <input
            id="reset-password"
            type="password"
            className="input"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError('');
            }}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            disabled={busy}
          />
          <p className="field-hint">Use 8 or more characters.</p>
        </div>
        <div className="field">
          <label htmlFor="reset-confirm" className="field-label">
            Confirm new password
          </label>
          <input
            id="reset-confirm"
            type="password"
            className="input"
            value={confirm}
            onChange={(event) => {
              setConfirm(event.target.value);
              if (error) setError('');
            }}
            placeholder="Type it again"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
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
          {busy ? 'Saving…' : 'Save new password'}
        </button>

        <p className="auth-switch">
          <Link to={loginPath()}>Back to log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
