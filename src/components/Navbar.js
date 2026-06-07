import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import OrderLocationModal from './OrderLocationModal';
import PremiumUpgradeModal from './PremiumUpgradeModal';

const Navbar = () => {
  const { cart } = useCart();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout, isPremium } = useAuth();
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [orderDone, setOrderDone] = useState(null);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Skin Quiz', path: '/routine-builder' },
    { name: 'Body Care', path: '/body-care' },
    { name: 'Shop All', path: '/shop' },
    { name: 'Summer', path: '/summer' },
    { name: 'Winter', path: '/winter' },
    { name: 'Rainy', path: '/rainy' },
    ...(user?.role === 'admin' ? [{ name: 'Admin', path: '/admin' }] : []),
  ];

  const cartItemCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <>
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="glass-nav sticky top-0 z-50 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="text-sm font-black tracking-[0.25em] text-black dark:text-white flex items-center gap-2 hover:opacity-80 transition-opacity font-serif">
              <span className="text-[#C9A84C] text-lg font-normal">✦</span>
              <span>S E A S O N A L</span>
            </Link>
          </div>

          {/* Center Links (Desktop) */}
          <div className="hidden lg:flex items-center space-x-4 xl:space-x-6">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              const isSeasonLink = ['Summer', 'Winter', 'Rainy'].includes(link.name);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-[10px] font-bold tracking-[0.12em] xl:tracking-[0.2em] uppercase relative py-1 transition-colors duration-300 ${
                    isSeasonLink ? 'hidden xl:inline-block' : 'inline-block'
                  } ${
                    isActive ? 'text-black dark:text-white' : 'text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-0 w-full h-[1px] bg-[#C9A84C] rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3.5 sm:gap-4">
            {/* Premium Button or Badge */}
            {isPremium ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="hidden md:flex items-center gap-1.5 rounded-full border border-[#C9A84C]/30 bg-[rgba(201,168,76,0.06)] px-3 py-1"
              >
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#C9A84C]">✦ PREMIUM</span>
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowUpgradeModal(true)}
                className="hidden md:flex items-center gap-1.5 border border-[#C9A84C] hover:bg-[#C9A84C] hover:text-black px-3.5 py-1.5 rounded-full text-[#C9A84C] font-extrabold text-[9px] uppercase tracking-[0.16em] transition-all duration-300"
                style={{ background: 'transparent' }}
              >
                👑 Go Premium
              </motion.button>
            )}

            {/* Order Now Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowOrderModal(true)}
              className="hidden sm:flex items-center gap-1.5 border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white text-black dark:text-white px-3.5 py-1.5 rounded-full font-extrabold text-[9px] uppercase tracking-[0.16em] transition-all duration-300"
              style={{ background: 'transparent' }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Order Now
            </motion.button>
            
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors text-base"
              title="Toggle theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>

            {user ? (
              <button
                onClick={logout}
                className="hidden sm:block border border-red-500/20 hover:bg-red-500/5 text-red-500 text-[9px] font-extrabold uppercase tracking-[0.16em] px-3.5 py-1.5 rounded-full transition-all duration-300"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="hidden sm:block border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white text-black dark:text-white text-[9px] font-extrabold uppercase tracking-[0.16em] px-3.5 py-1.5 rounded-full transition-all duration-300"
              >
                Login
              </Link>
            )}

            <Link to="/cart" className="flex items-center gap-1.5 group hover:opacity-80 transition-opacity">
              <div className="relative">
                <svg className="w-4.5 h-4.5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <motion.span 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center"
              >
                {cartItemCount}
              </motion.span>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>

    {/* Order Location Modal — triggered from Navbar */}
    <OrderLocationModal
      isOpen={showOrderModal}
      onClose={() => setShowOrderModal(false)}
      onConfirm={({ type, address }) => {
        setOrderDone({ type, address });
        setShowOrderModal(false);
      }}
    />

    {/* Premium Upgrade Modal */}
    <PremiumUpgradeModal
      isOpen={showUpgradeModal}
      onClose={() => setShowUpgradeModal(false)}
    />
    </>
  );
};

export default Navbar;