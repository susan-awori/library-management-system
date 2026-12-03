import { useEffect, useState } from 'react';
import { fetchApi } from '../api.js';
import BookCard from './BookCard.jsx';

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: '100' });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    setLoading(true);
    setError('');
    fetchApi(`/books?${params.toString()}`, { signal: controller.signal })
      .then(setBooks)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books" aria-busy="true">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="book-skeleton" key={index}>
            <span className="skeleton-cover" />
            <span className="skeleton-line skeleton-line-short" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line-small" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="message-panel message-error" role="alert">
        <p className="eyebrow">A little hiccup</p>
        <h3>We couldn’t load the collection.</h3>
        <p>{error}</p>
        <button className="button-secondary" type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="message-panel empty-state">
        <span className="empty-icon" aria-hidden="true">⌕</span>
        <p className="eyebrow">No matches found</p>
        <h3>Nothing on this shelf just yet.</h3>
        <p>Try a different title, author, or genre.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {books.map((book) => <BookCard key={book.id} book={book} />)}
    </div>
  );
}
