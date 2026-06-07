import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PremiumUpgradeModal = ({ isOpen, onClose }) => {
  const { setPremium } = useAuth();
  const { addToast } = useToast();

  const handleUpgrade = () => {
    setPremium(true);
    addToast('✨ Welcome to the Luxury Premium Club! All premium items unlocked and 10% discount applied.', 'success');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            className="relative w-full max-w-lg overflow-hidden rounded-[32px] border border-[rgba(201,168,76,0.35)] bg-[#0D0B08] p-8 md:p-10 shadow-[0_0_80px_rgba(201,168,76,0.15)] text-center text-white"
          >
            {/* Background Orbs */}
            <div className="absolute -left-20 -top-20 w-48 h-48 rounded-full bg-[rgba(201,168,76,0.15)] blur-3xl pointer-events-none" />
            <div className="absolute -right-20 -bottom-20 w-48 h-48 rounded-full bg-[rgba(244,114,182,0.1)] blur-3xl pointer-events-none" />

            {/* Premium Icon Badge */}
            <div className="relative mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] p-px mb-6 shadow-lg shadow-[rgba(201,168,76,0.2)]">
              <div className="w-full h-full rounded-full bg-[#0D0B08] flex items-center justify-center text-2xl">
                👑
              </div>
            </div>

            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(201,168,76,0.3)] bg-[rgba(201,168,76,0.08)] px-4 py-1.5 mb-4">
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[#C9A84C]">Seasonal Shop Club</span>
            </div>

            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
              Unlock <span className="shimmer-gold">Premium Care</span>
            </h3>

            <p className="text-white/50 text-sm leading-relaxed max-w-sm mx-auto mb-8">
              Elevate your beauty ritual with elite seasonal formulas and members-only privileges.
            </p>

            {/* Features checklist */}
            <div className="text-left space-y-4 max-w-sm mx-auto mb-8 border-y border-white/5 py-6">
              {[
                { title: 'Exclusive Access', desc: 'Unlock luxury and high-concentration body and face care' },
                { title: '10% Extra Discount', desc: 'Auto-applied on all orders in your cart' },
                { title: '24h Priority Shipping', desc: 'Free express shipping across India' },
                { title: 'Seasonal Insights', desc: 'Personalized recommendations tailored dynamically' },
              ].map((item, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <span className="text-[#C9A84C] mt-0.5 text-sm">✦</span>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white">{item.title}</h4>
                    <p className="text-xs text-white/45 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 max-w-xs mx-auto">
              <button
                onClick={handleUpgrade}
                className="premium-button gold-button w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
              >
                Join Premium · ₹499/yr
              </button>
              <button
                onClick={onClose}
                className="py-3 border border-white/10 text-white/50 rounded-full hover:bg-white/5 hover:text-white transition-all text-xs font-semibold uppercase tracking-widest mt-1"
              >
                Maybe Later
              </button>
            </div>

            {/* Footnote */}
            <p className="text-[10px] text-white/25 mt-6 uppercase tracking-wider">
              Secure simulated checkout · Cancel anytime
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PremiumUpgradeModal;
