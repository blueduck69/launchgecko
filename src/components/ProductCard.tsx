import { Link } from 'react-router-dom';
import { MessageCircle, Star } from 'lucide-react';
import type { Product } from '../data/products';
import { formatLaunchDate } from '../data/products';
import { getFounder } from '../data/founders';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { BookmarkButton, VoteButton } from './VoteBookmark';
import { CategoryTag } from './CategoryTag';
import { ProductIcon } from './ProductIcon';

interface ProductCardProps {
  product: Product;
  variant?: 'featured' | 'default' | 'compact';
}

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const founder = product.founder ?? getFounder(product.founderId);
  const { getCommentCount } = useApp();
  const featured = variant === 'featured';
  const detailPath = `/products/${product.slug}`;

  return (
    <article className={`product-card product-card--${variant}`}>
      <div className="product-card__top">
        <ProductIcon glyph={product.glyph} tone={product.tone} size={featured ? 'lg' : 'md'} />
        <div className="product-card__top-actions">
          {product.featured && (
            <span className="featured-badge">
              <Star size={11} strokeWidth={0} fill="currentColor" aria-hidden="true" />
              Featured
            </span>
          )}
          <BookmarkButton product={product} className="icon-btn--card" />
        </div>
      </div>

      <div className="product-card__body">
        <CategoryTag category={product.category} interactive />
        <h3 className="product-card__title">
          <Link to={detailPath} className="product-card__link" aria-label={`View ${product.name}`}>
            {product.name}
          </Link>
        </h3>
        <p className="product-card__tagline">{product.tagline}</p>
        {!featured && <p className="product-card__desc">{product.description}</p>}
      </div>

      <div className="product-card__founder">
        <Avatar founder={founder} size="xs" />
        <span className="product-card__founder-name">{founder.name}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={product.launchDate}>{formatLaunchDate(product.launchDate)}</time>
      </div>

      <div className="product-card__footer">
        <VoteButton product={product} />
        <Link
          to={`${detailPath}#discussion`}
          className="card-stat card-stat--link"
          aria-label={`${getCommentCount(product)} comments on ${product.name}`}
        >
          <MessageCircle size={17} strokeWidth={2.2} aria-hidden="true" />
          <span>{getCommentCount(product)}</span>
        </Link>
        <span className="product-card__footer-note">
          {product.isUserProduct ? 'Your launch' : product.featured ? 'Editor’s pick' : 'Indie made'}
        </span>
      </div>
    </article>
  );
}
