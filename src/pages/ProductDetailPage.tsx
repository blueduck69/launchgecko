import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  PackageSearch,
  Share2,
  Sparkles,
  Star,
  ThumbsUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getFounder } from '../data/founders';
import { shippedUpdates } from '../data/site';
import { getSeedComments } from '../data/discussion';
import {
  formatCompact,
  formatLaunchDate,
  productSorters,
  type Category,
  type Product,
} from '../data/products';
import { formatRelativeHours, timeAgoFromIso } from '../lib/format';
import { Avatar } from '../components/Avatar';
import { BookmarkButton, VoteButton } from '../components/VoteBookmark';
import { CategoryTag } from '../components/CategoryTag';
import { ProductIcon } from '../components/ProductIcon';
import { ProductCard } from '../components/ProductCard';
import { SectionHeading } from '../components/Feedback';
import { EmptyState } from '../components/Feedback';

const AUDIENCE_BY_CATEGORY: Record<Category, string> = {
  AI: 'makers who want AI to finish real work, not add another chat box',
  'Developer Tools': 'developers who would rather ship than fight their tooling',
  Productivity: 'busy people who want calmer, clearer workdays',
  Design: 'designers and founders who care how the details feel',
  Marketing: 'small teams who need to tell a clearer story',
  'No-Code': 'builders who want to launch without waiting on engineers',
  Fintech: 'independent people who want money tools with fewer headaches',
  Community: 'community hosts who want members to feel at home',
  Education: 'curious learners and the people who teach them',
  Health: 'people building gentle, realistic daily habits',
  Analytics: 'product teams who want answers, not another dashboard',
};

function ProductNotFound() {
  return (
    <div className="container page-body">
      <EmptyState
        icon={PackageSearch}
        title="We could not find that product"
        message="The listing may have moved, or the link may be incomplete. Explore the catalog to find something new."
        actionLabel="Explore all products"
        to="/explore"
      />
    </div>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { allProducts } = useApp();
  const product = allProducts.find((item) => item.slug === slug);

  if (!product) return <ProductNotFound />;
  return <ProductDetailView key={product.id} product={product} />;
}

function ProductDetailView({ product }: { product: Product }) {
  const {
    allProducts,
    addComment,
    getCommentCount,
    getVoteCount,
    getYourComments,
    showToast,
  } = useApp();

  const { user, requireAuth, pendingAction, clearPendingAction } = useAuth();
  const founder = product.founder ?? getFounder(product.founderId);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  const seedComments = useMemo(() => getSeedComments(product), [product]);
  const yourComments = getYourComments(product.id);
  const commentCount = getCommentCount(product);
  const voteCount = getVoteCount(product);

  useEffect(() => {
    if (!user || !pendingAction || pendingAction.type !== 'comment' || pendingAction.productId !== product.id) return;
    clearPendingAction();
    window.setTimeout(() => {
      document.getElementById('discussion')?.scrollIntoView({ block: 'start' });
      document.getElementById('comment-body')?.focus();
    }, 80);
  }, [user, pendingAction, product.id, clearPendingAction]);

  const makersOtherProducts = allProducts.filter(
    (item) => item.founderId === product.founderId && item.id !== product.id,
  ).length;

  const similar = useMemo(
    () =>
      productSorters.trending(
        'trending',
        allProducts.filter((item) => item.category === product.category && item.id !== product.id),
      ).slice(0, 3),
    [allProducts, product.category, product.id],
  );

  const timeline = useMemo(() => {
    const updates = shippedUpdates
      .filter((update) => update.productId === product.id)
      .map((update) => ({
        id: update.id,
        version: update.version,
        description: update.description,
        hoursAgo: update.hoursAgo,
      }));

    const launch = {
      id: `${product.id}_launch`,
      version: product.isUserProduct ? 'v0.1' : 'v1.0',
      description: product.isUserProduct
        ? `${product.name} was submitted on LaunchGecko. Your product page is live.`
        : `${product.name} launched on LaunchGecko.`,
      hoursAgo: product.isUserProduct ? 0.2 : Math.max(1, product.daysAgo * 24),
    };

    return [...updates, launch];
  }, [product]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied');
    } catch {
      showToast('Could not copy the link in this browser');
    }
  };

  const handleSubmitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !requireAuth({
        action: { type: 'comment', productId: product.id },
        returnTo: `/products/${product.slug}#discussion`,
      })
    ) {
      return;
    }
    const trimmed = commentText.trim();
    if (trimmed.length < 3) {
      setCommentError('Write a little more so the maker knows what you think.');
      return;
    }
    setCommentError('');
    addComment(product.id, trimmed);
    setCommentText('');
  };

  return (
    <>
      <div className="container page-body detail-page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/explore">Explore</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/explore?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <article className="detail-hero panel">
          <div className="detail-hero__main">
            <ProductIcon glyph={product.glyph} tone={product.tone} size="xl" />
            <div className="detail-hero__copy">
              <div className="detail-badges">
                <CategoryTag category={product.category} interactive />
                {product.featured && (
                  <span className="featured-badge">
                    <Star size={11} strokeWidth={0} fill="currentColor" aria-hidden="true" />
                    Featured launch
                  </span>
                )}
                {product.isUserProduct && <span className="you-badge">Your launch</span>}
              </div>
              <h1 className="detail-title">{product.name}</h1>
              <p className="detail-tagline">{product.tagline}</p>
              <div className="detail-maker-line">
                <Avatar founder={founder} size="sm" />
                <span>
                  Built by{' '}
                  {founder.handle ? (
                    <Link to={`/founders/${founder.handle}`} className="inline-link">
                      {founder.name}
                    </Link>
                  ) : (
                    founder.name
                  )}
                </span>
                <span aria-hidden="true">·</span>
                <span>{founder.location}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Launched <time dateTime={product.launchDate}>{formatLaunchDate(product.launchDate)}</time>
                </span>
              </div>
            </div>
          </div>

          <div className="detail-hero__actions">
            <VoteButton product={product} size="lg" />
            <BookmarkButton product={product} withLabel />
            <button type="button" className="icon-btn icon-btn--label" onClick={handleCopy}>
              <Share2 size={19} strokeWidth={2.3} aria-hidden="true" />
              <span>Share</span>
            </button>
            <button
              type="button"
              className="btn btn--dark detail-visit"
              onClick={() => showToast('Demo listing: external websites are not connected in this prototype.')}
            >
              Visit website
              <ExternalLink size={16} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        </article>

        <dl className="stat-strip">
          <div className="stat-strip__item">
            <dt>
              <ThumbsUp size={16} strokeWidth={2.4} aria-hidden="true" />
              Upvotes
            </dt>
            <dd>{formatCompact(voteCount)}</dd>
          </div>
          <div className="stat-strip__item">
            <dt>
              <MessageCircle size={16} strokeWidth={2.4} aria-hidden="true" />
              Comments
            </dt>
            <dd>{commentCount}</dd>
          </div>
          <div className="stat-strip__item">
            <dt>
              <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
              Weekly growth
            </dt>
            <dd>{product.weeklyGrowth > 0 ? `+${product.weeklyGrowth}%` : 'New this week'}</dd>
          </div>
          <div className="stat-strip__item">
            <dt>
              <Clock size={16} strokeWidth={2.4} aria-hidden="true" />
              Category
            </dt>
            <dd className="stat-strip__text">{product.category}</dd>
          </div>
        </dl>

        <div className="detail-layout">
          <div className="detail-main">
            <section className="panel detail-section" aria-labelledby="about-heading">
              <p className="eyebrow">Overview</p>
              <h2 id="about-heading">About {product.name}</h2>
              <p className="detail-lead">{product.description}</p>
              <div className="detail-highlights">
                <p className="detail-highlights__label">Why it stands out</p>
                <ul>
                  <li>
                    <CheckCircle2 size={18} strokeWidth={2.4} aria-hidden="true" />
                    <span>Built for {AUDIENCE_BY_CATEGORY[product.category]}.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} strokeWidth={2.4} aria-hidden="true" />
                    <span>
                      Independently made by {founder.name} in {founder.location}.
                    </span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} strokeWidth={2.4} aria-hidden="true" />
                    <span>
                      {product.weeklyGrowth > 0
                        ? `Growing ${product.weeklyGrowth}% in upvotes this week on LaunchGecko.`
                        : 'New to LaunchGecko this week. Be one of the first to share feedback.'}
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            <section className="panel detail-section" aria-labelledby="updates-heading">
              <p className="eyebrow">Changelog</p>
              <h2 id="updates-heading">Launch updates</h2>
              <ol className="update-timeline">
                {timeline.map((update) => (
                  <li key={update.id} className="update-item">
                    <span className="update-item__dot" aria-hidden="true" />
                    <div className="update-item__head">
                      <span className="version-chip">{update.version}</span>
                      <span className="update-item__tag">
                        {update.id.endsWith('_launch') ? 'Launch' : 'Product update'}
                      </span>
                      <time dateTime={new Date(Date.now() - update.hoursAgo * 3_600_000).toISOString()}>
                        {formatRelativeHours(update.hoursAgo)}
                      </time>
                    </div>
                    <p>{update.description}</p>
                  </li>
                ))}
              </ol>
              {timeline.length === 1 && (
                <p className="detail-muted">
                  No new updates yet. The maker ships when it is ready — check back soon.
                </p>
              )}
            </section>

            <section className="panel detail-section" id="discussion" aria-labelledby="discussion-heading">
              <div className="discussion-head">
                <div>
                  <p className="eyebrow">Community</p>
                  <h2 id="discussion-heading">
                    Discussion <span className="count-pill">{commentCount}</span>
                  </h2>
                </div>
                <p className="detail-muted">Demo comments are fictional and shown to illustrate the experience.</p>
              </div>

              {seedComments.length + yourComments.length > 0 ? (
                <ul className="comment-list">
                  {seedComments.map((comment) => {
                    const author = getFounder(comment.authorId);
                    return (
                      <li key={comment.id} className="comment">
                        <Avatar founder={author} size="sm" />
                        <div className="comment__body">
                          <div className="comment__head">
                            <Link to={`/founders/${author.handle}`} className="comment__name">
                              {author.name}
                            </Link>
                            <span className="comment__role">{author.role}</span>
                            <time>{formatRelativeHours(comment.hoursAgo)}</time>
                          </div>
                          <p>{comment.body}</p>
                        </div>
                      </li>
                    );
                  })}
                  {yourComments.map((comment) => (
                    <li key={comment.id} className="comment comment--you">
                      <Avatar
                        founder={{
                          name: comment.authorName,
                          avatarBg: comment.authorBg ?? '#F7F6F0',
                          avatarFg: comment.authorFg ?? '#171717',
                        }}
                        size="sm"
                      />
                      <div className="comment__body">
                        <div className="comment__head">
                          <span className="comment__name">{comment.authorName}</span>
                          <span className="you-badge you-badge--small">You</span>
                          <time>{timeAgoFromIso(comment.createdAt)}</time>
                        </div>
                        <p>{comment.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="detail-muted">No comments yet. Start the conversation below.</p>
              )}

              {user ? (
                <form className="comment-form" onSubmit={handleSubmitComment} noValidate>
                  <label htmlFor="comment-body" className="comment-form__label">
                    <Sparkles size={16} strokeWidth={2.4} aria-hidden="true" />
                    Join the conversation
                  </label>
                  <textarea
                    id="comment-body"
                    className="textarea"
                    rows={4}
                    maxLength={600}
                    value={commentText}
                    onChange={(event) => {
                      setCommentText(event.target.value);
                      if (commentError) setCommentError('');
                    }}
                    placeholder="Share what you like, what confused you, or what you would change…"
                    aria-invalid={Boolean(commentError)}
                    aria-describedby={commentError ? 'comment-error' : 'comment-hint'}
                  />
                  {commentError && (
                    <p id="comment-error" className="field-error" role="alert">
                      {commentError}
                    </p>
                  )}
                  <div className="comment-form__footer">
                    <span id="comment-hint" className="comment-form__hint">
                      Posting as {user.displayName?.trim() || (user.username ? `@${user.username}` : 'Founder')} · stored
                      locally in this browser
                    </span>
                    <button type="submit" className="btn btn--primary">
                      Post comment
                    </button>
                  </div>
                </form>
              ) : (
                <div className="comment-gate">
                  <div>
                    <strong>Join the conversation</strong>
                    <p>Log in to leave a comment. Browsing stays open to everyone.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() =>
                      requireAuth({
                        action: { type: 'comment', productId: product.id },
                        returnTo: `/products/${product.slug}#discussion`,
                      })
                    }
                  >
                    Log in to comment
                  </button>
                </div>
              )}
            </section>
          </div>

          <aside className="detail-side" aria-label="Product sidebar">
            <section className="panel maker-card" aria-labelledby="maker-heading">
              <h2 id="maker-heading" className="side-card-title">
                Meet the maker
              </h2>
              <div className="maker-card__head">
                <Avatar founder={founder} size="lg" />
                <div>
                  <strong>{founder.name}</strong>
                  <span>{founder.role}</span>
                  <small>{founder.location}</small>
                </div>
              </div>
              <p>{founder.bio}</p>
              <dl className="maker-stats">
                <div>
                  <dt>Followers</dt>
                  <dd>{formatCompact(founder.followers)}</dd>
                </div>
                <div>
                  <dt>Other launches</dt>
                  <dd>{makersOtherProducts}</dd>
                </div>
              </dl>
              {founder.handle && (
                <Link to={`/founders/${founder.handle}`} className="btn btn--ghost btn--full">
                  View founder profile
                  <ArrowUpRight size={17} strokeWidth={2.5} aria-hidden="true" />
                </Link>
              )}
            </section>

            <section className="panel facts-card" aria-labelledby="facts-heading">
              <h2 id="facts-heading" className="side-card-title">
                Quick facts
              </h2>
              <dl className="facts-list">
                <div>
                  <dt>Category</dt>
                  <dd>{product.category}</dd>
                </div>
                <div>
                  <dt>Launched</dt>
                  <dd>{formatLaunchDate(product.launchDate)}</dd>
                </div>
                <div>
                  <dt>Weekly growth</dt>
                  <dd>{product.weeklyGrowth > 0 ? `+${product.weeklyGrowth}%` : 'New this week'}</dd>
                </div>
                <div>
                  <dt>Upvotes</dt>
                  <dd>{voteCount.toLocaleString('en-US')}</dd>
                </div>
              </dl>
            </section>

            <section className="panel more-card" aria-labelledby="more-heading">
              <h2 id="more-heading" className="side-card-title">
                More in {product.category}
              </h2>
              <ul className="more-list">
                {similar.map((item) => (
                  <li key={item.id}>
                    <Link to={`/products/${item.slug}`} className="more-item">
                      <ProductIcon glyph={item.glyph} tone={item.tone} size="sm" />
                      <span className="more-item__copy">
                        <strong>{item.name}</strong>
                        <small>{item.tagline}</small>
                      </span>
                      <span className="more-item__growth">+{item.weeklyGrowth}%</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="similar-section" aria-labelledby="similar-heading">
            <SectionHeading
              id="similar-heading"
              eyebrow="Keep exploring"
              title={`More ${product.category} products`}
              action={
                <Link to={`/explore?category=${encodeURIComponent(product.category)}`} className="text-link">
                  View all {product.category}
                  <ArrowUpRight size={16} strokeWidth={2.6} aria-hidden="true" />
                </Link>
              }
            />
            <div className="featured-grid">
              {similar.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
