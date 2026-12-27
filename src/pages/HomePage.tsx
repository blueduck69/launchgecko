import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, SearchX, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCatalogQuery } from '../hooks/useCatalogQuery';
import {
  formatCompact,
  matchesQuery,
  productSorters,
  type Product,
  type SortOption,
} from '../data/products';
import { heroValueProps } from '../data/site';
import { classNames } from '../lib/format';
import { FilterBar } from '../components/FilterBar';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { ProductIcon } from '../components/ProductIcon';
import { SearchField } from '../components/SearchField';
import { HomeSidebar } from '../components/HomeSidebar';
import { EmptyState, SectionHeading } from '../components/Feedback';
import { Mascot } from '../components/Mascot';

const HERO_FILTERS = ['AI', 'Developer Tools', 'Productivity', 'Design'] as const;

function sortForHome(list: Product[], sort: SortOption): Product[] {
  return [...list].sort((a, b) => {
    if (sort === 'newest') return a.daysAgo - b.daysAgo || b.votes - a.votes;
    if (sort === 'votes') return b.votes - a.votes || b.weeklyGrowth - a.weeklyGrowth;
    return b.weeklyGrowth * 20 + b.votes / 60 - (a.weeklyGrowth * 20 + a.votes / 60);
  });
}

export function HomePage() {
  const { allProducts } = useApp();
  const heroSearchRef = useRef<HTMLInputElement>(null);
  const query = useCatalogQuery({ defaultPerPage: 30, perPageOptions: [30, 40, 50] });
  const { q, category, sort, page, perPage, setQ, setCategory, setSort, setPage, setPerPage, reset } = query;

  const featuredBase = useMemo(() => allProducts.filter((product) => product.featured), [allProducts]);
  const regularBase = useMemo(() => allProducts.filter((product) => !product.featured), [allProducts]);

  const baseFilter = (product: Product) =>
    (category === 'All' || product.category === category) && matchesQuery(product, q);

  const featuredFiltered = useMemo(
    () => sortForHome(featuredBase.filter(baseFilter), sort),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [featuredBase, category, q, sort],
  );

  const regularFiltered = useMemo(
    () => productSorters[sort](sort, regularBase.filter(baseFilter)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [regularBase, category, q, sort],
  );

  const totalPages = Math.max(1, Math.ceil(regularFiltered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageItems = regularFiltered.slice((safePage - 1) * perPage, safePage * perPage);
  const hasActiveFilters = Boolean(q.trim()) || category !== 'All' || sort !== 'trending';

  const scrollToProducts = () => {
    const target = document.getElementById('all-products');
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const applyQuickFilter = (value: typeof HERO_FILTERS[number] | 'trending') => {
    if (value === 'trending') {
      setCategory('All');
      setSort('trending');
    } else {
      setCategory(category === value ? 'All' : value);
    }
    scrollToProducts();
  };

  const exploreLink = (() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q);
    if (category !== 'All') params.set('category', category);
    if (sort !== 'trending') params.set('sort', sort);
    const search = params.toString();
    return `/explore${search ? `?${search}` : ''}`;
  })();

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow hero__eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              The home for indie launches
            </p>
            <h1 id="hero-title" className="hero__title">
              Discover what builders are <span className="hero__accent">building.</span>
            </h1>
            <p className="hero__lede">
              Explore, get inspired, and find your next favourite product. Then launch your own and grow with founders
              who get it.
            </p>

            <SearchField
              id="hero-search"
              inputRef={heroSearchRef}
              value={q}
              onChange={setQ}
              onSubmit={scrollToProducts}
              placeholder="Search products…"
              label="Search LaunchGecko products"
            />

            <div className="hero__quick-filters" role="group" aria-label="Quick category filters">
              <button
                type="button"
                className={classNames('chip', category === 'All' && sort === 'trending' && 'is-active')}
                onClick={() => applyQuickFilter('trending')}
              >
                Trending
                <Flame size={15} strokeWidth={2.5} aria-hidden="true" />
              </button>
              {HERO_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={classNames('chip', category === item && 'is-active')}
                  aria-pressed={category === item}
                  onClick={() => applyQuickFilter(item)}
                >
                  {item}
                </button>
              ))}
              <Link to="/explore" className="chip chip--link">
                More
                <ArrowRight size={14} strokeWidth={2.8} aria-hidden="true" />
              </Link>
            </div>

            <p className="hero__proof">
              <span>
                <strong>{formatCompact(allProducts.length)}</strong> products to explore
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>11</strong> categories
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>24</strong> fictional founders
              </span>
            </p>
          </div>

          <div className="hero__art">
            <span className="hero-sticker">
              <Mascot />
            </span>
            <span className="hero-burst" aria-hidden="true">
              <svg viewBox="0 0 56 56" width="52" height="52">
                <path d="M28 2 L33 20 L50 12 L38 27 L55 36 L36 36 L38 54 L27 39 L14 52 L19 35 L2 34 L18 26 L8 10 L23 20 Z" fill="#FFD84D" stroke="#171717" strokeWidth="4" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="hero-note hero-note--sign" aria-hidden="true">
              Make it.
              <br />
              Launch it.
              <br />
              <span>Grow it.</span>
              <i />
            </span>
            <Link to="/submit" className="hero-note hero-note--cta">
              <span>Launch your product</span>
              <ArrowRight size={22} strokeWidth={2.8} aria-hidden="true" />
            </Link>
            <span className="hero-spark hero-spark--one" aria-hidden="true" />
            <span className="hero-spark hero-spark--two" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="value-strip-section" aria-label="What you can do on LaunchGecko">
        <div className="container">
          <ul className="value-strip">
            {heroValueProps.map((item) => (
              <li key={item.title} className="value-item">
                <ProductIcon
                  glyph={item.glyph}
                  tone={item.tone}
                  size="sm"
                  className="value-item__icon"
                />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container home-layout">
        <div className="home-main">
          {featuredFiltered.length > 0 && (
            <section className="home-section" id="featured" aria-labelledby="featured-heading">
              <SectionHeading
                id="featured-heading"
                title="Featured Launches"
                action={
                  <Link to={exploreLink} className="text-link">
                    View all
                    <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />
                  </Link>
                }
              />
              <div className="featured-grid">
                {featuredFiltered.map((product) => (
                  <ProductCard key={product.id} product={product} variant="featured" />
                ))}
              </div>
              {(q.trim() || category !== 'All') && featuredFiltered.length < featuredBase.length && (
                <p className="filter-note">
                  Showing {featuredFiltered.length} of {featuredBase.length} featured launches that match your search and
                  filters.
                </p>
              )}
            </section>
          )}

          <section className="home-section" id="all-products" aria-labelledby="all-heading">
            <SectionHeading
              id="all-heading"
              title="All Products"
              description="Fresh tools from indie founders. No featured launches are repeated here."
              action={
                <span className="count-pill">
                  {regularFiltered.length} {regularFiltered.length === 1 ? 'product' : 'products'}
                </span>
              }
            />

            <FilterBar category={category} sort={sort} onCategory={setCategory} onSort={setSort} />

            {(q.trim() || category !== 'All') && (
              <div className="active-filter-note">
                <p>
                  {q.trim() ? (
                    <>
                      Results for <strong>“{q.trim()}”</strong>
                    </>
                  ) : (
                    <>
                      Category: <strong>{category}</strong>
                    </>
                  )}
                  {q.trim() && category !== 'All' && (
                    <>
                      {' '}
                      in <strong>{category}</strong>
                    </>
                  )}
                </p>
                <button type="button" className="text-button" onClick={reset}>
                  <X size={14} strokeWidth={2.8} aria-hidden="true" />
                  Clear search & filters
                </button>
              </div>
            )}

            {pageItems.length > 0 ? (
              <>
                <div className="catalog-grid">
                  {pageItems.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  totalItems={regularFiltered.length}
                  perPage={perPage}
                  perPageOptions={[30, 40, 50]}
                  onPage={setPage}
                  onPerPage={setPerPage}
                  itemLabel="products"
                  scrollTargetId="all-products"
                />
              </>
            ) : (
              <EmptyState
                icon={SearchX}
                title="No products match that search"
                message={
                  featuredFiltered.length > 0
                    ? 'The matching products are featured above. Try a different search or clear your filters to see more.'
                    : 'Try a shorter phrase, a different category, or clear your filters to browse everything again.'
                }
                actionLabel="Clear search & filters"
                onAction={reset}
              />
            )}

            {featuredFiltered.length === 0 && regularFiltered.length === 0 && hasActiveFilters && (
              <p className="filter-note filter-note--center">
                Tip: search by product name, category or a problem you want to solve, like “notes” or “invoices”.
              </p>
            )}
          </section>
        </div>

        <HomeSidebar />
      </div>
    </>
  );
}
