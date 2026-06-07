import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import PremiumUpgradeModal from './PremiumUpgradeModal';

const PremiumProductCard = ({ product, onSelect, onAddToCart }) => {
  const { isPremium } = useAuth();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const rotateY = ((x - box.width / 2) / (box.width / 2)) * 10;
    const rotateX = -((y - box.height / 2) / (box.height / 2)) * 10;
    setTilt({ x: rotateX, y: rotateY });
    setGlare({ x: (x / box.width) * 100, y: (y / box.height) * 100 });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const stars = Array.from({ length: 5 }, (_, i) => i < Math.round(product.rating || 4.5));

  return (
    <>
    <div
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group luxury-card overflow-hidden cursor-pointer flex flex-col h-full relative"
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`,
        transition: isHovered ? 'none' : 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.2s ease',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Glare Reflection */}
      {isHovered && (
        <div
          className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.12) 0%, transparent 65%)`,
          }}
        />
      )}

      {/* ── Image ── */}
      <div className="relative img-zoom aspect-[4/5] bg-gray-100 dark:bg-gray-900 overflow-hidden" style={{ transform: 'translateZ(15px)' }}>
        <img
          src={product.image}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `https://placehold.co/400x500/1a1a1a/C9A84C?text=${encodeURIComponent(product.name || 'Product')}`;
          }}
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
          {product.premium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C9A84C] to-[#E8C97A] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-black shadow-lg">
              {isPremium ? '✦ Premium' : '🔒 Premium Locked'}
            </span>
          )}
          {product.bestseller && (
            <span className="inline-flex items-center rounded-full bg-black/70 backdrop-blur-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
              Best Seller
            </span>
          )}
          {product.newArrival && (
            <span className="inline-flex items-center rounded-full bg-emerald-500/80 backdrop-blur-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
              New
            </span>
          )}
        </div>

        {/* Out of stock */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center z-20">
            <span className="bg-white dark:bg-gray-950 text-black dark:text-white text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full shadow-lg">
              Out of Stock
            </span>
          </div>
        )}

        {/* Quick add — appears on hover */}
        {product.stock > 0 && (
          <div className="absolute bottom-4 inset-x-4 opacity-0 group-hover:opacity-100 translate-y-3 group-hover:translate-y-0 transition-all duration-400 z-20">
            {product.premium && !isPremium ? (
              <button
                onClick={e => { e.stopPropagation(); setShowUpgrade(true); }}
                className="w-full premium-button text-[11px] py-3 border border-[#C9A84C] text-[#C9A84C] hover:bg-[#C9A84C] hover:text-black font-extrabold whitespace-nowrap transition-all duration-300"
                style={{ background: 'transparent' }}
              >
                🔒 Unlock Premium
              </button>
            ) : (
              <button
                onClick={e => { e.stopPropagation(); onAddToCart(); }}
                className="w-full premium-button gold-button text-[11px] py-3"
              >
                Add to Cart
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <div className="p-6 flex flex-col flex-1" style={{ transform: 'translateZ(10px)' }}>
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A84C] font-bold mb-2">
          {product.category}
        </p>

        <h3 className="text-base font-bold text-[#0D0D0D] dark:text-white mb-2 line-clamp-2 leading-snug group-hover:text-[#C9A84C] transition-colors duration-300">
          {product.name}
        </h3>

        {/* Stars */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex gap-0.5">
            {stars.map((filled, i) => (
              <span key={i} className={`text-sm ${filled ? 'text-[#C9A84C]' : 'text-gray-300 dark:text-gray-700'}`}>★</span>
            ))}
          </div>
          <span className="text-xs text-gray-400 dark:text-gray-500">{product.rating || 4.5}</span>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 flex-1 leading-relaxed">
          {product.description}
        </p>

        {/* Tags */}
        {product.tags?.length > 0 && (
          <div className="flex gap-1.5 mb-4 flex-wrap">
            {product.tags.slice(0, 2).map((tag, i) => (
              <span key={i} className="text-[10px] bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] text-[#C9A84C] px-2.5 py-1 rounded-full font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Price row */}
        <div className="flex items-center justify-between pt-4 border-t border-[rgba(201,168,76,0.12)] mt-auto">
          <div>
            <p className="text-xl font-bold text-[#0D0D0D] dark:text-white">
              ₹{product.price?.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] mt-0.5 font-semibold">
              {product.stock === 0
                ? <span className="text-red-500">Out of Stock</span>
                : product.stock <= 10
                ? <span className="text-orange-500">Only {product.stock} left</span>
                : <span className="text-gray-400 dark:text-gray-500">{product.stock} in stock</span>
              }
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={e => { e.stopPropagation(); onSelect(); }}
            className="w-10 h-10 rounded-full bg-[#0D0D0D] dark:bg-[#FAF7F2] text-white dark:text-black flex items-center justify-center hover:bg-[#C9A84C] dark:hover:bg-[#C9A84C] dark:hover:text-black transition-colors duration-300 shadow-lg"
            title="View details"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </motion.button>
        </div>
      </div>
    </div>

    {/* Upgrade Modal */}
    <PremiumUpgradeModal
      isOpen={showUpgrade}
      onClose={() => setShowUpgrade(false)}
    />
    </>
  );
};

export default PremiumProductCard;
