import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  MORE_FILTERS,
  PRIMARY_FILTERS,
  SORT_OPTIONS,
  type SortOption,
} from '../data/products';
import type { CategoryFilter } from '../hooks/useCatalogQuery';
import { classNames } from '../lib/format';

interface FilterBarProps {
  category: CategoryFilter;
  sort: SortOption;
  onCategory: (category: CategoryFilter) => void;
  onSort: (sort: SortOption) => void;
}

export function FilterBar({ category, sort, onCategory, onSort }: FilterBarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreSelected = MORE_FILTERS.includes(category as (typeof MORE_FILTERS)[number]);

  useEffect(() => {
    if (!moreOpen) return;

    const handlePointer = (event: MouseEvent | TouchEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) setMoreOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };

    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('touchstart', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('touchstart', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [moreOpen]);

  return (
    <div className="filter-bar">
      <div className="filter-chips" role="group" aria-label="Filter products by category">
        {PRIMARY_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            className={classNames('chip', category === item && 'is-active')}
            aria-pressed={category === item}
            onClick={() => onCategory(item)}
          >
            {item === 'All' && <span className="chip__dot" aria-hidden="true" />}
            {item}
          </button>
        ))}

        <div className="more-filter" ref={moreRef}>
          <button
            type="button"
            className={classNames('chip', 'chip--more', (moreOpen || moreSelected) && 'is-active')}
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            aria-controls="more-categories"
            onClick={() => setMoreOpen((open) => !open)}
          >
            {moreSelected ? category : 'More'}
            <ChevronDown size={15} strokeWidth={2.8} aria-hidden="true" className={moreOpen ? 'is-rotated' : ''} />
          </button>
          {moreOpen && (
            <div className="more-menu" id="more-categories" role="menu" aria-label="More categories">
              <p className="more-menu__label">More categories</p>
              {MORE_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="menuitemradio"
                  aria-checked={category === item}
                  className={classNames('more-menu__item', category === item && 'is-active')}
                  onClick={() => {
                    onCategory(category === item ? 'All' : item);
                    setMoreOpen(false);
                  }}
                >
                  <span>{item}</span>
                  {category === item && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <label className="sort-control">
        <span className="sort-control__label">Sort by</span>
        <span className="select-wrap">
          <select
            className="select"
            value={sort}
            onChange={(event) => onSort(event.target.value as SortOption)}
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} strokeWidth={2.6} aria-hidden="true" />
        </span>
      </label>
    </div>
  );
}
