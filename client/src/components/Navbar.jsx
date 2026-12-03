import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { books } = useReadingList();
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(window.localStorage.getItem('accessToken')));

  useEffect(() => {
    const syncAuthState = () => setIsLoggedIn(Boolean(window.localStorage.getItem('accessToken')));
    window.addEventListener('storage', syncAuthState);
    window.addEventListener('auth-change', syncAuthState);
    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener('auth-change', syncAuthState);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Open Shelf home">
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>open shelf</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link className="nav-reading-list" to="/reading-list">
            Reading list <span className="reading-list-count">{books.length}</span>
          </Link>
          <Link className="nav-booking" to="/booking">Book a space</Link>
          {isLoggedIn
            ? <button className="nav-auth" type="button" onClick={() => {
              window.localStorage.removeItem('accessToken');
              window.location.assign('/');
            }}>Log out</button>
            : <Link className="nav-auth" to="/login">Log in</Link>}
        </nav>
      </div>
    </header>
  );
}
