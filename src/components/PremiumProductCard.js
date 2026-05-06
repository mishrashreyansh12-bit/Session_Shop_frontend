import React from 'react';
import { motion } from 'framer-motion';

const PremiumProductCard = ({ product, onSelect, onAddToCart }) => {
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={`text-sm ${i <= Math.round(rating || 4.5) ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600'}`}>
          ★
        </span>
      );
    }
    return <div className="flex gap-1">{stars}</div>;
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      onClick={onSelect}
      className="group premium-card cursor-pointer overflow-hidden three-d-panel"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={product.image}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Premium Badge */}
        {product.premium && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-4 left-4"
          >
            <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-black shadow-lg rounded-full">
              ✨ Premium
            </div>
          </motion.div>
        )}

        {/* Category Badge */}
        <div className="absolute top-4 right-4">
          <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-black dark:text-white rounded-full shadow-lg">
            {product.category}
          </div>
        </div>

        {/* Quick Add Button - Shows on Hover */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          whileHover={{ opacity: 1, y: 0 }}
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart();
          }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 premium-button-primary text-xs px-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          Add to Cart
        </motion.button>
      </div>

      {/* Product Details */}
      <div className="p-6 flex flex-col h-full bg-white dark:bg-gray-950">
        {/* Title */}
        <h3 className="text-lg font-bold text-black dark:text-white mb-2 line-clamp-2 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex gap-1">
            {renderStars(product.rating)}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {product.rating || 4.5}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 flex-grow">
          {product.description}
        </p>

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="flex gap-2 mb-4 flex-wrap">
            {product.tags.slice(0, 2).map((tag, idx) => (
              <span key={idx} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Price and Action */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
          <div>
            <p className="text-xl font-bold text-black dark:text-white">
              ₹{product.price?.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {product.stock} in stock
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="rounded-full p-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors"
            title="View details"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3" />
            </svg>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default PremiumProductCard;
