import { Link } from 'react-router-dom';
import type { Category } from '../data/products';

interface CategoryTagProps {
  category: Category;
  interactive?: boolean;
}

export function CategoryTag({ category, interactive = false }: CategoryTagProps) {
  const className = 'tag';
  if (interactive) {
    return (
      <Link
        to={`/explore?category=${encodeURIComponent(category)}`}
        className={`${className} tag--link`}
        data-category={category}
        aria-label={`Browse ${category} products`}
      >
        {category}
      </Link>
    );
  }
  return (
    <span className={className} data-category={category}>
      {category}
    </span>
  );
}
