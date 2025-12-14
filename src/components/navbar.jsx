import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../database/firebase';

function AppNavbar({ isLoggedIn }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsMobileMenuOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const navLinkClass = "text-white/90 hover:text-white font-medium px-3 transition-colors duration-200";
  
  return (
    <nav className="w-full py-4 md:py-3 relative bg-[#1A1021] shadow-sm" style={{ backgroundColor: '#1A1021' }}>
      <div className="w-full max-w-7xl px-5 mx-auto relative flex items-center justify-center h-16 md:h-14">
        <Link 
          to="/" 
          className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center gap-2 text-white font-extrabold text-2xl hover:opacity-90 transition-opacity"
        >
          <span className="text-[28px]" style={{ color: '#8B3DFF' }}></span>
          MangaList
        </Link>
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className={navLinkClass}>Home</Link>
          <Link to="/browse" className={navLinkClass}>Browse</Link>
          
          {isLoggedIn && (
            <>
              <Link to="/mylist" className={navLinkClass}>My List</Link>
              <Link to="/profile" className={navLinkClass}>Profile</Link>
            </>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3 absolute right-5 top-1/2 -translate-y-1/2">
          {!isLoggedIn ? (
            <>
              <Link
                to="/login"
                className="text-white font-semibold px-6 py-2 rounded-lg transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#241E2E' }}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="text-white font-bold px-6 py-2 rounded-lg transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#8B3DFF' }}
              >
                Sign Up
              </Link>
            </>
          ) : (
            <button
               onClick={handleLogout}
               className="text-white font-semibold px-6 py-2 rounded-lg transition-opacity hover:opacity-90"
               style={{ backgroundColor: '#241E2E' }}
             >
               Logout
             </button>
          )}
        </div>

        <button 
          className="md:hidden text-white focus:outline-none absolute right-5 top-1/2 -translate-y-1/2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute left-0 right-0 px-5 pt-4 pb-6 flex flex-col gap-4 bg-[#1A1021] shadow-lg z-40" style={{ backgroundColor: '#1A1021' }}>
          <Link to="/" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
          <Link to="/browse" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>Browse</Link>
          
          {isLoggedIn && (
            <>
              <Link to="/mylist" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>My List</Link>
              <Link to="/profile" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>Profile</Link>
            </>
          )}

          <div className="border-t border-gray-700 my-2 pt-4 flex flex-col gap-3">
             {!isLoggedIn ? (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center text-white font-semibold px-6 py-2 rounded-lg"
                    style={{ backgroundColor: '#241E2E' }}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/signup" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center text-white font-bold px-6 py-2 rounded-lg"
                    style={{ backgroundColor: '#8B3DFF' }}
                  >
                    Sign Up
                  </Link>
                </>
             ) : (
                <button 
                  onClick={handleLogout}
                  className="text-center text-white font-semibold px-6 py-2 rounded-lg"
                  style={{ backgroundColor: '#241E2E' }}
                >
                  Logout
                </button>
             )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default AppNavbar;