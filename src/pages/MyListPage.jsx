import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../database/firebase';
import { getUserMangaList, removeMangaFromList } from '../database/listManga';

const COLORS = {
  backgroundDark: '#1A1021',
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
};

function MyListPage() {
  const navigate = useNavigate();
  const [mangaList, setMangaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const fetchUserList = async () => {
      if (!auth.currentUser) {
        navigate('/login');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await getUserMangaList(auth.currentUser.uid);
        if (result.success) {
          setMangaList(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        console.error('Error fetching manga list:', err);
        setError('Failed to load your manga list.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserList();
  }, [navigate]);

  const handleRemove = async (mangaId, e) => {
    e.stopPropagation();

    if (!auth.currentUser) return;

    const confirmRemove = window.confirm('Remove this manga from your list?');
    if (!confirmRemove) return;

    setRemovingId(mangaId);

    try {
      const result = await removeMangaFromList(auth.currentUser.uid, mangaId);
      if (result.success) {
        setMangaList(prevList => prevList.filter(manga => manga.mangaId !== mangaId));
      } else {
        alert('Failed to remove manga. Please try again.');
      }
    } catch (err) {
      console.error('Error removing manga:', err);
      alert('An error occurred. Please try again.');
    } finally {
      setRemovingId(null);
    }
  };

  const handleCardClick = (mangaId) => {
    navigate(`/manga/${mangaId}`);
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: COLORS.backgroundDark }}
      >
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2" style={{ borderColor: COLORS.primaryPurple }}></div>
          <p className="mt-4 text-lg" style={{ color: COLORS.textMuted }}>Loading your list...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center px-4"
        style={{ backgroundColor: COLORS.backgroundDark }}
      >
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: COLORS.textWhite }}>
            Error: {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
            style={{ backgroundColor: COLORS.primaryPurple, color: COLORS.textWhite }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen pt-24 pb-12"
      style={{ backgroundColor: COLORS.backgroundDark, color: COLORS.textWhite }}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-5">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2">
            My List
          </h1>
          <p className="text-lg" style={{ color: COLORS.textMuted }}>
            {mangaList.length === 0 
              ? 'Your manga list is empty'
              : `${mangaList.length} manga${mangaList.length !== 1 ? 's' : ''} in your list`
            }
          </p>
        </div>
        {mangaList.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-xl mb-4" style={{ color: COLORS.textMuted }}>
              You haven't added any manga to your list yet.
            </p>
            <button
              onClick={() => navigate('/browse')}
              className="px-8 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
              style={{ backgroundColor: COLORS.primaryPurple, color: COLORS.textWhite }}
            >
              Browse Manga
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
            {mangaList.map((manga) => (
              <div
                key={manga.id}
                onClick={() => handleCardClick(manga.mangaId)}
                className="rounded-lg overflow-hidden shadow-lg transition-transform hover:scale-105 hover:shadow-2xl cursor-pointer relative group"
                style={{ backgroundColor: COLORS.searchBackground }}
              >
                <div className="relative" style={{ paddingTop: '142%' }}>
                  <img
                    src={manga.imageUrl}
                    alt={manga.title}
                    className="absolute top-0 left-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                  <button
                    onClick={(e) => handleRemove(manga.mangaId, e)}
                    disabled={removingId === manga.mangaId}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 disabled:opacity-50"
                    title="Remove from list"
                  >
                    {removingId === manga.mangaId ? (
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      '×'
                    )}
                  </button>
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-sm mb-1 line-clamp-2 text-left" style={{ color: COLORS.textWhite }}>
                    {manga.title}
                  </h3>
                  <p className="text-xs mb-2 text-left" style={{ color: COLORS.textMuted }}>
                    By: {manga.author}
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
      </div>
    </div>
  );
}

export default MyListPage;
