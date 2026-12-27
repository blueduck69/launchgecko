import { Search, X } from 'lucide-react';
import type { FormEvent, RefObject } from 'react';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  inputRef?: RefObject<HTMLInputElement>;
  id?: string;
  label?: string;
  buttonLabel?: string;
}

export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search products, categories, founders…',
  inputRef,
  id = 'product-search',
  label = 'Search products',
  buttonLabel = 'Search',
}: SearchFieldProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.();
  };

  return (
    <form className="search-field" role="search" onSubmit={handleSubmit}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search size={21} strokeWidth={2.4} className="search-field__icon" aria-hidden="true" />
      <input
        id={id}
        ref={inputRef}
        type="search"
        className="search-field__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
      />
      {value && (
        <button
          type="button"
          className="search-field__clear"
          aria-label="Clear search"
          onClick={() => onChange('')}
        >
          <X size={16} strokeWidth={2.8} aria-hidden="true" />
        </button>
      )}
      <button type="submit" className="btn btn--primary search-field__submit">
        {buttonLabel}
      </button>
    </form>
  );
}
