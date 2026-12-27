import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, LogOut, Save, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ApiRequestError, founderFromAccount, formatJoined } from '../lib/api';
import { AuthGate } from '../components/AuthGate';
import { PageLoader } from '../components/StateViews';
import { PageHeader, SectionHeading } from '../components/Feedback';
import { Avatar } from '../components/Avatar';
import { ProductCard } from '../components/ProductCard';

const USERNAME_PATTERN = /^[a-z][a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])?$/;

export function ProfilePage() {
  const { user, loading, updateProfile, signOut } = useAuth();
  const { allProducts, showToast } = useApp();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    setUsername(user.username ?? '');
    setDisplayName(user.displayName ?? '');
    setBio(user.bio ?? '');
    setLocation(user.location ?? '');
    setWebsite(user.website ?? '');
    setUsernameError('');
    setFormError('');
  }, [user]);

  if (loading) {
    return (
      <div className="container page-body">
        <PageLoader label="Loading your profile…" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <PageHeader
          eyebrow="Your account"
          title="Your LaunchGecko profile."
          description="Log in to see your account and add optional profile details."
          accent="cobalt"
        />
        <div className="container page-body">
          <AuthGate
            title="Log in to view your profile"
            message="Your LaunchGecko profile is linked to your account. Sign in to edit it or see your launches."
            returnTo="/profile"
          />
        </div>
      </>
    );
  }

  const founder = founderFromAccount(user);
  const launches = allProducts.filter((product) => product.founderId === `db:${user.id}`);
  const usernameValue = username.trim().toLowerCase();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    setFormError('');
    setUsernameError('');

    if (usernameValue) {
      if (!USERNAME_PATTERN.test(usernameValue)) {
        setUsernameError('Use 3–24 lowercase letters, numbers or hyphens. Start with a letter and end with a letter or number.');
        document.getElementById('profile-username')?.focus();
        return;
      }
    } else if (user.username) {
      setUsernameError('A username cannot be removed after your public profile exists.');
      document.getElementById('profile-username')?.focus();
      return;
    }

    const trimmedWebsite = website.trim();
    if (trimmedWebsite && !/^https?:\/\/[^\s]+$/i.test(trimmedWebsite)) {
      setFormError('Website must be a full http:// or https:// link.');
      document.getElementById('profile-website')?.focus();
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        ...(usernameValue ? { username: usernameValue } : {}),
        displayName: displayName.trim() || null,
        bio: bio.trim() || null,
        location: location.trim() || null,
        website: trimmedWebsite || null,
      });
      setSaved(true);
      showToast('Profile saved');
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.code === 'invalid_username' || error.code === 'username_taken') setUsernameError(error.message);
        else setFormError(error.message);
      } else {
        setFormError('Could not save your profile. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title="Your profile."
        description="Add details only if you want to — none of this was required at sign-up."
        accent="cobalt"
      >
        <div className="head-stats">
          <span className="head-stat">
            <strong>{launches.length}</strong> {launches.length === 1 ? 'launch' : 'launches'}
          </span>
          <span className="head-stat">
            <strong>{user.username ? `@${user.username}` : 'No username yet'}</strong>
          </span>
          <span className="head-stat">
            Member since <strong>{formatJoined(user.createdAt)}</strong>
          </span>
        </div>
      </PageHeader>

      <div className="container page-body account-layout">
        <section className="panel account-card" aria-labelledby="account-form-heading">
          <div className="account-card__head">
            <div>
              <p className="eyebrow">Optional details</p>
              <h2 id="account-form-heading">Complete your profile</h2>
            </div>
            {saved && (
              <span className="account-saved" role="status">
                <CheckCircle2 size={16} strokeWidth={2.6} aria-hidden="true" />
                Saved
              </span>
            )}
          </div>

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="profile-username" className="field-label">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                className="input"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value.toLowerCase());
                  setUsernameError('');
                  setSaved(false);
                }}
                placeholder="yourname"
                maxLength={24}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(usernameError)}
                aria-describedby={usernameError ? 'profile-username-error' : 'profile-username-hint'}
              />
              {usernameError ? (
                <p id="profile-username-error" className="field-error" role="alert">
                  {usernameError}
                </p>
              ) : (
                <p id="profile-username-hint" className="field-hint">
                  {user.username
                    ? 'This is your public founder link. Changing it changes the link.'
                    : 'Pick one to create your public founder profile. You can also do this when you submit a product.'}
                </p>
              )}
              {usernameValue && (
                <p className="field-hint">
                  Public link: <strong>/founders/{usernameValue}</strong>
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="profile-display-name" className="field-label">
                Display name
              </label>
              <input
                id="profile-display-name"
                type="text"
                className="input"
                value={displayName}
                onChange={(event) => {
                  setDisplayName(event.target.value);
                  setSaved(false);
                }}
                placeholder="How your name appears on launches"
                maxLength={60}
                autoComplete="name"
              />
              <p className="field-hint">Optional. Defaults to your @username.</p>
            </div>

            <div className="field">
              <label htmlFor="profile-bio" className="field-label">
                Short bio
              </label>
              <textarea
                id="profile-bio"
                className="textarea"
                rows={4}
                value={bio}
                onChange={(event) => {
                  setBio(event.target.value);
                  setSaved(false);
                }}
                placeholder="What are you building, and who is it for?"
                maxLength={300}
              />
              <p className="field-hint">Optional. {bio.length}/300 characters.</p>
            </div>

            <div className="field">
              <label htmlFor="profile-location" className="field-label">
                Location
              </label>
              <input
                id="profile-location"
                type="text"
                className="input"
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  setSaved(false);
                }}
                placeholder="City, country"
                maxLength={80}
                autoComplete="address-level2"
              />
            </div>

            <div className="field">
              <label htmlFor="profile-website" className="field-label">
                Website
              </label>
              <input
                id="profile-website"
                type="url"
                className="input"
                value={website}
                onChange={(event) => {
                  setWebsite(event.target.value);
                  setSaved(false);
                }}
                placeholder="https://"
                maxLength={200}
                inputMode="url"
                autoComplete="url"
              />
            </div>

            {formError && (
              <p className="field-error account-error" role="alert">
                {formError}
              </p>
            )}

            <div className="account-actions">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                <Save size={17} strokeWidth={2.5} aria-hidden="true" />
                {saving ? 'Saving…' : 'Save profile'}
              </button>
              {user.username && (
                <Link to={`/founders/${user.username}`} className="btn btn--ghost">
                  View public profile
                  <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
                </Link>
              )}
            </div>
          </form>
        </section>

        <aside className="account-side" aria-label="Account details">
          <section className="panel side-card account-summary">
            <div className="account-summary__head">
              <Avatar founder={founder} size="lg" />
              <div>
                <strong>{founder.name}</strong>
                <span>{user.username ? `@${user.username}` : 'No username yet'}</span>
              </div>
            </div>
            <dl className="account-facts">
              <div>
                <dt>Email</dt>
                <dd>{user.email || 'Not shared by your sign-in provider'}</dd>
              </div>
              <div>
                <dt>Sign-in</dt>
                <dd>Email and password, or a social account</dd>
              </div>
              <div>
                <dt>User ID</dt>
                <dd className="account-id">{user.id}</dd>
              </div>
            </dl>
            <p className="side-note">
              Your profile was created automatically on your first sign-in. Only your email and account ID were needed.
            </p>
            <button type="button" className="btn btn--ghost btn--full" onClick={() => void signOut()}>
              <LogOut size={17} strokeWidth={2.4} aria-hidden="true" />
              Sign out
            </button>
          </section>

          <section className="panel side-card side-card--yellow">
            <h2 className="side-card-title">
              <UserRound size={19} strokeWidth={2.5} aria-hidden="true" />
              You are in control
            </h2>
            <p>
              Nothing on this page is required to browse, upvote or comment. Add a username when you want a public
              founder page, or when you submit your first product.
            </p>
          </section>
        </aside>
      </div>

      {launches.length > 0 && (
        <div className="container account-launches">
          <SectionHeading
            eyebrow="Your launches"
            title="Products you have submitted"
            action={<span className="count-pill">{launches.length} {launches.length === 1 ? 'product' : 'products'}</span>}
          />
          <div className="featured-grid">
            {launches.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
