import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverColors = ['cover-terracotta', 'cover-olive', 'cover-blue', 'cover-plum', 'cover-gold'];

export default function BookCard({ book }) {
  const coverClass = coverColors[book.id % coverColors.length];
  const { books, addBook, removeBook } = useReadingList();
  const isSaved = books.some((savedBook) => String(savedBook.id) === String(book.id));

  return (
    <article className="book-card">
      <Link className="book-cover-link" to={`/books/${book.id}`} aria-label={`View ${book.title}`}>
        <div className={`book-cover ${coverClass}`}>
          <span className="cover-topline">{book.genre?.name || 'From the collection'}</span>
          <span className="cover-title">{book.title}</span>
          <span className="cover-rule" />
          <span className="cover-author">{book.author}</span>
          <span className="cover-spine" />
        </div>
      </Link>
      <div className="book-card-info">
        <div>
          <p className="book-genre">{book.genre?.name || 'Library collection'}</p>
          <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
          <p className="book-author">by {book.author}</p>
        </div>
        <div className="book-card-actions">
          <button
            className={`reading-list-toggle${isSaved ? ' is-saved' : ''}`}
            type="button"
            aria-pressed={isSaved}
            onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}
          >
            {isSaved ? 'Remove from list' : 'Add to list'}
          </button>
          <Link className="card-arrow" to={`/books/${book.id}`} aria-label={`More about ${book.title}`}>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
