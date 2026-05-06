import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Navbar = () => {
  const { cart } = useCart();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Body Care', path: '/body-care' },
    { name: 'Shop All', path: '/shop' },
    { name: 'Summer', path: '/summer' },
    { name: 'Winter', path: '/winter' },
    { name: 'Rainy', path: '/rainy' },
    ...(user?.role === 'admin' ? [{ name: 'Admin', path: '/admin' }] : []),
  ];

  const cartItemCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="glass-nav sticky top-0 z-50 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex justify-between items-center h-20">

          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-extrabold tracking-tighter text-black dark:text-white flex items-center gap-3 hover:opacity-80 transition-opacity">
              <span className="w-10 h-10 bg-gradient-to-br from-black to-gray-800 dark:from-white dark:to-gray-200 text-white dark:text-black rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 hover:shadow-lg">✨</span>
              <span className="hidden sm:inline">SEASONAL BEAUTY</span>
              <span className="sm:hidden">SEASONAL</span>
            </Link>
          </div>

          {/* Center Links (Desktop) */}
          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-sm font-semibold tracking-wide uppercase relative py-2 transition-colors duration-300 ${isActive ? 'text-black dark:text-white' : 'text-gray-400 hover:text-black dark:hover:text-white'
                    }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-0 w-full h-[2px] bg-black dark:bg-white rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4 lg:gap-6">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors text-lg"
              title="Toggle theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            {user ? (
              <button
                onClick={logout}
                className="hidden sm:block premium-button-secondary text-xs px-4 py-2"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="hidden sm:block premium-button-secondary text-xs px-4 py-2"
              >
                Login
              </Link>
            )}
            <Link to="/cart" className="flex items-center gap-2 group hover:opacity-80 transition-opacity">
              <div className="relative">
                <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <motion.span 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-black dark:bg-white text-white dark:text-black text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center"
              >
                {cartItemCount}
              </motion.span>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;