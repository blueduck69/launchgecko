import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPageList } from '../lib/format';
import { classNames } from '../lib/format';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
  perPageOptions: readonly number[];
  onPage: (page: number) => void;
  onPerPage: (perPage: number) => void;
  itemLabel?: string;
  scrollTargetId?: string;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  perPage,
  perPageOptions,
  onPage,
  onPerPage,
  itemLabel = 'products',
  scrollTargetId,
}: PaginationProps) {
  const start = totalItems === 0 ? 0 : (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, totalItems);
  const pages = getPageList(page, Math.max(1, totalPages));
  const displayLabel = totalItems === 1 ? itemLabel.replace(/s$/, '') : itemLabel;

  const scrollToTarget = () => {
    if (!scrollTargetId) return;
    const target = document.getElementById(scrollTargetId);
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const goTo = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    onPage(nextPage);
    scrollToTarget();
  };

  return (
    <div className="pagination-wrap">
      <div className="pagination-summary">
        <p aria-live="polite">
          Showing <strong>{start === 0 ? 0 : start === end ? start : `${start}–${end}`}</strong> of{' '}
          <strong>{totalItems}</strong> {displayLabel}
        </p>
        <label className="per-page">
          <span>Per page</span>
          <span className="select-wrap select-wrap--small">
            <select
              className="select select--small"
              value={perPage}
              onChange={(event) => {
                onPerPage(Number(event.target.value));
                scrollToTarget();
              }}
              aria-label={`${itemLabel} per page`}
            >
              {perPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronRight size={14} strokeWidth={2.6} aria-hidden="true" className="select-wrap__rotate" />
          </span>
        </label>
      </div>

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button
            type="button"
            className="page-btn page-btn--nav"
            disabled={page <= 1}
            onClick={() => goTo(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={17} strokeWidth={2.8} aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="page-numbers">
            {pages.map((item, index) =>
              item === 'dots' ? (
                <span key={`dots-${index}`} className="page-dots" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={classNames('page-btn', 'page-btn--number', item === page && 'is-active')}
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  onClick={() => goTo(item)}
                >
                  {item}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            className="page-btn page-btn--nav"
            disabled={page >= totalPages}
            onClick={() => goTo(page + 1)}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight size={17} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
