import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api.js';
import BookCard from '../components/BookCard.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { books, clearList } = useReadingList();
  const [requestError, setRequestError] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function requestBooks() {
    const token = window.localStorage.getItem('accessToken');
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }

    setRequestError('');
    setRequestMessage('');
    setSubmitting(true);
    try {
      const requests = await fetchApi('/borrow-requests', {
        method: 'POST',
        token,
        body: { bookIds: books.map((book) => book.id) },
      });
      clearList();
      setRequestMessage(`Borrow request submitted for ${requests.length} ${requests.length === 1 ? 'book' : 'books'}.`);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-wrap reading-list-page">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">Keep your discoveries close</p>
          <h1>My reading list</h1>
        </div>
        {books.length > 0 && (
          <button className="button-quiet" type="button" onClick={clearList}>Clear list</button>
        )}
      </div>
      {requestError && <p className="form-error" role="alert">{requestError}</p>}
      {requestMessage && <p className="form-notice" role="status">{requestMessage}</p>}
      {books.length === 0 ? (
        <div className="message-panel empty-state">
          <span className="empty-icon" aria-hidden="true">♡</span>
          <p className="eyebrow">A shelf of your own</p>
          <h2>Your reading list is empty.</h2>
          <p>Add books from the catalog to keep them handy.</p>
          <Link className="button-primary" to="/">Browse the collection <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <>
          <p className="list-summary">{books.length} {books.length === 1 ? 'book' : 'books'} saved for later.</p>
          <div className="book-grid">
            {books.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
          <div className="booking-callout">
            <div>
              <p className="eyebrow">Ready to borrow?</p>
              <h2>Send these books to the library team.</h2>
            </div>
            <div className="reading-list-actions">
              <button
                className="button-primary"
                type="button"
                onClick={requestBooks}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Request selected books'}
              </button>
              <Link className="button-secondary" to="/booking">Book a space</Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
