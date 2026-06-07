import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import OrderLocationModal from '../components/OrderLocationModal';

const Cart = () => {
  const { cart, removeFromCart, clearCart } = useCart();
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(null);

  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handleOrderConfirm = ({ type, address }) => {
    setOrderConfirmed({ type, address });
    // TODO: call your backend order API here
    clearCart();
  };

  /* ── Order confirmed screen ── */
  if (orderConfirmed) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-white dark:bg-gray-950 px-4 transition-colors duration-300">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full"
        >
          <div className="text-8xl mb-6">🎉</div>
          <h2 className="text-4xl font-extrabold text-black dark:text-white mb-4 tracking-tight">
            Order Placed!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-3 text-lg">
            Your order is confirmed for{' '}
            <span className="font-semibold capitalize text-black dark:text-white">
              {orderConfirmed.type === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
            </span>.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-10 bg-gray-50 dark:bg-gray-900 rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800">
            📍 {orderConfirmed.address}
          </p>
          <Link to="/" className="inline-block premium-button-primary" onClick={() => setOrderConfirmed(null)}>
            Continue Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  /* ── Empty cart screen ── */
  if (cart.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-white dark:bg-gray-950 px-4 transition-colors duration-300">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full"
        >
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-4xl font-extrabold text-black dark:text-white mb-4 tracking-tight transition-colors">Your cart is empty</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-10 font-light text-lg transition-colors">Discover our premium seasonal collection and curate your perfect skincare routine.</p>
          <Link
            to="/"
            className="inline-block premium-button-primary"
          >
            Explore Collections
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 py-20 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-6 lg:px-12">
        <div className="flex items-end justify-between mb-16 border-b-2 border-gray-200 dark:border-gray-800 pb-8 transition-colors">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-gray-500 dark:text-gray-400 mb-2">Your Selection</p>
            <h1 className="text-5xl font-extrabold text-black dark:text-white tracking-tighter transition-colors flex items-center gap-3">
              🛍️ Cart
            </h1>
          </motion.div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearCart}
            className="text-sm font-bold text-gray-500 hover:text-red-500 transition-colors uppercase tracking-widest hover:underline"
          >
            Clear All
          </motion.button>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          <ul className="flex-1 divide-y divide-gray-200 dark:divide-gray-800 transition-colors -mx-6 lg:mx-0">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.li 
                  key={item._id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  layout
                  className="py-8 px-6 lg:px-0 flex flex-col sm:flex-row gap-8 items-center group hover:bg-gray-50/50 dark:hover:bg-gray-900/50 transition-colors rounded-lg"
                >
                  <div className="flex-shrink-0 w-32 h-40 bg-gray-100 dark:bg-gray-800 overflow-hidden rounded-lg transition-colors shadow-md group-hover:shadow-lg">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>

                  <div className="flex-1 flex flex-col sm:flex-row justify-between w-full h-full py-2">
                    <div className="flex flex-col">
                      <p className="text-xs text-gray-500 dark:text-gray-500 font-bold uppercase tracking-widest mb-3 transition-colors">✨ {item.season} Edition</p>
                      <h3 className="text-2xl font-bold text-black dark:text-white mb-2 transition-colors">{item.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 transition-colors">{item.category}</p>
                    </div>

                    <div className="flex flex-row sm:flex-col justify-between items-center sm:items-end mt-6 sm:mt-0 w-full sm:w-auto">
                      <p className="text-2xl font-bold text-black dark:text-white mb-4 transition-colors">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </p>
                      <div className="flex items-center gap-8">
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 transition-colors bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">
                          Qty: <span className="font-bold text-lg">{item.qty}</span>
                        </span>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeFromCart(item._id)}
                          className="text-sm font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest hover:underline"
                        >
                          Remove
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="w-full lg:w-96">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="premium-card p-10 sticky top-32"
            >
              <h3 className="text-lg font-bold text-black dark:text-white uppercase tracking-widest mb-8 border-b border-gray-200 dark:border-gray-800 pb-4 transition-colors">
                💰 Order Summary
              </h3>
              
              <div className="flex justify-between items-center mb-6 text-gray-600 dark:text-gray-400 transition-colors">
                <span className="font-medium">Subtotal</span>
                <span className="text-black dark:text-white font-semibold">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between items-center mb-8 text-gray-600 dark:text-gray-400 pb-8 border-b border-gray-200 dark:border-gray-800 transition-colors">
                <span className="font-medium">Shipping</span>
                <span className="text-sm text-gray-500">Calculated at checkout</span>
              </div>
              
              <div className="flex justify-between items-end mb-12">
                <span className="text-sm font-bold uppercase tracking-widest text-gray-700 dark:text-gray-300 transition-colors">Total</span>
                <span className="text-4xl font-extrabold text-black dark:text-white transition-colors">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowOrderModal(true)}
                className="w-full py-4 premium-button-primary"
              >
                Proceed to Checkout
              </motion.button>

              <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-6 transition-colors">
                All prices in INR. Taxes and shipping will be calculated at checkout.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Order Location Modal */}
      <OrderLocationModal
        isOpen={showOrderModal}
        onClose={() => setShowOrderModal(false)}
        onConfirm={handleOrderConfirm}
      />
    </div>
  );
};

export default Cart;