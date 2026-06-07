import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import PremiumUpgradeModal from './PremiumUpgradeModal';

const ProductModal = ({ product, isOpen, onClose }) => {
  const { addToCart, removeFromCart, cart } = useCart();
  const { isPremium } = useAuth();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState('standard');

  const cartItem = cart.find(
    (item) => item._id === product?._id && item.variant === selectedVariant
  );
  const isInCart = !!cartItem;

  useEffect(() => {
    if (!isOpen) {
      setQuantity(1);
      return;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart({ ...product, variant: selectedVariant });
    }
    setQuantity(1);
  };

  const handleRemoveFromCart = () => {
    removeFromCart(product?._id, selectedVariant);
  };

  const variants = [
    { id: 'standard', name: 'Standard', price: 0 },
    { id: 'deluxe', name: 'Deluxe (Premium)', price: 200 },
    { id: 'luxury', name: 'Luxury (Premium Plus)', price: 500 }
  ];

  if (!product) return null;

  const selectedVariantData = variants.find(v => v.id === selectedVariant);
  const totalPrice = product.price + selectedVariantData.price;

  return (
    <AnimatePresence>
      {isOpen && product && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-md transition-colors"
            onClick={onClose}
          ></motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={`relative bg-white dark:bg-[#111] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-none max-w-4xl w-full flex flex-col md:flex-row border transition-colors ${
              product.premium 
                ? 'border-amber-400 dark:border-amber-500' 
                : 'border-gray-100 dark:border-gray-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Product Image Section */}
            <div className="w-full md:w-1/2 relative h-64 md:h-auto bg-gray-50 dark:bg-gray-800 transition-colors">
              <img
                src={product.image}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute top-6 left-6 flex gap-2">
                {product.premium && (
                  <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-1 text-xs font-bold uppercase tracking-widest text-black">
                    ✨ Premium
                  </div>
                )}
                <div className="bg-white dark:bg-black px-4 py-1 text-xs font-bold uppercase tracking-widest text-black dark:text-white transition-colors">
                  {product.category}
                </div>
              </div>
            </div>

            {/* Product Details Section */}
            <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col relative bg-white dark:bg-[#111] transition-colors">
              <button
                onClick={onClose}
                className="absolute top-6 right-6 flex items-center gap-2 rounded-full border border-gray-200 bg-white/90 px-4 py-2 text-sm font-medium text-gray-600 hover:border-black hover:text-black dark:border-gray-700 dark:bg-[#111] dark:text-gray-300 dark:hover:border-white dark:hover:text-white transition-colors"
              >
                <span className="text-2xl leading-none">&times;</span>
              </button>

              <div className="mb-3 text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">
                {product.season} Collection
              </div>

              <h2 className="text-3xl font-extrabold text-black dark:text-white mb-3 tracking-tight leading-tight transition-colors">
                {product.name}
              </h2>

              <div className="flex items-center gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className={`text-sm ${i <= (product.rating || 4.5) ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-700'}`}>★</span>
                ))}
                <span className="text-xs text-gray-400 ml-2">{product.rating || 4.5}/5</span>
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-8 text-sm font-light leading-relaxed flex-grow transition-colors">
                {product.description || 'Premium quality product crafted for excellence and performance.'}
              </p>

              {/* Variants Selection */}
              <div className="mb-8 pb-8 border-b border-gray-100 dark:border-gray-800 transition-colors">
                <label className="block text-sm font-bold uppercase tracking-widest text-gray-700 dark:text-gray-300 mb-4">Choose Package</label>
                <div className="space-y-3">
                  {variants.map((variant) => (
                    <label key={variant.id} className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <input
                        type="radio"
                        name="variant"
                        value={variant.id}
                        checked={selectedVariant === variant.id}
                        onChange={(e) => setSelectedVariant(e.target.value)}
                        className="w-4 h-4 accent-black dark:accent-white"
                      />
                      <span className="ml-3 flex-grow">
                        <span className="font-semibold text-gray-900 dark:text-white">{variant.name}</span>
                        {variant.price > 0 && <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">+₹{variant.price}</span>}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Quantity Selection */}
              <div className="mb-8 pb-8 border-b border-gray-100 dark:border-gray-800 transition-colors">
                <label className="block text-sm font-bold uppercase tracking-widest text-gray-700 dark:text-gray-300 mb-4">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex items-center justify-center w-10 h-10 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 text-center font-bold border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111] rounded px-2 py-2"
                  />
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="flex items-center justify-center w-10 h-10 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-baseline border-b border-gray-100 dark:border-gray-800 pb-4 transition-colors">
                  <span className="text-sm text-gray-400 uppercase tracking-widest font-semibold">Total</span>
                  <div className="text-right">
                    {selectedVariantData.price > 0 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">₹{(product.price + selectedVariantData.price).toLocaleString('en-IN')}</div>
                    )}
                    <span className="text-3xl font-bold text-black dark:text-white transition-colors">₹{totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {product.premium && !isPremium ? (
                  <button
                    onClick={() => setShowUpgrade(true)}
                    className="w-full py-4 bg-gradient-to-r from-[#C9A84C] to-[#E8C97A] text-black font-black tracking-widest uppercase hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    🔒 Unlock with Premium
                  </button>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    className="w-full py-4 bg-black dark:bg-white text-white dark:text-black font-bold tracking-widest uppercase hover:bg-gray-900 dark:hover:bg-gray-200 transition-colors"
                  >
                    Add to Cart
                  </button>
                )}

                {isInCart && (
                  <button
                    onClick={handleRemoveFromCart}
                    className="w-full py-3 border-2 border-red-500 text-red-500 font-semibold uppercase tracking-widest hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    Remove from Cart {cartItem?.qty ? `(${cartItem.qty})` : ''}
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="w-full py-3 border border-gray-200 bg-white text-gray-700 dark:border-gray-700 dark:bg-[#111] dark:text-gray-300 font-semibold uppercase tracking-widest hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Back to shop
                </button>
              </div>
            </div>
          </motion.div>
          
          <PremiumUpgradeModal
            isOpen={showUpgrade}
            onClose={() => setShowUpgrade(false)}
          />
        </div>
      )}
    </AnimatePresence>
  );
};

export default ProductModal;
