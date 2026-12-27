import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Github, Mail, ShieldCheck } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { PageLoader } from '../components/StateViews';
import { useAuth, loginPath, signupPath, safeReturnTo } from '../context/AuthContext';
import { authClient } from '../lib/auth-client';
import { fetchAuthConfig, type AuthConfig } from '../lib/auth-config';

interface AuthPageProps {
  mode: 'login' | 'signup';
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

type Busy = 'email' | 'google' | 'github' | 'resend' | null;

function messageForError(error: { status?: number; code?: string; message?: string } | null, fallback: string): string {
  if (!error) return fallback;
  const status = error.status ?? 0;
  if (error.code === 'EMAIL_NOT_VERIFIED' || status === 403) {
    return 'Verify your email before you log in. Check your inbox for the link.';
  }
  if (status === 401) return 'Email or password is incorrect.';
  if (status === 429) return 'Too many attempts. Wait a minute and try again.';
  if (status === 0) return 'Could not reach LaunchGecko. Check your connection and try again.';
  if (typeof error.message === 'string' && error.message.trim()) return error.message;
  return fallback;
}

function needsEmailVerification(error: { status?: number; code?: string } | null): boolean {
  return Boolean(error && (error.code === 'EMAIL_NOT_VERIFIED' || error.status === 403));
}

export function AuthPage({ mode }: AuthPageProps) {
  const { user, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get('returnTo'));

  const isSignup = mode === 'signup';
  const [config, setConfig] = useState<AuthConfig | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchAuthConfig().then((result) => {
      if (!cancelled) setConfig(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setEmail('');
    setPassword('');
    setBusy(null);
    setError('');
    setInfo('');
    setSentTo(null);
    setNeedsVerification(false);
  }, [mode]);

  useEffect(() => {
    const verified = searchParams.get('verified');
    const linkError = searchParams.get('error');
    if (verified) setInfo('Your email is verified. Welcome to LaunchGecko.');
    if (linkError) {
      setError(
        linkError === 'invalid_token'
          ? 'That link is invalid or has expired. Request a new one and try again.'
          : 'Sign-in was cancelled or could not be completed. Please try again.',
      );
    }
  }, [searchParams]);

  if (loading) {
    return (
      <div className="container page-body">
        <PageLoader label="Checking your session…" />
      </div>
    );
  }

  if (user) return <Navigate to={returnTo} replace />;

  const switchTo = isSignup ? loginPath(returnTo) : signupPath(returnTo);
  const switchLabel = isSignup ? 'Already have an account? Log in' : 'New to LaunchGecko? Create an account';

  const validate = (): boolean => {
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      document.getElementById('auth-email')?.focus();
      return false;
    }
    if (password.length < 8) {
      setError('Password must have at least 8 characters.');
      document.getElementById('auth-password')?.focus();
      return false;
    }
    if (password.length > 128) {
      setError('Password must have 128 characters or fewer.');
      document.getElementById('auth-password')?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setInfo('');
    setNeedsVerification(false);
    if (busy !== null) return;
    if (!validate()) return;

    const trimmed = email.trim().toLowerCase();
    setBusy('email');
    try {
      if (isSignup) {
        const { error: signUpError } = await authClient.signUp.email({
          email: trimmed,
          password,
          name: 'LaunchGecko member',
          callbackURL: '/login?verified=1',
        });
        if (signUpError) {
          setError(messageForError(signUpError, 'Could not create your account. Please try again.'));
          return;
        }
        setPassword('');
        setSentTo(trimmed);
      } else {
        const { error: signInError } = await authClient.signIn.email({
          email: trimmed,
          password,
        });
        if (signInError) {
          setNeedsVerification(needsEmailVerification(signInError));
          setError(messageForError(signInError, 'Could not log you in. Please try again.'));
          return;
        }
        await refresh();
        navigate(returnTo, { replace: true });
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  const handleSocial = async (provider: 'google' | 'github') => {
    if (busy !== null || !config?.[provider]) return;
    setError('');
    setInfo('');
    setBusy(provider);
    try {
      const { error: socialError } = await authClient.signIn.social({
        provider,
        callbackURL: returnTo,
        errorCallbackURL: `${isSignup ? '/signup' : '/login'}${returnTo === '/' ? '' : `?returnTo=${encodeURIComponent(returnTo)}`}`,
      });
      if (socialError) {
        setError(messageForError(socialError, `Could not start ${provider === 'google' ? 'Google' : 'GitHub'} sign-in.`));
        setBusy(null);
      }
    } catch {
      setError('Could not start sign-in. Please try again.');
      setBusy(null);
    }
  };

  const resendVerification = async (target: string) => {
    if (busy !== null) return;
    setError('');
    setInfo('');
    setBusy('resend');
    try {
      const { error: resendError } = await authClient.sendVerificationEmail({
        email: target,
        callbackURL: '/login?verified=1',
      });
      if (resendError) {
        setError(messageForError(resendError, 'Could not send the email. Please try again.'));
      } else {
        setInfo(`A new verification link was sent to ${target}.`);
      }
    } catch {
      setError('Could not send the email. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  const googleReady = Boolean(config?.google);
  const githubReady = Boolean(config?.github);
  const emailConfigured = config?.emailDelivery !== false;

  return (
    <AuthLayout
      title="Welcome to LaunchGecko"
      subtitle={
        isSignup
          ? 'Create your account. All you need is an email and a password.'
          : 'Log in to launch products, join discussions and save favourites.'
      }
    >
      {sentTo ? (
        <div className="auth-success" role="status">
          <span className="auth-success__icon" aria-hidden="true">
            <Mail size={24} strokeWidth={2.4} />
          </span>
          <h2>Check your inbox</h2>
          <p>
            We sent a verification link to <strong>{sentTo}</strong>. Open the link to finish creating your account.
          </p>
          {!emailConfigured && (
            <p className="auth-notice">
              Email delivery is not set up on this site yet. The message will not arrive until an email key is added.
            </p>
          )}
          {info && (
            <p className="auth-alert auth-alert--success" role="status">
              {info}
            </p>
          )}
          {error && (
            <p className="auth-alert auth-alert--error" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            className="btn btn--ghost btn--full"
            onClick={() => void resendVerification(sentTo)}
            disabled={busy !== null}
          >
            {busy === 'resend' ? 'Sending…' : 'Resend verification email'}
          </button>
          <p className="auth-switch">
            <Link to={loginPath(returnTo)}>Back to log in</Link>
          </p>
        </div>
      ) : (
        <>
          <div className="auth-methods">
            <button
              type="button"
              className="auth-method"
              onClick={() => void handleSocial('google')}
              disabled={busy !== null || !googleReady}
              title={googleReady ? undefined : 'Google sign-in is not set up on this site yet.'}
            >
              <span className="auth-method__icon">
                <GoogleMark />
              </span>
              {busy === 'google' ? 'Opening Google…' : 'Continue with Google'}
            </button>
            <button
              type="button"
              className="auth-method"
              onClick={() => void handleSocial('github')}
              disabled={busy !== null || !githubReady}
              title={githubReady ? undefined : 'GitHub sign-in is not set up on this site yet.'}
            >
              <span className="auth-method__icon">
                <Github size={18} strokeWidth={2.3} aria-hidden="true" />
              </span>
              {busy === 'github' ? 'Opening GitHub…' : 'Continue with GitHub'}
            </button>
          </div>

          <div className="auth-divider" aria-hidden="true">
            <span>or</span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="auth-email" className="field-label">
                Email
              </label>
              <input
                id="auth-email"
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
                disabled={busy !== null}
              />
            </div>

            <div className="field">
              <div className="field__top">
                <label htmlFor="auth-password" className="field-label">
                  Password
                </label>
                {!isSignup && (
                  <Link to="/forgot-password" className="auth-inline-link">
                    Forgot password?
                  </Link>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                className="input"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError('');
                }}
                placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength={8}
                maxLength={128}
                required
                disabled={busy !== null}
              />
              {isSignup && <p className="field-hint">Use 8 or more characters.</p>}
            </div>

            {error && (
              <div className="auth-alert auth-alert--error" role="alert">
                <span>{error}</span>
                {needsVerification && (
                  <button
                    type="button"
                    className="auth-inline-link auth-alert__action"
                    onClick={() => void resendVerification(email.trim().toLowerCase())}
                    disabled={busy !== null}
                  >
                    {busy === 'resend' ? 'Sending…' : 'Resend verification email'}
                  </button>
                )}
              </div>
            )}
            {info && (
              <p className="auth-alert auth-alert--success" role="status">
                {info}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--full auth-submit" disabled={busy !== null}>
              {busy === 'email' ? (isSignup ? 'Creating account…' : 'Logging in…') : isSignup ? 'Create account' : 'Log in'}
              {busy === null && <ArrowRight size={17} strokeWidth={2.6} aria-hidden="true" />}
            </button>
          </form>

          <p className="auth-switch">
            <Link to={switchTo}>{switchLabel}</Link>
          </p>

          <p className="auth-secure">
            <ShieldCheck size={15} strokeWidth={2.5} aria-hidden="true" />
            Your password is stored securely. Nobody at LaunchGecko can see it.
          </p>
        </>
      )}
    </AuthLayout>
  );
}
