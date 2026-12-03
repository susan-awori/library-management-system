import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onSearch(value.trim()), 350);
    return () => window.clearTimeout(timeoutId);
  }, [value, onSearch]);

  return (
    <label className="search-field">
      <span className="sr-only">Search by book title or author</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </svg>
      <input
        type="search"
        placeholder="Search title or author..."
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      {value && (
        <button className="clear-search" type="button" onClick={() => setValue('')} aria-label="Clear search">
          ×
        </button>
      )}
    </label>
  );
}
