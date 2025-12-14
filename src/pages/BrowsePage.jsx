import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const JIKAN_API_URL = 'https://api.jikan.moe/v4/manga';

const COLORS = {
  backgroundDark: '#1A1021',
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
};

const GENRES = [
  { id: 1, name: 'Action' },
  { id: 2, name: 'Adventure' },
  { id: 4, name: 'Comedy' },
  { id: 8, name: 'Drama' },
  { id: 10, name: 'Fantasy' },
  { id: 14, name: 'Horror' },
  { id: 7, name: 'Mystery' },
  { id: 22, name: 'Romance' },
  { id: 24, name: 'Sci-Fi' },
  { id: 36, name: 'Slice of Life' },
  { id: 30, name: 'Sports' },
  { id: 37, name: 'Supernatural' },
  { id: 41, name: 'Thriller' },
];

const CATEGORY_LIST = [
  'Romance','Comedy','Drama','Adventure','Sports','Historical','Magic','Harem','Shounen','Seinen','Thriller','Kids','Shoujo','Asia','Demon','Fantasy World','Violence',
  'Fantasy','Action','School Life','Slice of Life','Science Fiction','Music','Supernatural','Mystery','Psychological','Japan','Horror','Earth','Isekai','Martial Arts','Present','Mecha','Super Power','Josei','Military'
];

const buildNameToIdMap = (genres) => {
  const map = new Map();
  const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  genres.forEach(g => map.set(normalize(g.name), g.id));
  return { map, normalize };
};

const { map: GENRE_NAME_TO_ID, normalize: normalizeGenreName } = buildNameToIdMap(GENRES);

function BrowsePage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('trending');
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  const fetchManga = async (cat, genreId = null, page = 1) => {
    setLoading(true);
    setError(null);

    try {
      let url = `${JIKAN_API_URL}?sfw=true&genres_exclude=12,49&limit=25&page=${page}`;
      
      if (genreId) {
        url += `&genres=${genreId}`;
      }

      if (cat === 'popular') {
        url += '&order_by=members&sort=desc';
      } else if (cat === 'rated') {
        url += '&order_by=score&sort=desc';
      } else {
        url += '&order_by=favorites&sort=desc';
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      setResults(data.data || []);
      setHasNextPage(data.pagination?.has_next_page || false);

    } catch (err) {
      console.error('Error fetching manga:', err);
      setError(`Failed to load manga: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchManga(category, selectedGenre, 1);
  }, [category, selectedGenre]);

  const handleNextPage = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchManga(category, selectedGenre, nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      fetchManga(category, selectedGenre, prevPage);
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
      className="min-h-screen pt-24 pb-12"
      style={{ backgroundColor: COLORS.backgroundDark, color: COLORS.textWhite }}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-5">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black mb-2">Browse Manga</h1>
          <p className="text-base sm:text-lg" style={{ color: COLORS.textMuted }}>
            Discover manga by category and genre
          </p>
        </div>
        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => setCategory('trending')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 hover:scale-105 ${
              category === 'trending' ? 'text-white' : 'text-white/60 hover:text-white/80'
            }`}
            style={{
              backgroundColor: category === 'trending' ? COLORS.primaryPurple : COLORS.searchBackground,
            }}
          >
            Trending
          </button>
          <button
            onClick={() => setCategory('popular')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 hover:scale-105 ${
              category === 'popular' ? 'text-white' : 'text-white/60 hover:text-white/80'
            }`}
            style={{
              backgroundColor: category === 'popular' ? COLORS.primaryPurple : COLORS.searchBackground,
            }}
          >
            Most Popular
          </button>
          <button
            onClick={() => setCategory('rated')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 hover:scale-105 ${
              category === 'rated' ? 'text-white' : 'text-white/60 hover:text-white/80'
            }`}
            style={{
              backgroundColor: category === 'rated' ? COLORS.primaryPurple : COLORS.searchBackground,
            }}
          >
            Highest Rated
          </button>
        </div>
        <div className="lg:hidden mb-6">
          <div 
            className="rounded-lg p-4"
            style={{ backgroundColor: COLORS.searchBackground }}
          >
            <h2 className="text-lg font-bold mb-3">
              Genres
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-y-1 gap-x-3 sm:gap-x-4">
              {CATEGORY_LIST.map((name) => {
                const key = name.replace(/\s+/g, '-').toLowerCase();
                const normalized = normalizeGenreName(name);
                const mappedId = GENRE_NAME_TO_ID.get(normalized);
                const isSelected = mappedId ? selectedGenre === mappedId : false;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      if (mappedId) {
                        setSelectedGenre(mappedId);
                      } else {
                        setSelectedGenre(null);
                        console.warn(`Genre filter not available for: ${name}`);
                      }
                    }}
                    className={`text-left px-0 py-1 transition-colors duration-150 text-sm cursor-pointer hover:opacity-80 ${isSelected ? 'font-semibold' : ''}`}
                    style={{
                      color: isSelected ? COLORS.textWhite : COLORS.textMuted,
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1 w-full">
            {error && (
              <div className="mb-6 bg-red-900/30 border border-red-500 text-red-200 px-4 py-3 rounded">
                {error}
              </div>
            )}
            {loading && (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: COLORS.primaryPurple }}></div>
                <p className="mt-4 text-lg" style={{ color: COLORS.textMuted }}>Loading manga...</p>
              </div>
            )}
            {!loading && results.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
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
            )}
            {!loading && results.length === 0 && !error && (
              <div className="text-center py-20">
                <p className="text-xl" style={{ color: COLORS.textMuted }}>
                  No manga found for this selection.
                </p>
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
          </div>
          <div className="hidden lg:block lg:w-64 xl:w-72">
            <div 
              className="rounded-lg p-4 lg:sticky lg:top-24"
              style={{ backgroundColor: COLORS.searchBackground }}
            >
              <h2 className="text-lg font-bold mb-3">
                Genres
              </h2>
              <div className="grid grid-cols-2 gap-y-1 gap-x-4">
                {CATEGORY_LIST.map((name) => {
                  const key = name.replace(/\s+/g, '-').toLowerCase();
                  const normalized = normalizeGenreName(name);
                  const mappedId = GENRE_NAME_TO_ID.get(normalized);
                  const isSelected = mappedId ? selectedGenre === mappedId : false;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (mappedId) {
                          setSelectedGenre(mappedId);
                        } else {
                          setSelectedGenre(null);
                          console.warn(`Genre filter not available for: ${name}`);
                        }
                      }}
                      className={`text-left px-0 py-1 transition-colors duration-150 text-sm cursor-pointer hover:opacity-80 ${isSelected ? 'font-semibold' : ''}`}
                      style={{
                        color: isSelected ? COLORS.textWhite : COLORS.textMuted,
                      }}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BrowsePage;
