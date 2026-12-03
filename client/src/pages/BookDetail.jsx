import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchApi } from '../api.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const { books, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isSaved = books.some((savedBook) => String(savedBook.id) === String(id));

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetchApi(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setBook)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="page-wrap detail-page">
        <p className="loading-message" role="status">Finding this book on the shelves...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrap detail-page">
        <Link className="back-link" to="/">← Back to collection</Link>
        <section className="message-panel message-error" role="alert">
          <p className="eyebrow">Book unavailable</p>
          <h1>We couldn’t find that book.</h1>
          <p>{error}</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page-wrap detail-page">
      <Link className="back-link" to="/">← Back to collection</Link>
      <article className="detail-layout">
        <div className="detail-art">
          <div className="detail-book">
            <span className="detail-book-overline">{book.genre?.name || 'From the collection'}</span>
            <h1>{book.title}</h1>
            <span className="detail-book-divider" />
            <p>{book.author}</p>
          </div>
          <span className="detail-art-caption">A story waiting to be discovered</span>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">The details</p>
          <h2>{book.title}</h2>
          <p className="detail-author">Written by <strong>{book.author}</strong></p>
          <p className="detail-description">
            Discover <em>{book.title}</em>, part of our {book.genre?.name || 'library'} collection.
            Visit the library to explore this book and find your next great read.
          </p>
          <dl className="book-facts">
            <div>
              <dt>Genre</dt>
              <dd>{book.genre?.name || 'Not specified'}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div>
              <dt>Copies in collection</dt>
              <dd>{book.totalCopies}</dd>
            </div>
            <div>
              <dt>Catalog number</dt>
              <dd>OS-{String(book.id).padStart(4, '0')}</dd>
            </div>
          </dl>
          <div className="detail-actions">
            <Link className="button-primary" to="/">Explore more books <span aria-hidden="true">→</span></Link>
            <button
              className="button-secondary"
              type="button"
              aria-pressed={isSaved}
              onClick={() => (isSaved ? removeBook(id) : addBook(book))}
            >
              {isSaved ? 'Remove from reading list' : 'Add to reading list'}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
