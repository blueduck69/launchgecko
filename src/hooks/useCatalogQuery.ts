import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  isCategory,
  isSortOption,
  type Category,
  type SortOption,
} from '../data/products';

export type CategoryFilter = Category | 'All';

interface CatalogQueryOptions {
  defaultPerPage: number;
  perPageOptions: readonly number[];
  defaultSort?: SortOption;
}

export interface CatalogQuery {
  q: string;
  category: CategoryFilter;
  sort: SortOption;
  page: number;
  perPage: number;
  setQ: (value: string) => void;
  setCategory: (value: CategoryFilter) => void;
  setSort: (value: SortOption) => void;
  setPage: (value: number) => void;
  setPerPage: (value: number) => void;
  reset: () => void;
  focusParam: string | null;
}

export function useCatalogQuery(options: CatalogQueryOptions): CatalogQuery {
  const { defaultPerPage, perPageOptions, defaultSort = 'trending' } = options;
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const categoryParam = searchParams.get('category');
  const category: CategoryFilter = isCategory(categoryParam) ? categoryParam : 'All';
  const sortParam = searchParams.get('sort');
  const sort: SortOption = isSortOption(sortParam) ? sortParam : defaultSort;
  const perPageParam = Number(searchParams.get('perPage'));
  const perPage = perPageOptions.includes(perPageParam) ? perPageParam : defaultPerPage;
  const pageParam = Number(searchParams.get('page'));
  const page = Number.isFinite(pageParam) && pageParam >= 1 ? Math.floor(pageParam) : 1;
  const focusParam = searchParams.get('focus');

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(changes)) {
            if (value === null || value === '') next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setQ = useCallback(
    (value: string) => update({ q: value.trim() ? value : null, page: null, focus: null }),
    [update],
  );
  const setCategory = useCallback(
    (value: CategoryFilter) => update({ category: value === 'All' ? null : value, page: null }),
    [update],
  );
  const setSort = useCallback(
    (value: SortOption) => update({ sort: value === defaultSort ? null : value, page: null }),
    [update, defaultSort],
  );
  const setPage = useCallback(
    (value: number) => update({ page: value <= 1 ? null : String(value) }),
    [update],
  );
  const setPerPage = useCallback(
    (value: number) => update({ perPage: value === defaultPerPage ? null : String(value), page: null }),
    [update, defaultPerPage],
  );
  const reset = useCallback(
    () => update({ q: null, category: null, sort: null, page: null, perPage: null, focus: null }),
    [update],
  );

  return useMemo(
    () => ({
      q,
      category,
      sort,
      page,
      perPage,
      setQ,
      setCategory,
      setSort,
      setPage,
      setPerPage,
      reset,
      focusParam,
    }),
    [q, category, sort, page, perPage, setQ, setCategory, setSort, setPage, setPerPage, reset, focusParam],
  );
}
