import React from 'react';
import SearchBar from '../components/searchbar';

const COLORS = {
  backgroundDark: '#1A1021',
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
};

function StartingPage() {
  return (
    <div
      className="min-h-screen pt-24 flex flex-col items-center text-center"
      style={{ backgroundColor: COLORS.backgroundDark, color: COLORS.textWhite }}
    >
      <div className="w-full max-w-7xl px-4 sm:px-5">
        <h1
          className="font-black mb-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl"
        >
          Find Your Next Favorite Manga
        </h1>
        <p
          className="text-base sm:text-lg md:text-xl mb-8 sm:mb-12"
          style={{ color: COLORS.textMuted }}
        >
          Discover and track your reading journey with the largest manga database.
        </p>

        <div className="flex justify-center mb-5">
          <SearchBar className="w-full sm:w-4/5 md:w-3/5 max-w-2xl" placeholder="What are you searching for?" />
        </div>
      </div>
    </div>
  );
}

export default StartingPage;
