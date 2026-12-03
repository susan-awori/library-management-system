import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { fetchApi } from '../api.js';

export default function HomePage() {
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchApi('/genres', { signal: controller.signal })
      .then(setGenres)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setGenresError(error.message);
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="catalog-page page-wrap">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">The library collection</p>
          <h1>Find your next<br /><em>favorite read.</em></h1>
          <p className="hero-description">
            Explore stories, ideas, and new worlds from the shelves of your library.
          </p>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <span className="sun-shape" />
          <span className="book-shape book-shape-one" />
          <span className="book-shape book-shape-two" />
          <span className="book-shape book-shape-three" />
          <span className="plant-shape">✳</span>
        </div>
      </section>

      <section className="catalog" aria-labelledby="catalog-heading">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">A world between covers</p>
            <h2 id="catalog-heading">Browse the collection</h2>
          </div>
          <span className="collection-note">Curated for curious minds</span>
        </div>

        <div className="catalog-controls">
          <SearchBar onSearch={setSearch} />
          <label className="genre-select-wrap">
            <span className="sr-only">Filter by genre</span>
            <select
              aria-label="Filter by genre"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
          </label>
        </div>
        {genresError && (
          <p className="inline-notice" role="status">
            Genre options are unavailable: {genresError}
          </p>
        )}
        <BookGrid genreId={genreId} search={search} />
      </section>
    </div>
  );
}
