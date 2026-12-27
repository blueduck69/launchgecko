import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  MapPin,
  MessageCircle,
  Rocket,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { founderByHandle, type Founder } from '../data/founders';
import { founderActivity, shippedUpdates } from '../data/site';
import { formatCompact, formatLaunchDate } from '../data/products';
import { formatRelativeHours } from '../lib/format';
import { api, ApiRequestError, founderFromPublic } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { EmptyState, SectionHeading } from '../components/Feedback';
import { ProductCard } from '../components/ProductCard';
import { PageLoader } from '../components/StateViews';

type EventKind = 'activity' | 'update' | 'launch' | 'joined';

interface ProfileEvent {
  id: string;
  kind: EventKind;
  title: string;
  detail: string;
  hoursAgo: number;
  productSlug?: string;
}

const EVENT_ICONS = {
  activity: MessageCircle,
  update: Zap,
  launch: Rocket,
  joined: Users,
} as const;

function buildEvents(founder: Founder, products: ReturnType<typeof useApp>['allProducts']): ProfileEvent[] {
  const mine = products.filter((product) => product.founderId === founder.id);
  const mineById = new Map(mine.map((product) => [product.id, product]));

  const activityEvents: ProfileEvent[] = founderActivity
    .filter((item) => item.founderId === founder.id && mineById.has(item.productId))
    .map((item) => {
      const product = mineById.get(item.productId)!;
      return {
        id: `event_${item.id}`,
        kind: 'activity',
        title: `${item.action.charAt(0).toUpperCase()}${item.action.slice(1)} ${product.name}`,
        detail: product.tagline,
        hoursAgo: item.minutesAgo / 60,
        productSlug: product.slug,
      };
    });

  const updateEvents: ProfileEvent[] = shippedUpdates
    .filter((update) => mineById.has(update.productId))
    .map((update) => {
      const product = mineById.get(update.productId)!;
      return {
        id: `event_${update.id}`,
        kind: 'update',
        title: `Shipped ${update.version} of ${product.name}`,
        detail: update.description,
        hoursAgo: update.hoursAgo,
        productSlug: product.slug,
      };
    });

  const launchEvents: ProfileEvent[] = mine.map((product) => {
    const launchedMs = new Date(product.launchDate).getTime();
    const freshHours = Number.isFinite(launchedMs) ? Math.max(1, (Date.now() - launchedMs) / 3_600_000) : 24;
    return {
      id: `event_launch_${product.id}`,
      kind: 'launch',
      title: `Launched ${product.name} on LaunchGecko`,
      detail: product.tagline,
      hoursAgo: product.isServerProduct ? freshHours : Math.max(24, product.daysAgo * 24),
      productSlug: product.slug,
    };
  });

  const events = [...activityEvents, ...updateEvents, ...launchEvents].sort((a, b) => a.hoursAgo - b.hoursAgo);

  if (events.length < 4) {
    events.push({
      id: `event_joined_${founder.id}`,
      kind: 'joined',
      title: 'Joined LaunchGecko',
      detail: founder.bio,
      hoursAgo: 24 * 90,
    });
  }

  return events.slice(0, 8);
}

function FounderNotFound() {
  return (
    <div className="container page-body">
      <EmptyState
        icon={Users}
        title="We could not find that founder"
        message="The profile may have moved. Meet other builders in the community instead."
        actionLabel="Meet the community"
        to="/community"
      />
    </div>
  );
}

export function FounderProfilePage() {
  const { handle = '' } = useParams<{ handle: string }>();
  const { allProducts, getVoteCount, getCommentCount, showToast } = useApp();
  const { user, requireAuth, pendingAction, clearPendingAction } = useAuth();
  const staticFounder = handle ? founderByHandle.get(handle) : undefined;
  const [remoteFounder, setRemoteFounder] = useState<Founder | null>(null);
  const [remoteState, setRemoteState] = useState<'idle' | 'loading' | 'missing' | 'error'>('idle');
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    setFollowing(false);
    setRemoteFounder(null);
    if (staticFounder || !handle) return;
    let cancelled = false;
    setRemoteState('loading');
    api
      .founder(handle)
      .then((result) => {
        if (cancelled) return;
        setRemoteFounder(founderFromPublic(result.founder));
        setRemoteState('idle');
      })
      .catch((error) => {
        if (cancelled) return;
        setRemoteState(error instanceof ApiRequestError && error.status === 404 ? 'missing' : 'error');
      });
    return () => {
      cancelled = true;
    };
  }, [handle, staticFounder]);

  const founder = staticFounder ?? remoteFounder;
  const isDemoFounder = Boolean(staticFounder);
  const isOwnProfile = Boolean(user && founder && founder.id === `db:${user.id}`);

  useEffect(() => {
    if (!user || !pendingAction || !founder) return;
    if (pendingAction.type === 'follow' && pendingAction.founderId === founder.id) {
      setFollowing(true);
      showToast(`Following ${founder.name}`);
      clearPendingAction();
    }
  }, [user, pendingAction, founder, clearPendingAction, showToast]);

  if (!staticFounder && remoteState === 'loading') {
    return (
      <div className="container page-body">
        <PageLoader label="Loading founder profile…" />
      </div>
    );
  }

  if (!founder) return <FounderNotFound />;

  const products = allProducts.filter((product) => product.founderId === founder.id);
  const totalVotes = products.reduce((sum, product) => sum + getVoteCount(product), 0);
  const totalComments = products.reduce((sum, product) => sum + getCommentCount(product), 0);
  const events = buildEvents(founder, allProducts);
  const followers = founder.followers + (following ? 1 : 0);

  const toggleFollow = () => {
    if (
      !requireAuth({
        returnTo: `/founders/${founder.handle}`,
        action: { type: 'follow', founderId: founder.id },
      })
    ) {
      return;
    }
    setFollowing((value) => !value);
    if (!following) showToast(`Following ${founder.name}`);
  };

  return (
    <div className="container page-body profile-page">
      <section className="profile-card panel" aria-labelledby="founder-name">
        <div className="profile-banner" aria-hidden="true">
          <span className="profile-banner__chip">Founder profile</span>
          <span className="profile-banner__text">Building in public, one launch at a time.</span>
          <span className="profile-banner__burst" />
        </div>
        <div className="profile-body">
          <div className="profile-avatar">
            <Avatar founder={founder} size="xl" />
          </div>
          <div className="profile-info">
            <div className="profile-badges">
              <span className="tag" data-category="Community">
                Indie founder
              </span>
            </div>
            <h1 id="founder-name">{founder.name}</h1>
            <p className="profile-role">{founder.role}</p>
            <p className="profile-bio">{founder.bio}</p>
            <div className="profile-meta">
              <span>
                <MapPin size={15} strokeWidth={2.4} aria-hidden="true" />
                {founder.location}
              </span>
              <span>
                <CalendarDays size={15} strokeWidth={2.4} aria-hidden="true" />
                Joined {founder.joined}
              </span>
              <span>@{founder.handle}</span>
            </div>
            <div className="profile-actions">
              {isOwnProfile ? (
                <Link to="/profile" className="btn btn--dark">
                  Edit your profile
                </Link>
              ) : (
                <button
                  type="button"
                  className={following ? 'btn btn--ghost' : 'btn btn--dark'}
                  aria-pressed={following}
                  onClick={toggleFollow}
                >
                  {following ? (
                    <Check size={17} strokeWidth={2.8} aria-hidden="true" />
                  ) : (
                    <UserPlus size={17} strokeWidth={2.5} aria-hidden="true" />
                  )}
                  {following ? 'Following' : 'Follow founder'}
                </button>
              )}
              <Link to="/community" className="btn btn--ghost">
                See community threads
              </Link>
            </div>
          </div>

          <dl className="profile-stats">
            <div>
              <dt>Products</dt>
              <dd>{products.length}</dd>
            </div>
            <div>
              <dt>Total upvotes</dt>
              <dd>{formatCompact(totalVotes)}</dd>
            </div>
            <div>
              <dt>Comments</dt>
              <dd>{formatCompact(totalComments)}</dd>
            </div>
            <div>
              <dt>Followers</dt>
              <dd>{followers.toLocaleString('en-US')}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="profile-products" aria-labelledby="profile-products-heading">
        <SectionHeading
          id="profile-products-heading"
          eyebrow="Launches"
          title={`Launched by ${founder.name.split(' ')[0]}`}
          description={
            products.length > 0
              ? isDemoFounder
                ? 'Every listing below is part of the LaunchGecko demo catalog. Open one to read updates and join the discussion.'
                : 'Products this maker has launched on LaunchGecko.'
              : 'No products have been launched from this profile yet.'
          }
          action={<span className="count-pill">{products.length} {products.length === 1 ? 'product' : 'products'}</span>}
        />
        {products.length > 0 ? (
          <div className="featured-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Rocket}
            title="No launches yet"
            message="When this founder publishes a product, it will appear here with its upvotes, comments and updates."
            actionLabel="Explore other products"
            to="/explore"
          />
        )}
      </section>

      <section className="profile-activity" aria-labelledby="profile-activity-heading">
        <SectionHeading
          id="profile-activity-heading"
          eyebrow="Recent activity"
          title="What the maker has been up to"
          description={
            isDemoFounder
              ? 'A mix of launches, shipped updates and conversations from the demo dataset.'
              : 'Launches and updates from this maker.'
          }
        />
        <ol className="profile-timeline panel">
          {events.map((event) => {
            const Icon = EVENT_ICONS[event.kind];
            return (
              <li key={event.id} className="profile-timeline__item">
                <span className={`profile-timeline__icon profile-timeline__icon--${event.kind}`} aria-hidden="true">
                  <Icon size={18} strokeWidth={2.5} />
                </span>
                <div className="profile-timeline__content">
                  <div className="profile-timeline__head">
                    <strong>{event.title}</strong>
                    <time>{formatRelativeHours(event.hoursAgo)}</time>
                  </div>
                  <p>{event.detail}</p>
                  {event.productSlug && (
                    <Link to={`/products/${event.productSlug}`} className="text-link text-link--small">
                      View product
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {products.length > 0 && (
        <p className="profile-footnote">
          Newest launch:{' '}
          <strong>{products[0].name}</strong> · {formatLaunchDate(products[0].launchDate)} ·{' '}
          {isDemoFounder
            ? 'Demo profile for a fictional founder. Follow counts and activity are sample data.'
            : `Public founder profile for @${founder.handle}.`}
        </p>
      )}
    </div>
  );
}
