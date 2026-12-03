import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Open Shelf home">
            <span className="brand-mark" aria-hidden="true">O</span>
            <span>open shelf</span>
          </Link>
          <span className="header-note">Your next chapter starts here</span>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span>Open Shelf Library</span>
        <span>Find a story worth staying for.</span>
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <section className="message-panel">
      <p className="eyebrow">Page not found</p>
      <h1>This page isn’t on our shelves.</h1>
      <Link className="text-link" to="/">Return to the catalog</Link>
    </section>
  );
}
