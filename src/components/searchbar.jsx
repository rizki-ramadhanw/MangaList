import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const COLORS = {
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
};

function SearchBar({ className = '', placeholder = 'What are you searching for?', autoFocus = false }) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <form onSubmit={handleSearch} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <svg 
          className="absolute left-4 w-5 h-5 pointer-events-none"
          style={{ color: COLORS.textMuted }}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="w-full pl-12 pr-4 py-3 rounded-lg outline-none transition-all duration-200 text-base placeholder:text-gray-400"
          style={{ 
            backgroundColor: COLORS.searchBackground, 
            color: COLORS.textWhite,
            border: `1px solid ${COLORS.searchBackground}`
          }}
          onFocus={(e) => {
            e.target.style.borderColor = COLORS.primaryPurple;
            e.target.style.boxShadow = `0 0 0 2px ${COLORS.primaryPurple}40`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = COLORS.searchBackground;
            e.target.style.boxShadow = 'none';
          }}
        />
      </div>
    </form>
  );
}

export default SearchBar;
