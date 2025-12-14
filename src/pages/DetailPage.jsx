import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auth } from '../database/firebase';
import { addMangaToList, removeMangaFromList, isMangaInList } from '../database/listManga';
import { submitReview, getMangaReviews } from '../database/reviewManga';

const JIKAN_API_URL = 'https://api.jikan.moe/v4/manga';

const COLORS = {
  backgroundDark: '#1A1021',
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
};

function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [manga, setManga] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdded, setIsAdded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(0);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const fetchMangaDetail = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${JIKAN_API_URL}/${id}`);

        if (!response.ok) {
          throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        setManga(data.data);

        if (auth.currentUser) {
          const inList = await isMangaInList(auth.currentUser.uid, parseInt(id));
          setIsAdded(inList);
        }

      } catch (err) {
        console.error('Error fetching manga detail:', err);
        setError(`Failed to load manga details: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      setLoadingReviews(true);
      try {
        const result = await getMangaReviews(parseInt(id));
        console.log('Fetched reviews:', result);
        if (result.success) {
          console.log('Reviews data:', result.data);
          setReviews(result.data);
        }
      } catch (err) {
        console.error('Error fetching reviews:', err);
      } finally {
        setLoadingReviews(false);
      }
    };

    if (id) {
      fetchMangaDetail();
      fetchReviews();
    }
  }, [id]);

  const refreshReviews = async () => {
    setLoadingReviews(true);
    try {
      const result = await getMangaReviews(parseInt(id));
      console.log('Refreshed reviews:', result);
      if (result.success) {
        console.log('Reviews data after refresh:', result.data);
        setReviews(result.data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleAddToList = async () => {
    if (!auth.currentUser) {
      alert('Please login to add manga to your list!');
      navigate('/login');
      return;
    }

    setIsProcessing(true);

    try {
      if (isAdded) {
        const result = await removeMangaFromList(auth.currentUser.uid, manga.mal_id);
        if (result.success) {
          setIsAdded(false);
          alert('Removed from your list!');
        } else {
          alert('Failed to remove from list. Please try again.');
        }
      } else {
        const result = await addMangaToList(auth.currentUser.uid, manga);
        if (result.success) {
          setIsAdded(true);
          alert('Added to your list!');
        } else {
          alert('Failed to add to list. Please try again.');
        }
      }
    } catch (err) {
      console.error('Error updating list:', err);
      alert('An error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getPrimaryAuthor = () => {
    if (!manga?.authors || manga.authors.length === 0) return 'N/A';
    const author = manga.authors.find(a => a.type === 'author');
    if (author) return author.name;
    return manga.authors[0]?.name || 'N/A';
  };

  const formatDate = (dateObj) => {
    if (!dateObj) return 'N/A';

    let dateString = dateObj.string || dateObj;
    
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;

      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return date.toLocaleDateString('en-US', options);
    } catch (err) {
      return dateString;
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!auth.currentUser) {
      alert('Please login to submit a review!');
      navigate('/login');
      return;
    }

    if (!review.trim() || rating === 0) {
      alert('Please provide both a rating and review text!');
      return;
    }

    setIsSubmittingReview(true);

    try {
      const userName = auth.currentUser.displayName || 'Anonymous';
      const result = await submitReview(
        auth.currentUser.uid,
        userName,
        parseInt(id),
        rating,
        review.trim()
      );

      if (result.success) {
        alert('Review submitted successfully!');
        setReview('');
        setRating(0);
        await refreshReviews();
      } else {
        alert('Failed to submit review. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Failed to submit review. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: COLORS.backgroundDark }}
      >
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2" style={{ borderColor: COLORS.primaryPurple }}></div>
          <p className="mt-4 text-lg" style={{ color: COLORS.textMuted }}>Loading manga details...</p>
        </div>
      </div>
    );
  }

  if (error || !manga) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: COLORS.backgroundDark }}
      >
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: COLORS.textWhite }}>
            {error || 'Manga not found'}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
            style={{ backgroundColor: COLORS.primaryPurple, color: COLORS.textWhite }}
          >
            Go Back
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
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-white/80 hover:text-white transition-colors duration-200"
        >
          <span>←</span>
          <span>Back</span>
        </button>
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:hidden mb-3">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h1 className="text-3xl font-black">
                {manga.title}
              </h1>
              <span
                className="px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap"
                style={{
                  backgroundColor: manga.status === 'Publishing' ? '#4CAF50' : '#757575',
                  color: 'white',
                }}
              >
                {manga.status}
              </span>
            </div>
            {manga.title_english && manga.title_english !== manga.title && (
              <p className="text-base mb-2" style={{ color: COLORS.textMuted }}>
                {manga.title_english}
              </p>
            )}
            {manga.title_japanese && (
              <p className="text-sm mb-2" style={{ color: COLORS.textMuted }}>
                {manga.title_japanese}
              </p>
            )}
          </div>
          <div className="lg:w-80 flex flex-col">
            <div
              className="rounded-lg overflow-hidden shadow-2xl mb-4"
              style={{ backgroundColor: COLORS.searchBackground }}
            >
              <img
                src={manga.images.jpg.large_image_url || manga.images.jpg.image_url}
                alt={manga.title}
                className="w-full h-auto"
              />
            </div>
            <button
              onClick={handleAddToList}
              disabled={isProcessing}
              className={`w-full py-3 rounded-lg font-bold mb-4 transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                isAdded ? 'opacity-80' : ''
              }`}
              style={{
                backgroundColor: isAdded ? '#4CAF50' : COLORS.primaryPurple,
                color: COLORS.textWhite,
              }}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>{isAdded ? '✓' : '+'}</span>
                  {isAdded ? 'Added to List' : 'Add to List'}
                </>
              )}
            </button>
            <div
              className="rounded-lg p-5"
              style={{ backgroundColor: COLORS.searchBackground }}
            >
              <h3 className="text-lg font-bold mb-4">Information</h3>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm mb-1" style={{ color: COLORS.textMuted }}>Author</p>
                  <p className="font-semibold">{getPrimaryAuthor()}</p>
                </div>
                <div>
                  <p className="text-sm mb-1" style={{ color: COLORS.textMuted }}>Published</p>
                  <p className="font-semibold">{formatDate(manga.published?.from)}</p>
                </div>
                {manga.volumes && (
                  <div>
                    <p className="text-sm mb-1" style={{ color: COLORS.textMuted }}>Volumes</p>
                    <p className="font-semibold">{manga.volumes}</p>
                  </div>
                )}
                {manga.chapters && (
                  <div>
                    <p className="text-sm mb-1" style={{ color: COLORS.textMuted }}>Chapters</p>
                    <p className="font-semibold">{manga.chapters}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm mb-1" style={{ color: COLORS.textMuted }}>Score</p>
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 text-lg">⭐</span>
                    <span className="font-bold text-lg">
                      {manga.score ? manga.score.toFixed(2) : 'N/A'}
                    </span>
                    {manga.scored_by && (
                      <span className="text-sm" style={{ color: COLORS.textMuted }}>
                        ({manga.scored_by.toLocaleString()} users)
                      </span>
                    )}
                  </div>
                </div>

                {/* Popularity */}
                {manga.popularity && (
                  <div>
                    <p className="text-sm mb-1" style={{ color: COLORS.textMuted }}>Popularity</p>
                    <p className="font-semibold">#{manga.popularity}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex-1">
            <div className="hidden lg:block">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h1 className="text-4xl xl:text-5xl font-black">
                  {manga.title}
                </h1>
                <span
                  className="px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: manga.status === 'Publishing' ? '#4CAF50' : '#757575',
                    color: 'white',
                  }}
                >
                  {manga.status}
                </span>
              </div>
              {manga.title_english && manga.title_english !== manga.title && (
                <p className="text-lg mb-2" style={{ color: COLORS.textMuted }}>
                  {manga.title_english}
                </p>
              )}
              {manga.title_japanese && (
                <p className="text-base mb-4" style={{ color: COLORS.textMuted }}>
                  {manga.title_japanese}
                </p>
              )}
            </div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-3">Synopsis</h2>
              <div
                className="rounded-lg p-5"
                style={{ backgroundColor: COLORS.searchBackground }}
              >
                <p className="text-base leading-relaxed" style={{ color: COLORS.textWhite }}>
                  {manga.synopsis || 'No synopsis available.'}
                </p>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-3">Genres</h2>
              <div className="flex flex-wrap gap-2">
                {manga.genres && manga.genres.length > 0 ? (
                  manga.genres.map((genre) => (
                    <span
                      key={genre.mal_id}
                      className="px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 hover:scale-105 cursor-pointer"
                      style={{
                        backgroundColor: COLORS.primaryPurple,
                        color: COLORS.textWhite,
                      }}
                    >
                      {genre.name}
                    </span>
                  ))
                ) : (
                  <p style={{ color: COLORS.textMuted }}>No genres available</p>
                )}
              </div>
            </div>
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4">Write a Review</h2>
              <form onSubmit={handleSubmitReview}>
                <div
                  className="rounded-lg p-5 mb-4"
                  style={{ backgroundColor: COLORS.searchBackground }}
                >
                  <div className="mb-4">
                    <label className="block text-sm font-semibold mb-2" style={{ color: COLORS.textWhite }}>
                      Your Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="text-3xl transition-transform hover:scale-110 focus:outline-none"
                          style={{ color: star <= rating ? '#FFD700' : COLORS.textMuted }}
                        >
                          ★
                        </button>
                      ))}
                      {rating > 0 && (
                        <span className="ml-2 self-center text-sm" style={{ color: COLORS.textMuted }}>
                          {rating} / 5
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: COLORS.textWhite }}>
                      Your Review
                    </label>
                    <textarea
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      placeholder="Share your thoughts about this manga..."
                      disabled={isSubmittingReview}
                      rows="6"
                      className="w-full px-4 py-3 rounded-lg border-none outline-none resize-none disabled:opacity-50"
                      style={{
                        backgroundColor: COLORS.backgroundDark,
                        color: COLORS.textWhite,
                      }}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview || !review.trim() || rating === 0}
                  className="px-8 py-3 rounded-lg font-bold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                  style={{
                    backgroundColor: COLORS.primaryPurple,
                    color: COLORS.textWhite,
                  }}
                >
                  {isSubmittingReview ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    'Submit Review'
                  )}
                </button>
              </form>
            </div>
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4">
                Reviews ({reviews.length})
              </h2>

              {loadingReviews ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: COLORS.primaryPurple }}></div>
                  <p className="mt-2" style={{ color: COLORS.textMuted }}>Loading reviews...</p>
                </div>
              ) : reviews.length === 0 ? (
                <div
                  className="rounded-lg p-8 text-center"
                  style={{ backgroundColor: COLORS.searchBackground }}
                >
                  <p style={{ color: COLORS.textMuted }}>
                    No reviews yet. Be the first to review this manga!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((reviewItem) => (
                    <div
                      key={reviewItem.id}
                      className="rounded-lg p-5"
                      style={{ backgroundColor: COLORS.searchBackground }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-bold" style={{ color: COLORS.textWhite }}>
                          {reviewItem.userName}
                        </p>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className="text-lg"
                              style={{ color: star <= reviewItem.rating ? '#FFD700' : COLORS.textMuted }}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: COLORS.textWhite }}>
                        {reviewItem.reviewText}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetailPage;
