import { useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SearchX, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCatalogQuery } from '../hooks/useCatalogQuery';
import { matchesQuery, productSorters } from '../data/products';
import { EmptyState, PageHeader } from '../components/Feedback';
import { FilterBar } from '../components/FilterBar';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { SearchField } from '../components/SearchField';
import { HomeSidebar } from '../components/HomeSidebar';

export function ExplorePage() {
  const { allProducts } = useApp();
  const location = useLocation();
  const searchRef = useRef<HTMLInputElement>(null);
  const query = useCatalogQuery({ defaultPerPage: 12, perPageOptions: [12, 24, 36] });
  const { q, category, sort, page, perPage, setQ, setCategory, setSort, setPage, setPerPage, reset, focusParam } = query;

  useEffect(() => {
    if (focusParam === 'search') {
      searchRef.current?.focus();
      searchRef.current?.scrollIntoView({ block: 'center' });
    }
  }, [focusParam, location.key]);

  const filtered = useMemo(
    () =>
      productSorters[sort](
        sort,
        allProducts.filter(
          (product) => (category === 'All' || product.category === category) && matchesQuery(product, q),
        ),
      ),
    [allProducts, category, q, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const scrollToResults = () => {
    const target = document.getElementById('explore-results');
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      <PageHeader
        eyebrow="Explore the catalog"
        title="Find your next favourite tool."
        description={`Browse ${allProducts.length} products from indie founders. Search by name or problem, filter by category and sort until you find something useful.`}
        accent="yellow"
      >
        <SearchField
          id="explore-search"
          inputRef={searchRef}
          value={q}
          onChange={setQ}
          onSubmit={scrollToResults}
          placeholder="Search products…"
          label="Search all products"
        />
      </PageHeader>

      <div className="container page-body explore-layout">
        <section className="explore-main" id="explore-results" aria-labelledby="explore-results-heading">
          <div className="results-head">
            <div>
              <p className="eyebrow">The full catalog</p>
              <h2 id="explore-results-heading" className="results-title">
                {q.trim() ? (
                  <>
                    Results for “{q.trim()}”
                  </>
                ) : category !== 'All' ? (
                  <>{category} products</>
                ) : (
                  'Every product'
                )}
              </h2>
            </div>
            <span className="count-pill">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            </span>
          </div>

          <FilterBar category={category} sort={sort} onCategory={setCategory} onSort={setSort} />

          {(q.trim() || category !== 'All') && (
            <div className="active-filter-note">
              <p>
                {category !== 'All' && (
                  <>
                    Category: <strong>{category}</strong>
                  </>
                )}
                {category !== 'All' && q.trim() && ' · '}
                {q.trim() && (
                  <>
                    Search: <strong>“{q.trim()}”</strong>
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
              <div className="catalog-grid catalog-grid--explore">
                {pageItems.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filtered.length}
                perPage={perPage}
                perPageOptions={[12, 24, 36]}
                onPage={setPage}
                onPerPage={setPerPage}
                itemLabel="products"
                scrollTargetId="explore-results"
              />
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="Nothing here yet"
              message="No products match that combination. Try a shorter search, another category or a different sort."
              actionLabel="Clear search & filters"
              onAction={reset}
            />
          )}
        </section>

        <HomeSidebar />
      </div>
    </>
  );
}
