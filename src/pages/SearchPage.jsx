import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import SearchBar from '../components/searchbar';

const JIKAN_API_URL = 'https://api.jikan.moe/v4/manga';

const COLORS = {
  backgroundDark: '#1A1021',
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
};

function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  const fetchManga = async (searchQuery, page = 1) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setResults([]);
    setError(null);

    try {
      const response = await fetch(
        `${JIKAN_API_URL}?q=${encodeURIComponent(searchQuery.trim())}&sfw=true&genres_exclude=12,49&limit=24&page=${page}`
      );

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      setResults(data.data || []);
      setHasNextPage(data.pagination?.has_next_page || false);

    } catch (err) {
      console.error('Error fetching data from Jikan:', err);
      setError(`Failed to load data: ${err.message}. Please try again later.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      setCurrentPage(1);
      fetchManga(searchQuery, 1);
    }
  }, [searchParams]);

  const handleNextPage = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    const searchQuery = searchParams.get('q');
    fetchManga(searchQuery, nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      const searchQuery = searchParams.get('q');
      fetchManga(searchQuery, prevPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getPrimaryStaff = (manga) => {
    if (!manga.authors || manga.authors.length === 0) return 'N/A';
    const author = manga.authors.find(a => a.type === 'author');
    if (author) return author.name;
    const artist = manga.authors.find(a => a.type === 'artist');
    if (artist) return artist.name;
    return manga.authors[0]?.name || 'N/A';
  };

  return (
    <div
      className="min-h-screen pt-24 pb-12 flex flex-col items-center"
      style={{ backgroundColor: COLORS.backgroundDark, color: COLORS.textWhite }}
    >
      <div className="w-full max-w-7xl px-4 sm:px-5">
        <div className="flex justify-center mb-8">
          <SearchBar className="w-full sm:w-4/5 md:w-3/5 max-w-2xl" placeholder="What are you searching for?" />
        </div>
        {error && (
          <div className="max-w-2xl mx-auto mb-8 bg-red-900/30 border border-red-500 text-red-200 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {loading && (
          <div className="mt-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: COLORS.primaryPurple }}></div>
            <p className="mt-4 text-lg" style={{ color: COLORS.textMuted }}>Searching for manga...</p>
          </div>
        )}
        {!loading && results.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-left">
              Search Results for "<span style={{ color: COLORS.primaryPurple }}>{searchParams.get('q')}</span>" ({results.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
              {results.map((manga) => (
                <div
                  key={manga.mal_id}
                  onClick={() => navigate(`/manga/${manga.mal_id}`)}
                  className="rounded-lg overflow-hidden shadow-lg transition-transform hover:scale-105 hover:shadow-2xl cursor-pointer"
                  style={{ backgroundColor: COLORS.searchBackground }}
                >
                  <div className="relative" style={{ paddingTop: '142%' }}>
                    <img
                      src={manga.images.jpg.large_image_url || manga.images.jpg.image_url}
                      alt={manga.title}
                      className="absolute top-0 left-0 w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-sm mb-1 line-clamp-2 text-left" style={{ color: COLORS.textWhite }}>
                      {manga.title}
                    </h3>
                    <p className="text-xs mb-2 text-left" style={{ color: COLORS.textMuted }}>
                      By: {getPrimaryStaff(manga)}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-yellow-400 text-sm mr-1">⭐</span>
                        <span className="text-xs font-semibold" style={{ color: COLORS.textWhite }}>
                          {manga.score ? manga.score.toFixed(1) : 'N/A'}
                        </span>
                      </div>
                      {manga.status && (
                        <span className="text-xs px-2 py-1 rounded" style={{
                          backgroundColor: manga.status === 'Publishing' ? '#4CAF50' : '#757575',
                          color: 'white'
                        }}>
                          {manga.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {!loading && results.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className="px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
              style={{
                backgroundColor: COLORS.searchBackground,
                color: COLORS.textWhite,
              }}
            >
              <span>←</span>
              Previous
            </button>

            <button
              onClick={handleNextPage}
              disabled={!hasNextPage}
              className="px-9.5 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
              style={{
                backgroundColor: hasNextPage ? COLORS.primaryPurple : COLORS.searchBackground,
                color: COLORS.textWhite,
              }}
            >
              Next
              <span>→</span>
            </button>
          </div>
        )}
        {!loading && results.length === 0 && searchParams.get('q') && !error && (
          <div className="mt-12 text-center">
            <p className="text-xl" style={{ color: COLORS.textMuted }}>
              ❌ No results found for "<strong>{searchParams.get('q')}</strong>".
            </p>
            <p className="mt-2" style={{ color: COLORS.textMuted }}>
              Try searching with a different title.
            </p>
          </div>
        )}
        {!loading && !searchParams.get('q') && (
          <div className="mt-12 text-center">
            <p className="text-lg" style={{ color: COLORS.textMuted }}>
              🔍 Enter a manga title above to start searching!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchPage;
