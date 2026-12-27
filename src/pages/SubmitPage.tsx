import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Plus,
  Rocket,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ApiRequestError, founderFromAccount } from '../lib/api';
import { CATEGORIES, ICON_TONES, type Category, type Product } from '../data/products';
import { readStorage, writeStorage } from '../lib/storage';
import { classNames } from '../lib/format';
import { PageHeader } from '../components/Feedback';
import { AuthGate } from '../components/AuthGate';
import { PageLoader } from '../components/StateViews';
import { ProductCard } from '../components/ProductCard';
import { ProductIcon } from '../components/ProductIcon';

const GLYPH_OPTIONS = [
  { glyph: 'Sparkles', label: 'Sparkles' },
  { glyph: 'Rocket', label: 'Rocket' },
  { glyph: 'PenTool', label: 'Pen' },
  { glyph: 'Layers', label: 'Layers' },
  { glyph: 'Blocks', label: 'Blocks' },
  { glyph: 'BarChart3', label: 'Charts' },
  { glyph: 'Bot', label: 'Bot' },
  { glyph: 'Camera', label: 'Camera' },
  { glyph: 'NotebookPen', label: 'Notebook' },
  { glyph: 'MessageSquareText', label: 'Chat' },
] as const;

const TONE_LABELS = ['Cobalt', 'Ink', 'Sunshine', 'Tangerine', 'Lime', 'Peach', 'Periwinkle', 'Forest', 'Lilac', 'Sky'];
const DRAFT_KEY = 'lg-submit-draft-v1';
const USERNAME_PATTERN = /^[a-z][a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])?$/;

interface FormValues {
  name: string;
  tagline: string;
  description: string;
  category: Category | '';
  glyph: string;
  tone: number;
}

type FieldName = 'name' | 'tagline' | 'description' | 'category';

const EMPTY_FORM: FormValues = {
  name: '',
  tagline: '',
  description: '',
  category: '',
  glyph: 'Sparkles',
  tone: 0,
};

const STEPS = [
  {
    number: '01',
    title: 'Describe what you built',
    text: 'A clear name, a sharp one-line tagline and a short description are enough to get started.',
  },
  {
    number: '02',
    title: 'Pick the right category',
    text: 'Choose the category where curious builders are most likely to look. You can change it later.',
  },
  {
    number: '03',
    title: 'Collect feedback and grow',
    text: 'Your page gets a discussion thread, upvotes and a place in the catalog. Ship updates as you go.',
  },
];

export function SubmitPage() {
  const { addProduct, showToast } = useApp();
  const { user, loading: authLoading, updateProfile } = useAuth();
  const [values, setValues] = useState<FormValues>(() => ({
    ...EMPTY_FORM,
    ...readStorage<Partial<FormValues>>(DRAFT_KEY, {}),
  }));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Product | null>(null);
  const [usernameValue, setUsernameValue] = useState(user?.username ?? '');
  const [usernameError, setUsernameError] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);

  useEffect(() => {
    if (user?.username) setUsernameValue(user.username);
  }, [user?.username]);

  useEffect(() => {
    if (!created) writeStorage(DRAFT_KEY, values);
  }, [values, created]);

  const previewProduct = useMemo<Product>(
    () => ({
      id: 'preview',
      slug: 'preview',
      name: values.name.trim() || 'Your product name',
      tagline: values.tagline.trim() || 'A short, clear line about what it does',
      description:
        values.description.trim() || 'Your description will appear here. Tell people who it is for and what gets easier.',
      category: (values.category || 'Productivity') as Category,
      founderId: user ? `db:${user.id}` : 'preview',
      founder: user ? founderFromAccount(user) : undefined,
      featured: false,
      votes: 0,
      comments: 0,
      launchDate: new Date().toISOString(),
      daysAgo: 0,
      weeklyGrowth: 0,
      glyph: values.glyph,
      tone: values.tone,
      isUserProduct: Boolean(user),
    }),
    [values, user],
  );

  const updateField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setFormError('');
  };

  const validate = (): Partial<Record<FieldName, string>> => {
    const next: Partial<Record<FieldName, string>> = {};
    const name = values.name.trim();
    const tagline = values.tagline.trim();
    const description = values.description.trim();

    if (name.length < 2) next.name = 'Add a product name (at least 2 characters).';
    else if (name.length > 40) next.name = 'Keep the name under 40 characters.';

    if (tagline.length < 8) next.tagline = 'Write a tagline of at least 8 characters.';
    else if (tagline.length > 70) next.tagline = 'Keep the tagline under 70 characters.';

    if (description.length < 30) next.description = 'Add a bit more detail (at least 30 characters).';
    else if (description.length > 280) next.description = 'Keep the description under 280 characters.';

    if (!values.category) next.category = 'Pick the category that fits best.';
    return next;
  };

  const saveUsername = async () => {
    const username = usernameValue.trim().toLowerCase();
    setUsernameError('');
    if (!USERNAME_PATTERN.test(username)) {
      setUsernameError('Use 3–24 lowercase letters, numbers or hyphens. Start with a letter and end with a letter or number.');
      document.getElementById('submit-username')?.focus();
      return;
    }
    setSavingUsername(true);
    try {
      await updateProfile({ username });
      setUsernameValue(username);
      showToast(`@${username} is your founder username`);
    } catch (error) {
      if (error instanceof ApiRequestError) setUsernameError(error.message);
      else setUsernameError('Could not save that username. Please try again.');
    } finally {
      setSavingUsername(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstField = Object.keys(nextErrors)[0];
      document.getElementById(`submit-${firstField}`)?.focus();
      return;
    }
    if (!user) return;
    if (!user.username) {
      setUsernameError('Choose a username before you publish your first product.');
      document.getElementById('submit-username')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const product = await addProduct({
        name: values.name,
        tagline: values.tagline,
        description: values.description,
        category: values.category as Category,
        glyph: values.glyph,
        tone: values.tone,
      });
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // The draft is not critical.
      }
      setCreated(product);
      showToast(`${product.name} is live on LaunchGecko`);
      window.setTimeout(() => {
        document.getElementById('submit-success')?.scrollIntoView({ block: 'start' });
      }, 0);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.code === 'username_required') {
          setUsernameError(error.message);
          document.getElementById('submit-username')?.focus();
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError('Could not publish your product. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitAnother = () => {
    setCreated(null);
    setValues(EMPTY_FORM);
    setErrors({});
    setFormError('');
  };

  if (authLoading) {
    return (
      <div className="container page-body">
        <PageLoader label="Checking your session…" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <PageHeader
          eyebrow="Launch day starts here"
          title="Launch your product to the gecko crowd."
          description="Share what you built, who it helps and why it matters. Sign in to publish; browsing and exploring never need an account."
          accent="cobalt"
        >
          <div className="head-stats">
            <span className="head-stat">
              <strong>Free</strong> to launch
            </span>
            <span className="head-stat">
              <strong>109</strong> demo products already inside
            </span>
            <span className="head-stat">
              <strong>2 min</strong> to publish
            </span>
          </div>
        </PageHeader>

        <div className="container page-body submit-layout submit-layout--gated">
          <AuthGate
            title="Log in to submit your product"
            message="Publishing is a protected action. Log in or create a LaunchGecko account, then come straight back to this page. Your draft stays in this browser."
            returnTo="/submit"
          />
          <aside className="submit-side" aria-label="Launch help">
            <section className="panel side-card side-card--yellow">
              <h2 className="side-card-title">
                <Lightbulb size={19} strokeWidth={2.5} aria-hidden="true" />
                Why sign in?
              </h2>
              <ul className="tips-list">
                <li>Your launch is linked to your LaunchGecko account, not just this browser.</li>
                <li>You only choose a username when you publish your first product.</li>
                <li>No full name, photo or bio is needed to start.</li>
              </ul>
            </section>
          </aside>
        </div>
      </>
    );
  }

  if (created) {
    return (
      <>
        <PageHeader
          eyebrow="Launch submitted"
          title="You are live, founder."
          description="Your product is now in the LaunchGecko catalog. Upvotes, comments and bookmarks work in this browser."
          accent="cobalt"
        />
        <div className="container page-body" id="submit-success">
          <div className="submit-success panel" role="status">
            <div className="submit-success__intro">
              <span className="success-badge" aria-hidden="true">
                <CheckCircle2 size={34} strokeWidth={2.4} />
              </span>
              <div>
                <p className="eyebrow">Published to LaunchGecko</p>
                <h2>{created.name} is ready for its first visitors.</h2>
                <p>
                  It appears in All Products on the home page and in Explore. Your listing is linked to your founder
                  profile{user.username ? ` (@${user.username})` : ''}.
                </p>
              </div>
            </div>

            <div className="submit-success__grid">
              <div className="submit-success__preview">
                <p className="detail-highlights__label">Your new listing</p>
                <ProductCard product={created} variant="featured" />
              </div>
              <div className="submit-success__next">
                <h3>What to do next</h3>
                <ol className="success-steps">
                  <li>Upvote your own listing and bookmark it for later.</li>
                  <li>Leave a first comment to tell people why you built it.</li>
                  <li>Share your listing with other founders in the community.</li>
                </ol>
                <div className="submit-success__actions">
                  <Link to={`/products/${created.slug}`} className="btn btn--primary">
                    View product page
                    <ArrowRight size={17} strokeWidth={2.6} aria-hidden="true" />
                  </Link>
                  {user.username && (
                    <Link to={`/founders/${user.username}`} className="btn btn--ghost">
                      View founder profile
                    </Link>
                  )}
                  <button type="button" className="text-button" onClick={submitAnother}>
                    <Plus size={15} strokeWidth={2.8} aria-hidden="true" />
                    Submit another product
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const usernamePreview = usernameValue.trim().toLowerCase();

  return (
    <>
      <PageHeader
        eyebrow="Launch day starts here"
        title="Launch your product to the gecko crowd."
        description="Share what you built, who it helps and why it matters. Sign in to launch. No payment needed."
        accent="cobalt"
      >
        <div className="head-stats">
          <span className="head-stat">
            <strong>Free</strong> to launch
          </span>
          <span className="head-stat">
            <strong>109</strong> demo products already inside
          </span>
          <span className="head-stat">
            <strong>2 min</strong> to publish
          </span>
        </div>
      </PageHeader>

      <div className="container page-body submit-layout">
        <section className="panel submit-form-card" aria-labelledby="submit-form-heading">
          <div className="submit-form-card__head">
            <div>
              <p className="eyebrow">Product details</p>
              <h2 id="submit-form-heading">Tell us about your launch</h2>
            </div>
            <span className="submit-identity__set">
              <UserRound size={15} strokeWidth={2.5} aria-hidden="true" />
              Signed in as {user.displayName?.trim() || user.email || 'you'}
            </span>
          </div>

          {user.username ? (
            <p className="submit-identity">
              Publishing as <strong>{founderFromAccount(user).name}</strong> ·{' '}
              <Link to={`/founders/${user.username}`} className="inline-link">
                @{user.username}
              </Link>{' '}
              ·{' '}
              <Link to="/profile" className="inline-link">
                Edit profile
              </Link>
            </p>
          ) : (
            <div className="username-prompt">
              <div className="username-prompt__copy">
                <p className="eyebrow">One small step</p>
                <h3>Pick your founder username</h3>
                <p>
                  You only choose this once, before your first launch. It gives your public founder profile a home.
                </p>
              </div>
              <div className="username-row">
                <span className="username-prefix" aria-hidden="true">
                  @
                </span>
                <input
                  id="submit-username"
                  type="text"
                  className="input username-input"
                  value={usernameValue}
                  onChange={(event) => {
                    setUsernameValue(event.target.value.toLowerCase());
                    setUsernameError('');
                  }}
                  placeholder="yourname"
                  maxLength={24}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(usernameError)}
                  aria-describedby={usernameError ? 'submit-username-error' : 'submit-username-hint'}
                />
                <button
                  type="button"
                  className="btn btn--dark"
                  onClick={saveUsername}
                  disabled={savingUsername || usernamePreview === (user.username ?? '')}
                >
                  {savingUsername ? 'Saving…' : 'Save username'}
                </button>
              </div>
              {usernameError ? (
                <p id="submit-username-error" className="field-error" role="alert">
                  {usernameError}
                </p>
              ) : (
                <p id="submit-username-hint" className="field-hint">
                  Use 3–24 lowercase letters, numbers or hyphens. Public link:{' '}
                  <strong>/founders/{usernamePreview || 'yourname'}</strong>
                </p>
              )}
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <div className="field__top">
                <label htmlFor="submit-name" className="field-label">
                  Product name <span aria-hidden="true">*</span>
                </label>
                <span className="field-count">{values.name.length}/40</span>
              </div>
              <input
                id="submit-name"
                type="text"
                className="input"
                value={values.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="e.g. QuietQueue"
                maxLength={60}
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'submit-name-error' : undefined}
              />
              {errors.name && (
                <p id="submit-name-error" className="field-error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <div className="field__top">
                <label htmlFor="submit-tagline" className="field-label">
                  Tagline <span aria-hidden="true">*</span>
                </label>
                <span className={classNames('field-count', values.tagline.length > 70 && 'is-over')}>
                  {values.tagline.length}/70
                </span>
              </div>
              <input
                id="submit-tagline"
                type="text"
                className="input"
                value={values.tagline}
                onChange={(event) => updateField('tagline', event.target.value)}
                placeholder="One clear line about what it does"
                maxLength={100}
                autoComplete="off"
                aria-invalid={Boolean(errors.tagline)}
                aria-describedby={errors.tagline ? 'submit-tagline-error' : 'submit-tagline-hint'}
              />
              <p id="submit-tagline-hint" className="field-hint">
                Finish this sentence: “It helps you …”
              </p>
              {errors.tagline && (
                <p id="submit-tagline-error" className="field-error" role="alert">
                  {errors.tagline}
                </p>
              )}
            </div>

            <div className="field">
              <div className="field__top">
                <label htmlFor="submit-description" className="field-label">
                  Short description <span aria-hidden="true">*</span>
                </label>
                <span className={classNames('field-count', values.description.length > 280 && 'is-over')}>
                  {values.description.length}/280
                </span>
              </div>
              <textarea
                id="submit-description"
                className="textarea"
                rows={5}
                value={values.description}
                onChange={(event) => updateField('description', event.target.value)}
                placeholder="Who is it for? What becomes easier? What makes it different?"
                maxLength={400}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'submit-description-error' : 'submit-description-hint'}
              />
              <p id="submit-description-hint" className="field-hint">
                Two or three plain sentences work best. Avoid jargon and buzzwords.
              </p>
              {errors.description && (
                <p id="submit-description-error" className="field-error" role="alert">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="submit-category" className="field-label">
                Category <span aria-hidden="true">*</span>
              </label>
              <span className="select-wrap select-wrap--full">
                <select
                  id="submit-category"
                  className="select"
                  value={values.category}
                  onChange={(event) => updateField('category', event.target.value as Category | '')}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? 'submit-category-error' : undefined}
                >
                  <option value="">Choose a category</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <span className="select-wrap__chevron" aria-hidden="true">
                  ▾
                </span>
              </span>
              {errors.category && (
                <p id="submit-category-error" className="field-error" role="alert">
                  {errors.category}
                </p>
              )}
            </div>

            <fieldset className="field icon-picker">
              <legend className="field-label">Pick an icon</legend>
              <div className="icon-picker__glyphs" role="group" aria-label="Icon symbol">
                {GLYPH_OPTIONS.map((option) => (
                  <button
                    key={option.glyph}
                    type="button"
                    className={classNames('glyph-option', values.glyph === option.glyph && 'is-active')}
                    aria-pressed={values.glyph === option.glyph}
                    aria-label={`${option.label} icon`}
                    title={option.label}
                    onClick={() => updateField('glyph', option.glyph)}
                  >
                    <ProductIcon glyph={option.glyph} tone={values.tone} size="sm" />
                  </button>
                ))}
              </div>

              <p className="field-label field-label--sub">Icon colour</p>
              <div className="icon-picker__tones" role="group" aria-label="Icon colour">
                {ICON_TONES.map((tone, index) => (
                  <button
                    key={TONE_LABELS[index]}
                    type="button"
                    className={classNames('tone-option', values.tone === index && 'is-active')}
                    style={{ backgroundColor: tone.bg, color: tone.fg }}
                    aria-pressed={values.tone === index}
                    aria-label={`${TONE_LABELS[index]} icon background`}
                    title={TONE_LABELS[index]}
                    onClick={() => updateField('tone', index)}
                  >
                    {values.tone === index && <CheckCircle2 size={17} strokeWidth={2.8} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="submit-preview">
              <p className="detail-highlights__label">Live card preview</p>
              <div className="submit-preview__inner">
                <ProductCard product={previewProduct} variant="featured" />
              </div>
              <p className="field-hint">
                This preview uses the real product card. Links and buttons are active once you publish.
              </p>
            </div>

            {formError && (
              <p className="field-error submit-form-error" role="alert">
                {formError}
              </p>
            )}

            <div className="submit-actions">
              <button type="submit" className="btn btn--primary btn--large" disabled={submitting}>
                <Rocket size={19} strokeWidth={2.5} aria-hidden="true" />
                {submitting ? 'Publishing…' : 'Publish product'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={submitAnother}>
                Clear form
              </button>
              <p className="submit-note">
                <ShieldCheck size={15} strokeWidth={2.4} aria-hidden="true" />
                Published with your LaunchGecko account. No payment needed.
              </p>
            </div>
          </form>
        </section>

        <aside className="submit-side" aria-label="Launch help">
          <section className="panel side-card" id="how-it-works">
            <p className="eyebrow">How launching works</p>
            <h2 className="side-card-title">From idea to launch page in three steps</h2>
            <ol className="steps-list">
              {STEPS.map((step) => (
                <li key={step.number}>
                  <span className="steps-list__number">{step.number}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="panel side-card side-card--yellow">
            <h2 className="side-card-title">
              <Lightbulb size={19} strokeWidth={2.5} aria-hidden="true" />
              A launch that gets replies
            </h2>
            <ul className="tips-list">
              <li>Lead with the problem, not the technology.</li>
              <li>Say who the product is for in the first sentence.</li>
              <li>Ask one specific question to invite useful feedback.</li>
              <li>Reply to every comment in the first 24 hours.</li>
            </ul>
            <Link to="/community" className="text-link">
              See how founders ask for feedback
              <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}
