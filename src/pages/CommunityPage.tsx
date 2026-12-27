import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  MessagesSquare,
  PenLine,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { GUEST_AUTHOR, founders, getFounder } from '../data/founders';
import { coloursForName } from '../lib/api';
import {
  communityGuidelines,
  communityPosts,
  type CommunityPost,
} from '../data/site';
import { readStorage, writeStorage } from '../lib/storage';
import { classNames, formatRelativeHours } from '../lib/format';
import { Avatar } from '../components/Avatar';
import { EmptyState, PageHeader } from '../components/Feedback';
import { ProductIcon } from '../components/ProductIcon';

type FeedTab = 'Latest' | 'Popular' | 'Unanswered';

type LocalPost = CommunityPost & {
  authorName?: string;
  authorUsername?: string | null;
  authorBg?: string;
  authorFg?: string;
};

const TABS: FeedTab[] = ['Latest', 'Popular', 'Unanswered'];
const POST_TAGS: CommunityPost['tag'][] = [
  'Launch story',
  'Feedback wanted',
  'Ask me anything',
  'Show & tell',
  'Growth',
  'Design',
];
const POSTS_KEY = 'lg-community-posts-v1';
const LIKES_KEY = 'lg-community-likes-v1';

export function CommunityPage() {
  const { allProducts, showToast } = useApp();
  const { user, requireAuth, pendingAction, clearPendingAction } = useAuth();
  const [userPosts, setUserPosts] = useState<LocalPost[]>(() => readStorage<LocalPost[]>(POSTS_KEY, []));
  const [liked, setLiked] = useState<Record<string, boolean>>(() => readStorage<Record<string, boolean>>(LIKES_KEY, {}));
  const [tab, setTab] = useState<FeedTab>('Latest');
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState<CommunityPost['tag']>('Launch story');
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});

  useEffect(() => {
    writeStorage(POSTS_KEY, userPosts);
  }, [userPosts]);

  useEffect(() => {
    writeStorage(LIKES_KEY, liked);
  }, [liked]);

  useEffect(() => {
    if (!user || !pendingAction) return;
    if (pendingAction.type === 'open-composer') {
      if (pendingAction.withPrompt) {
        setTitle('One thing I removed from my product that made it better');
        setTag('Launch story');
      }
      setComposerOpen(true);
      setErrors({});
      clearPendingAction();
      window.setTimeout(() => {
        document.getElementById('community-composer')?.scrollIntoView({ block: 'center' });
      }, 80);
    } else if (pendingAction.type === 'community-like') {
      setLiked((previous) =>
        previous[pendingAction.postId] ? previous : { ...previous, [pendingAction.postId]: true },
      );
      showToast('Liked the discussion');
      clearPendingAction();
    }
  }, [user, pendingAction, clearPendingAction, showToast]);

  const posts = useMemo(() => [...userPosts, ...communityPosts], [userPosts]);

  const visiblePosts = useMemo(() => {
    const list = posts.filter((post) => {
      if (tab === 'Unanswered') return post.replies === 0;
      return true;
    });
    return [...list].sort((a, b) => {
      if (tab === 'Popular') return b.likes - a.likes || b.replies - a.replies;
      return a.hoursAgo - b.hoursAgo;
    });
  }, [posts, tab]);

  const openComposer = (withPrompt = false) => {
    if (!user) {
      requireAuth({ returnTo: '/community', action: { type: 'open-composer', withPrompt } });
      return;
    }
    if (withPrompt) {
      setTitle('One thing I removed from my product that made it better');
      setTag('Launch story');
    }
    setComposerOpen(true);
    setErrors({});
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const nextErrors: { title?: string; body?: string } = {};
    if (title.trim().length < 8) nextErrors.title = 'Give your discussion a clear title (at least 8 characters).';
    if (body.trim().length < 20) nextErrors.body = 'Add a little context so other founders can reply (at least 20 characters).';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const colours = coloursForName(user.username || user.id);
    const authorName = user.displayName?.trim() || (user.username ? `@${user.username}` : 'Founder');
    const newPost: LocalPost = {
      id: `user_post_${Date.now()}`,
      authorId: `db:${user.id}`,
      authorName,
      authorUsername: user.username,
      authorBg: colours.avatarBg,
      authorFg: colours.avatarFg,
      title: title.trim(),
      body: body.trim(),
      tag,
      likes: 0,
      replies: 0,
      hoursAgo: 0.01,
    };
    setUserPosts((previous) => [newPost, ...previous]);
    setTitle('');
    setBody('');
    setTag('Launch story');
    setComposerOpen(false);
    setTab('Latest');
    showToast('Discussion posted to the community');
  };

  const toggleLike = (post: CommunityPost) => {
    if (!requireAuth({ returnTo: '/community', action: { type: 'community-like', postId: post.id } })) return;
    setLiked((previous) => ({ ...previous, [post.id]: !previous[post.id] }));
  };

  const foundersToFollow = founders.slice(2, 5);
  const totalThreads = posts.length;

  return (
    <>
      <PageHeader
        eyebrow="The founder community"
        title="Build in the open, together."
        description="Share what you are working on, ask for honest feedback and swap notes with founders who have been there. Demo threads are fictional; posts you write stay in this browser."
        accent="orange"
      >
        <div className="head-stats">
          <span className="head-stat">
            <strong>{totalThreads}</strong> active threads
          </span>
          <span className="head-stat">
            <strong>6</strong> discussion tags
          </span>
          <span className="head-stat">
            <strong>24</strong> founders in the demo
          </span>
        </div>
      </PageHeader>

      <div className="container page-body community-layout">
        <section className="community-main" aria-labelledby="feed-heading">
          <div className="community-toolbar">
            <div className="tabs" role="tablist" aria-label="Community feed">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  className={classNames('tab', tab === item && 'is-active')}
                  onClick={() => setTab(item)}
                >
                  {item}
                  {item === 'Unanswered' && (
                    <span className="tab__count">{posts.filter((post) => post.replies === 0).length}</span>
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => (composerOpen ? setComposerOpen(false) : openComposer())}
              aria-expanded={composerOpen}
              aria-controls="community-composer"
            >
              {composerOpen ? <X size={17} strokeWidth={2.8} aria-hidden="true" /> : <Plus size={17} strokeWidth={2.8} aria-hidden="true" />}
              {composerOpen ? 'Close composer' : 'Start a discussion'}
            </button>
          </div>

          {composerOpen && (
            <form className="panel composer" id="community-composer" onSubmit={handleSubmit} noValidate>
              <div className="composer__head">
                <div>
                  <strong>Start a discussion</strong>
                  <p>Ask a clear question or share what you learned. Posts are stored in this browser for the prototype.</p>
                </div>
              </div>

              <label htmlFor="post-title" className="field-label">
                Title
              </label>
              <input
                id="post-title"
                type="text"
                className="input"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (errors.title) setErrors((previous) => ({ ...previous, title: undefined }));
                }}
                placeholder="e.g. What helped you get your first 10 users?"
                maxLength={110}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'post-title-error' : undefined}
              />
              {errors.title && (
                <p id="post-title-error" className="field-error" role="alert">
                  {errors.title}
                </p>
              )}

              <label htmlFor="post-body" className="field-label">
                Your post
              </label>
              <textarea
                id="post-body"
                className="textarea"
                rows={5}
                value={body}
                onChange={(event) => {
                  setBody(event.target.value);
                  if (errors.body) setErrors((previous) => ({ ...previous, body: undefined }));
                }}
                placeholder="Add the context, what you tried and what kind of replies would help."
                maxLength={1200}
                aria-invalid={Boolean(errors.body)}
                aria-describedby={errors.body ? 'post-body-error' : undefined}
              />
              {errors.body && (
                <p id="post-body-error" className="field-error" role="alert">
                  {errors.body}
                </p>
              )}

              <div className="composer__footer">
                <label className="composer__tag">
                  <span className="field-label">Topic</span>
                  <span className="select-wrap">
                    <select className="select" value={tag} onChange={(event) => setTag(event.target.value as CommunityPost['tag'])}>
                      {POST_TAGS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    <span className="select-wrap__chevron" aria-hidden="true">
                      ▾
                    </span>
                  </span>
                </label>
                <button type="submit" className="btn btn--primary">
                  <PenLine size={17} strokeWidth={2.5} aria-hidden="true" />
                  Post discussion
                </button>
              </div>
            </form>
          )}

          <div className="feed-head">
            <h2 id="feed-heading" className="results-title">
              {tab === 'Latest' ? 'Latest discussions' : tab === 'Popular' ? 'Popular this week' : 'Unanswered threads'}
            </h2>
            <span className="count-pill">
              {visiblePosts.length} {visiblePosts.length === 1 ? 'thread' : 'threads'}
            </span>
          </div>

          {visiblePosts.length > 0 ? (
            <div className="post-list">
              {visiblePosts.map((post) => {
                const localPost = post as LocalPost;
                const isLocalPost = post.id.startsWith('user_post_');
                const authorFounder = isLocalPost ? undefined : getFounder(post.authorId);
                const author = authorFounder ?? {
                  name: localPost.authorName ?? GUEST_AUTHOR.name,
                  role: localPost.authorUsername ? `@${localPost.authorUsername}` : GUEST_AUTHOR.role,
                  avatarBg: localPost.authorBg ?? GUEST_AUTHOR.avatarBg,
                  avatarFg: localPost.authorFg ?? GUEST_AUTHOR.avatarFg,
                };
                const localProfileHandle = isLocalPost && localPost.authorUsername ? localPost.authorUsername : '';
                const product = post.productId ? allProducts.find((item) => item.id === post.productId) : undefined;
                const isLiked = Boolean(liked[post.id]);
                const likeCount = post.likes + (isLiked ? 1 : 0);

                return (
                  <article key={post.id} className="panel post-card">
                    <header className="post-card__head">
                      {localProfileHandle ? (
                        <Link to={`/founders/${localProfileHandle}`} aria-label={`View ${author.name}'s profile`}>
                          <Avatar founder={author} size="md" />
                        </Link>
                      ) : (
                        <Avatar founder={author} size="md" />
                      )}
                      <div className="post-card__author">
                        {localProfileHandle ? (
                          <Link to={`/founders/${localProfileHandle}`} className="post-card__name">
                            {author.name}
                          </Link>
                        ) : (
                          <span className="post-card__name">{author.name}</span>
                        )}
                        <span className="post-card__meta">
                          {author.role} · {formatRelativeHours(post.hoursAgo)}
                        </span>
                      </div>
                      <span className="post-tag">{post.tag}</span>
                    </header>

                    <h3 className="post-card__title">{post.title}</h3>
                    <p className="post-card__body">{post.body}</p>

                    {product && (
                      <Link to={`/products/${product.slug}`} className="post-product">
                        <ProductIcon glyph={product.glyph} tone={product.tone} size="xs" />
                        <span>
                          <strong>{product.name}</strong>
                          <small>{product.tagline}</small>
                        </span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}

                    <footer className="post-card__footer">
                      <button
                        type="button"
                        className={classNames('post-action', isLiked && 'is-active')}
                        aria-pressed={isLiked}
                        aria-label={isLiked ? `Remove like from “${post.title}”` : `Like “${post.title}”`}
                        onClick={() => toggleLike(post)}
                      >
                        <Heart size={17} strokeWidth={2.3} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
                        {likeCount}
                      </button>
                      <span className="post-action post-action--static">
                        <MessageCircle size={17} strokeWidth={2.3} aria-hidden="true" />
                        {post.replies} {post.replies === 1 ? 'reply' : 'replies'}
                      </span>
                      {post.replies === 0 && <span className="unanswered-chip">Be the first to reply</span>}
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={MessagesSquare}
              title={tab === 'Unanswered' ? 'Every thread has a reply' : 'No discussions yet'}
              message={
                tab === 'Unanswered'
                  ? 'Nice. Nothing is waiting for an answer right now. Start a discussion and the community can jump in.'
                  : 'Be the first to start a conversation in this feed.'
              }
              actionLabel="Start a discussion"
              onAction={() => {
                setTab('Latest');
                openComposer();
              }}
            />
          )}
        </section>

        <aside className="community-side" aria-label="Community information">
          <section className="panel side-card">
            <h2 className="side-card-title">
              <ShieldCheck size={19} strokeWidth={2.5} aria-hidden="true" />
              House rules
            </h2>
            <ol className="rules-list">
              {communityGuidelines.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
            <p className="side-note">Kind, specific feedback helps more than a score ever will.</p>
          </section>

          <section className="panel side-card prompt-card">
            <span className="newsletter-card__tag">Weekly prompt</span>
            <h2>What is one thing you removed from your product that made it better?</h2>
            <p>Share the feature you cut, the habit you dropped or the step you deleted — and what changed.</p>
            <button
              type="button"
              className="btn btn--yellow btn--full"
              onClick={() => {
                setTab('Latest');
                openComposer(true);
                window.setTimeout(() => document.getElementById('community-composer')?.scrollIntoView({ block: 'center' }), 0);
              }}
            >
              <Sparkles size={17} strokeWidth={2.5} aria-hidden="true" />
              Answer the prompt
            </button>
          </section>

          <section className="panel side-card">
            <h2 className="side-card-title">Founders to follow</h2>
            <ul className="founder-mini-list">
              {foundersToFollow.map((founder) => (
                <li key={founder.id}>
                  <Link to={`/founders/${founder.handle}`} className="founder-mini">
                    <Avatar founder={founder} size="sm" />
                    <span>
                      <strong>{founder.name}</strong>
                      <small>{founder.role}</small>
                    </span>
                    <span className="founder-mini__arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
