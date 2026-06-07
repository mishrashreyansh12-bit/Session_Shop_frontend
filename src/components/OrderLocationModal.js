import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * OrderLocationModal
 * Shown when the user clicks "Proceed to Checkout".
 * Lets them pick how/where to receive their order before confirming.
 *
 * Props:
 *  - isOpen   : boolean
 *  - onClose  : () => void
 *  - onConfirm: (orderDetails) => void   — called with { type, address }
 */
const OrderLocationModal = ({ isOpen, onClose, onConfirm }) => {
  const [step, setStep] = useState('select'); // 'select' | 'manual'
  const [orderType, setOrderType] = useState(null); // 'delivery' | 'pickup'
  const [address, setAddress] = useState({
    flatNo: '',
    street: '',
    city: '',
    pincode: '',
  });
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const resetAndClose = () => {
    setStep('select');
    setOrderType(null);
    setAddress({ flatNo: '', street: '', city: '', pincode: '' });
    setLocationError('');
    onClose();
  };

  /* ── Use GPS location ── */
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        // Pass coordinates; parent can reverse-geocode or display as-is
        onConfirm({
          type: orderType || 'delivery',
          address: `GPS: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`,
        });
        resetAndClose();
      },
      (err) => {
        setLocating(false);
        setLocationError('Could not fetch location. Please enter manually.');
      }
    );
  };

  /* ── Manual address submit ── */
  const handleManualSubmit = (e) => {
    e.preventDefault();
    const full = [address.flatNo, address.street, address.city, address.pincode]
      .filter(Boolean)
      .join(', ');
    onConfirm({ type: orderType || 'delivery', address: full });
    resetAndClose();
  };

  const isAddressValid =
    address.street.trim() && address.city.trim() && address.pincode.trim();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-md premium-card p-8 relative">

              {/* Close button */}
              <button
                onClick={resetAndClose}
                className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* ── STEP 1 : Select order type + location method ── */}
              <AnimatePresence mode="wait">
                {step === 'select' && (
                  <motion.div
                    key="select"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                  >
                    {/* Header */}
                    <div className="mb-6">
                      <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#C9A84C] mb-1">
                        Almost there
                      </p>
                      <h2 className="text-2xl font-bold text-black dark:text-white">
                        Where should we send it?
                      </h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Choose your order type and location to get started.
                      </p>
                    </div>

                    {/* Order type toggle */}
                    <div className="flex gap-3 mb-6">
                      {[
                        { id: 'delivery', label: '🚚 Home Delivery' },
                        { id: 'pickup', label: '🏪 Store Pickup' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setOrderType(opt.id)}
                          className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                            orderType === opt.id
                              ? 'bg-black dark:bg-[#FAF7F2] text-white dark:text-black border-black dark:border-[#FAF7F2] shadow-md'
                              : 'bg-transparent text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-[#C9A84C]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {/* Divider */}
                    <div className="gold-line my-5" />

                    {/* GPS button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleUseCurrentLocation}
                      disabled={locating}
                      className="w-full flex items-center justify-center gap-3 py-4 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/40 text-[#9A7A2E] dark:text-[#E8C97A] font-semibold text-sm hover:bg-[#C9A84C]/20 transition-all duration-200 disabled:opacity-60"
                    >
                      {locating ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Detecting location…
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Use Your Current Location
                        </>
                      )}
                    </motion.button>

                    {locationError && (
                      <p className="text-xs text-red-500 mt-2 text-center">{locationError}</p>
                    )}

                    {/* OR divider */}
                    <div className="flex items-center gap-3 my-4">
                      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">or</span>
                      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                    </div>

                    {/* Manual entry button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setStep('manual')}
                      className="w-full flex items-center justify-center gap-3 py-4 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:border-[#C9A84C] hover:text-[#9A7A2E] dark:hover:text-[#E8C97A] transition-all duration-200"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Enter your Address Manually
                    </motion.button>
                  </motion.div>
                )}

                {/* ── STEP 2 : Manual address form ── */}
                {step === 'manual' && (
                  <motion.div
                    key="manual"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                  >
                    {/* Back + header */}
                    <button
                      onClick={() => setStep('select')}
                      className="flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-[#C9A84C] uppercase tracking-widest mb-5 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Back
                    </button>

                    <div className="mb-6">
                      <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#C9A84C] mb-1">
                        Delivery Address
                      </p>
                      <h2 className="text-2xl font-bold text-black dark:text-white">
                        Enter your address
                      </h2>
                    </div>

                    <form onSubmit={handleManualSubmit} className="space-y-4">
                      {/* Flat / Building No */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-1">
                          Flat / Building No.
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. B-204, Sunrise Apartments"
                          value={address.flatNo}
                          onChange={(e) => setAddress({ ...address, flatNo: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:border-[#C9A84C] transition-colors"
                        />
                      </div>

                      {/* Street */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-1">
                          Street / Area <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. MG Road, Koregaon Park"
                          value={address.street}
                          onChange={(e) => setAddress({ ...address, street: e.target.value })}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:border-[#C9A84C] transition-colors"
                        />
                      </div>

                      {/* City + Pincode */}
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-1">
                            City <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Pune"
                            value={address.city}
                            onChange={(e) => setAddress({ ...address, city: e.target.value })}
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:border-[#C9A84C] transition-colors"
                          />
                        </div>
                        <div className="w-32">
                          <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-1">
                            Pincode <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="411001"
                            maxLength={6}
                            value={address.pincode}
                            onChange={(e) =>
                              setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })
                            }
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:border-[#C9A84C] transition-colors"
                          />
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={!isAddressValid}
                        whileHover={isAddressValid ? { scale: 1.02 } : {}}
                        whileTap={isAddressValid ? { scale: 0.97 } : {}}
                        className="w-full py-4 mt-2 premium-button-primary rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Confirm &amp; Place Order
                      </motion.button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default OrderLocationModal;
