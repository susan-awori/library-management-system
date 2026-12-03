import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { books, clearList } = useReadingList();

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
              <p className="eyebrow">Continue your visit</p>
              <h2>Need a place to read or study?</h2>
            </div>
            <Link className="button-primary" to="/booking">Book a library space <span aria-hidden="true">→</span></Link>
          </div>
        </>
      )}
    </section>
  );
}
