import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const COLORS = {
    backgroundDark: '#1A1021',
    textSecondary: '#C7C7C7',
    textWhite: '#FFFFFF',
  };

  return (
    <footer style={{ backgroundColor: COLORS.backgroundDark }} className="py-5 sm:py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <span className="text-xs sm:text-sm" style={{ color: COLORS.textSecondary }}>
              &copy; 2025 MangaDeck. All rights reserved.
            </span>
          </div>
          <div className="text-center md:text-right flex flex-wrap justify-center gap-3 sm:gap-5">
            <Link to="/about" className="no-underline text-xs sm:text-sm hover:opacity-80 transition-opacity" style={{ color: COLORS.textSecondary }}>
              About Us
            </Link>
            <Link to="/terms" className="no-underline text-xs sm:text-sm hover:opacity-80 transition-opacity" style={{ color: COLORS.textSecondary }}>
              Terms of Service
            </Link>
            <Link to="/privacy" className="no-underline text-xs sm:text-sm hover:opacity-80 transition-opacity" style={{ color: COLORS.textSecondary }}>
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;