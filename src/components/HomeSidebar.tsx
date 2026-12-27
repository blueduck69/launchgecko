import { Link } from 'react-router-dom';
import { ArrowUp, BellRing, Rocket, TrendingUp, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { founders, getFounder } from '../data/founders';
import { founderActivity, shippedUpdates } from '../data/site';
import { formatRelativeHours, formatRelativeMinutes } from '../lib/format';
import { Avatar } from './Avatar';
import { ProductIcon } from './ProductIcon';
import { NewsletterForm } from './NewsletterForm';

export function HomeSidebar() {
  const { allProducts } = useApp();

  const trending = [...allProducts]
    .sort((a, b) => b.weeklyGrowth - a.weeklyGrowth || b.votes - a.votes)
    .slice(0, 6);

  const shipped = shippedUpdates
    .map((update) => ({
      ...update,
      product: allProducts.find((product) => product.id === update.productId),
    }))
    .filter((update) => Boolean(update.product))
    .slice(0, 5);

  const activity = founderActivity
    .map((item) => ({
      ...item,
      founder: getFounder(item.founderId),
      product: allProducts.find((product) => product.id === item.productId),
    }))
    .filter((item) => Boolean(item.product))
    .slice(0, 5);

  const suggestedFounders = founders.slice(0, 3);

  return (
    <aside className="home-sidebar" aria-label="LaunchGecko highlights">
      <section className="side-block" aria-labelledby="trending-heading">
        <div className="side-heading">
          <span className="side-heading__icon" aria-hidden="true">
            <TrendingUp size={18} strokeWidth={2.6} />
          </span>
          <h2 id="trending-heading">Trending This Week</h2>
        </div>
        <ol className="trend-list">
          {trending.map((product, index) => (
            <li key={product.id}>
              <Link to={`/products/${product.slug}`} className="trend-row">
                <span className="trend-rank">{index + 1}</span>
                <ProductIcon glyph={product.glyph} tone={product.tone} size="sm" />
                <span className="trend-copy">
                  <strong>{product.name}</strong>
                  <small>{product.tagline}</small>
                </span>
                <span className="growth-pill" aria-label={`Up ${product.weeklyGrowth} percent this week`}>
                  <ArrowUp size={12} strokeWidth={3} aria-hidden="true" />
                  {product.weeklyGrowth}%
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="side-block" aria-labelledby="shipped-heading">
        <div className="side-heading">
          <span className="side-heading__icon side-heading__icon--orange" aria-hidden="true">
            <Rocket size={18} strokeWidth={2.6} />
          </span>
          <h2 id="shipped-heading">Recently Shipped</h2>
        </div>
        <ul className="shipped-list">
          {shipped.map((update) => {
            const product = update.product!;
            return (
              <li key={update.id} className="shipped-item">
                <div className="shipped-item__top">
                  <Link to={`/products/${product.slug}`} className="shipped-item__name">
                    <ProductIcon glyph={product.glyph} tone={product.tone} size="xs" />
                    {product.name}
                  </Link>
                  <span className="version-chip">{update.version}</span>
                </div>
                <p>{update.description}</p>
                <time dateTime={new Date(Date.now() - update.hoursAgo * 3_600_000).toISOString()}>
                  {formatRelativeHours(update.hoursAgo)}
                </time>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="side-block" aria-labelledby="activity-heading">
        <div className="side-heading">
          <span className="side-heading__icon side-heading__icon--yellow" aria-hidden="true">
            <Users size={18} strokeWidth={2.6} />
          </span>
          <h2 id="activity-heading">Founder Activity</h2>
        </div>
        <ul className="activity-list">
          {activity.map((item) => {
            const product = item.product!;
            return (
              <li key={item.id} className="activity-item">
                <Link to={`/founders/${item.founder.handle}`} aria-label={`View ${item.founder.name}'s profile`}>
                  <Avatar founder={item.founder} size="sm" />
                </Link>
                <div>
                  <p>
                    <Link to={`/founders/${item.founder.handle}`} className="activity-name">
                      {item.founder.name}
                    </Link>{' '}
                    {item.action}{' '}
                    <Link to={`/products/${product.slug}`} className="activity-product">
                      {product.name}
                    </Link>
                  </p>
                  <time dateTime={new Date(Date.now() - item.minutesAgo * 60_000).toISOString()}>
                    {formatRelativeMinutes(item.minutesAgo)}
                  </time>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="side-block side-block--founders" aria-labelledby="founders-heading">
        <div className="side-heading">
          <span className="side-heading__icon" aria-hidden="true">
            <BellRing size={18} strokeWidth={2.6} />
          </span>
          <h2 id="founders-heading">Founders to Watch</h2>
        </div>
        <ul className="founder-mini-list">
          {suggestedFounders.map((founder) => (
            <li key={founder.id}>
              <Link to={`/founders/${founder.handle}`} className="founder-mini">
                <Avatar founder={founder} size="sm" />
                <span>
                  <strong>{founder.name}</strong>
                  <small>{founder.role}</small>
                </span>
                <span aria-hidden="true" className="founder-mini__arrow">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="side-block side-block--newsletter" aria-labelledby="newsletter-heading">
        <div className="newsletter-card">
          <span className="newsletter-card__tag">The Gecko Dispatch</span>
          <h2 id="newsletter-heading">Good launches, every Friday.</h2>
          <p>Five hand-picked products, one founder story and one useful tip. Short enough to read with your coffee.</p>
          <NewsletterForm />
          <small>No spam. No paid tier. Unsubscribe whenever you like.</small>
        </div>
      </section>
    </aside>
  );
}
