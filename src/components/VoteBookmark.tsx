import { ArrowUp, Bookmark, Check } from 'lucide-react';
import type { Product } from '../data/products';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { classNames } from '../lib/format';

interface VoteButtonProps {
  product: Product;
  size?: 'md' | 'lg';
}

export function VoteButton({ product, size = 'md' }: VoteButtonProps) {
  const { hasVoted, toggleVote, getVoteCount, showToast } = useApp();
  const { requireAuth } = useAuth();
  const voted = hasVoted(product.id);
  const count = getVoteCount(product);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!requireAuth({ action: { type: 'vote', productId: product.id } })) return;
    toggleVote(product);
    if (!voted) showToast(`Upvoted ${product.name}`);
  };

  return (
    <button
      type="button"
      className={classNames('vote-btn', `vote-btn--${size}`, voted && 'is-active')}
      aria-pressed={voted}
      aria-label={voted ? `Remove upvote from ${product.name}` : `Upvote ${product.name}`}
      onClick={handleClick}
    >
      {voted ? (
        <Check size={size === 'lg' ? 20 : 16} strokeWidth={3} aria-hidden="true" />
      ) : (
        <ArrowUp size={size === 'lg' ? 20 : 16} strokeWidth={2.8} aria-hidden="true" />
      )}
      <span>{count.toLocaleString('en-US')}</span>
      {size === 'lg' && <span className="vote-btn__label">{voted ? 'Upvoted' : 'Upvote'}</span>}
    </button>
  );
}

interface BookmarkButtonProps {
  product: Product;
  className?: string;
  withLabel?: boolean;
}

export function BookmarkButton({ product, className, withLabel = false }: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark } = useApp();
  const { requireAuth } = useAuth();
  const saved = isBookmarked(product.id);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!requireAuth({ action: { type: 'bookmark', productId: product.id } })) return;
    toggleBookmark(product);
  };

  return (
    <button
      type="button"
      className={classNames('icon-btn', 'bookmark-btn', saved && 'is-active', withLabel && 'icon-btn--label', className)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from bookmarks` : `Bookmark ${product.name}`}
      title={saved ? 'Remove bookmark' : 'Bookmark product'}
      onClick={handleClick}
    >
      <Bookmark size={withLabel ? 19 : 18} strokeWidth={2.2} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      {withLabel && <span>{saved ? 'Saved' : 'Bookmark'}</span>}
    </button>
  );
}
