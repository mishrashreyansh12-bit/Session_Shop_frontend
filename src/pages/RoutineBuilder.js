import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import PremiumProductCard from '../components/PremiumProductCard';
import ProductModal from '../components/ProductModal';
import API_BASE from '../utils/api';

const SKIN_TYPES = [
  { id: 'Normal', label: 'Normal Skin', desc: 'Balanced, smooth, radiant texture', icon: '✨' },
  { id: 'Dry', label: 'Dry Skin', desc: 'Flaky, tight, lacks hydration', icon: '🍂' },
  { id: 'Oily', label: 'Oily Skin', desc: 'Shiny, excess sebum, visible pores', icon: '💧' },
  { id: 'Sensitive', label: 'Sensitive Skin', desc: 'Prone to redness, itching, allergy', icon: '🌸' },
  { id: 'Combination', label: 'Combination Skin', desc: 'Oily T-zone, dry cheeks', icon: '☯' },
];

const CONCERNS = [
  { id: 'Acne', label: 'Acne & Pores', desc: 'Pimples, blackheads, clogged pores', icon: '🔴' },
  { id: 'Sun Tan', label: 'Sun Tan & Spots', desc: 'Tanning, sun damage, pigmentation', icon: '☀️' },
  { id: 'Dryness', label: 'Dryness & Tightness', desc: 'Lack of hydration, cracks, dullness', icon: '❄️' },
  { id: 'Frizz', label: 'Frizz & Hairfall', desc: 'Rough hair, weak roots, humidity frizz', icon: '🌀' },
  { id: 'Rashes', label: 'Skin Rashes & Irritation', desc: 'Monsoon itchiness, chafing, redness', icon: '🛡️' },
];

const SEASONS = [
  { id: 'summer', label: '☀️ Summer Care', desc: 'Lightweight gel hydration & matte SPF protection' },
  { id: 'winter', label: '❄️ Winter Care', desc: 'Deep butter nourishment & barrier repair oils' },
  { id: 'rainy', label: '🌧️ Rainy / Monsoon', desc: 'Anti-fungal hygiene & clarifying scalp support' },
];

const RoutineBuilder = () => {
  const [step, setStep] = useState(1);
  const [skinType, setSkinType] = useState('');
  const [concern, setConcern] = useState('');
  const [season, setSeason] = useState('');
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { addToCart } = useCart();
  const { addToast } = useToast();

  useEffect(() => {
    // Load products database
    const fetch = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/products`);
        setProducts(data || []);
      } catch (err) {
        console.error('Failed to load products', err);
      }
    };
    fetch();
  }, []);

  const buildRoutine = () => {
    setLoading(true);
    
    setTimeout(() => {
      // Filtering algorithm
      // 1. Filter products by selected season
      let seasonal = products.filter(p => p.season && p.season.includes(season));
      
      // 2. Filter products by skin type matching (if skinType matches or includes 'All')
      let matchingSkin = seasonal.filter(p => {
        if (!p.skinType || p.skinType.length === 0) return true;
        return p.skinType.some(st => 
          st.toLowerCase() === skinType.toLowerCase() || 
          st.toLowerCase().includes('all')
        );
      });

      // 3. Score products by concern relevance
      let withScoring = matchingSkin.map(p => {
        let score = 0;
        if (p.concerns && p.concerns.some(c => c.toLowerCase() === concern.toLowerCase())) {
          score += 10;
        }
        if (p.tags && p.tags.some(t => t.toLowerCase() === concern.toLowerCase() || t.toLowerCase() === skinType.toLowerCase())) {
          score += 3;
        }
        return { ...p, score };
      });

      // Sort by score desc, then by rating desc
      withScoring.sort((a, b) => b.score - a.score || b.rating - a.rating);

      // Group into routine steps:
      // Step 1: Cleanser (Face Wash / Shower Gel / Soap)
      const cleanser = withScoring.find(p => 
        (p.category === 'Face Care' && (p.subcategory?.toLowerCase().includes('wash') || p.subcategory?.toLowerCase().includes('cleanser'))) ||
        p.category === 'Body Cleansing'
      );

      // Step 2: Toner / Mist
      const toner = withScoring.find(p => 
        p.category === 'Face Care' && (p.subcategory?.toLowerCase().includes('toner') || p.subcategory?.toLowerCase().includes('mist'))
      );

      // Step 3: Treatment Serum
      const serum = withScoring.find(p => 
        p.subcategory?.toLowerCase().includes('serum') || p.subcategory?.toLowerCase().includes('oil')
      );

      // Step 4: Moisturizer / Sun Protection
      const moisturizer = withScoring.find(p => 
        (p.category === 'Moisturizing & Creams' || p.category === 'Sun Protection') && 
        p._id !== cleanser?._id && p._id !== toner?._id && p._id !== serum?._id
      );

      // Fallback fillers if any step is missing
      const items = [cleanser, toner, serum, moisturizer].filter(Boolean);
      
      setRecommendations(items);
      setLoading(false);
      setStep(4);
    }, 500);
  };

  const handleAddFullRoutine = () => {
    if (!recommendations) return;
    recommendations.forEach(product => addToCart(product));
    addToast('All routine products added to your cart!', 'success');
  };

  const handleReset = () => {
    setSkinType('');
    setConcern('');
    setSeason('');
    setRecommendations(null);
    setStep(1);
  };

  const nextStep = () => {
    if (step === 1 && skinType) setStep(2);
    if (step === 2 && concern) setStep(3);
    if (step === 3 && season) buildRoutine();
  };

  return (
    <>
      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedProduct(null); }}
      />

      <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#080808] py-20 px-6 relative overflow-hidden transition-colors duration-300">
        
        {/* Cinematic Background Glows */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-[rgba(201,168,76,0.03)] pointer-events-none" />
        <div className="absolute w-[500px] h-[500px] rounded-full blur-[120px] bg-[rgba(201,168,76,0.05)] -top-40 -left-40 pointer-events-none" />
        <div className="absolute w-[400px] h-[400px] rounded-full blur-[100px] bg-[rgba(201,168,76,0.04)] -bottom-20 -right-20 pointer-events-none" />

        <div className="max-w-[1200px] mx-auto z-10 relative">
          
          {/* Header */}
          <div className="text-center mb-12">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C9A84C] mb-2.5 block">✦ Science of Customization ✦</span>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight font-serif text-slate-900 dark:text-white">
              AI Skincare <span className="shimmer-gold">Routine Builder</span>
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-lg mx-auto mt-3 font-light leading-relaxed">
              Answer 3 simple questions and our matching system will analyze 100+ premium products to craft your perfect climate-specific routine.
            </p>
            <div className="w-16 h-px bg-[#C9A84C]/50 mx-auto mt-6" />
          </div>

          <AnimatePresence mode="wait">
            
            {/* Step 1: Skin Type */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-3xl mx-auto"
              >
                <div className="text-center mb-8">
                  <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#C9A84C]">Step 01 / 03</h3>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Select your Skin Type:</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SKIN_TYPES.map((t) => (
                    <motion.div
                      key={t.id}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSkinType(t.id)}
                      className={`luxury-card p-6 flex items-center gap-5 cursor-pointer transition-all border ${
                        skinType === t.id
                          ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.06)] shadow-[0_8px_30px_rgba(201,168,76,0.15)]'
                          : 'border-[rgba(201,168,76,0.15)] bg-white dark:bg-[#0D0B08]/80 hover:border-[#C9A84C]/50'
                      }`}
                    >
                      <span className="text-4xl">{t.icon}</span>
                      <div>
                        <h4 className="font-bold text-lg text-slate-900 dark:text-white">{t.label}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="flex justify-center mt-10">
                  <button
                    disabled={!skinType}
                    onClick={nextStep}
                    className={`premium-button px-10 py-4 text-xs tracking-widest font-black uppercase rounded-full ${
                      skinType 
                        ? 'gold-button text-black' 
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Continue →
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Skin Concern */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-3xl mx-auto"
              >
                <div className="text-center mb-8">
                  <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#C9A84C]">Step 02 / 03</h3>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">What is your primary concern?</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CONCERNS.map((c) => (
                    <motion.div
                      key={c.id}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setConcern(c.id)}
                      className={`luxury-card p-6 flex items-center gap-5 cursor-pointer transition-all border ${
                        concern === c.id
                          ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.06)] shadow-[0_8px_30px_rgba(201,168,76,0.15)]'
                          : 'border-[rgba(201,168,76,0.15)] bg-white dark:bg-[#0D0B08]/80 hover:border-[#C9A84C]/50'
                      }`}
                    >
                      <span className="text-4xl">{c.icon}</span>
                      <div>
                        <h4 className="font-bold text-lg text-slate-900 dark:text-white">{c.label}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{c.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="flex justify-between mt-10 max-w-md mx-auto">
                  <button
                    onClick={() => setStep(1)}
                    className="px-8 py-3 text-xs tracking-widest font-black uppercase text-gray-500 hover:text-black dark:hover:text-white"
                  >
                    ← Back
                  </button>
                  <button
                    disabled={!concern}
                    onClick={nextStep}
                    className={`premium-button px-10 py-4 text-xs tracking-widest font-black uppercase rounded-full ${
                      concern 
                        ? 'gold-button text-black' 
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Continue →
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Season */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-3xl mx-auto"
              >
                <div className="text-center mb-8">
                  <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#C9A84C]">Step 03 / 03</h3>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Select target Climate / Season:</h2>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {SEASONS.map((s) => (
                    <motion.div
                      key={s.id}
                      whileHover={{ scale: 1.01, y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSeason(s.id)}
                      className={`luxury-card p-6 flex flex-col justify-center cursor-pointer transition-all border ${
                        season === s.id
                          ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.06)] shadow-[0_8px_30px_rgba(201,168,76,0.15)]'
                          : 'border-[rgba(201,168,76,0.15)] bg-white dark:bg-[#0D0B08]/80 hover:border-[#C9A84C]/50'
                      }`}
                    >
                      <h4 className="font-bold text-lg text-slate-900 dark:text-white">{s.label}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.desc}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="flex justify-between mt-10 max-w-md mx-auto">
                  <button
                    onClick={() => setStep(2)}
                    className="px-8 py-3 text-xs tracking-widest font-black uppercase text-gray-500 hover:text-black dark:hover:text-white"
                  >
                    ← Back
                  </button>
                  <button
                    disabled={!season}
                    onClick={nextStep}
                    className={`premium-button px-10 py-4 text-xs tracking-widest font-black uppercase rounded-full ${
                      season 
                        ? 'gold-button text-black' 
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Analyze & Build →
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Results Dashboard */}
            {step === 4 && recommendations && (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-12"
              >
                {/* Result header */}
                <div className="bg-[#0D0B08] border border-[rgba(201,168,76,0.3)] rounded-[32px] p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl relative overflow-hidden">
                  <div className="absolute -left-20 -top-20 w-60 h-60 rounded-full blur-[80px] bg-[rgba(201,168,76,0.12)] pointer-events-none" />
                  <div className="relative z-10 space-y-3 text-center md:text-left">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C] bg-[rgba(201,168,76,0.1)] border border-[#C9A84C]/30 rounded-full px-4.5 py-1.5 inline-block">
                      ✦ Recommended Prescription
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-white font-serif tracking-tight leading-snug">
                      Your Custom Climate Routine
                    </h2>
                    <p className="text-xs text-white/50 max-w-md font-light leading-relaxed">
                      Optimized for <strong className="text-[#C9A84C] font-semibold">{skinType} Skin</strong> struggling with <strong className="text-[#C9A84C] font-semibold">{concern}</strong> in <strong className="text-[#C9A84C] font-semibold">{season.toUpperCase()}</strong>.
                    </p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-4 relative z-10 shrink-0">
                    <button
                      onClick={handleAddFullRoutine}
                      className="premium-button gold-button text-xs tracking-widest font-black uppercase px-8 py-4.5"
                    >
                      🛒 Buy Complete Routine
                    </button>
                    <button
                      onClick={handleReset}
                      className="premium-button text-xs tracking-widest font-black uppercase px-8 py-4.5 border border-white/20 text-white hover:bg-white/10"
                      style={{ background: 'transparent' }}
                    >
                      ↺ Take Quiz Again
                    </button>
                  </div>
                </div>

                {/* Recommendations timeline grid */}
                <div className="space-y-8">
                  <div className="text-center">
                    <p className="text-xs uppercase tracking-widest text-[#C9A84C] font-black">Daily Sequence Steps</p>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-serif mt-1">Application Steps</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {recommendations.map((product, index) => (
                      <motion.div
                        key={product._id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.12 }}
                        className="flex flex-col relative"
                      >
                        {/* Step number bubble */}
                        <div className="absolute -top-3.5 left-6 bg-[#C9A84C] text-black text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full z-40 shadow-md">
                          Step 0{index + 1}
                        </div>
                        
                        <div className="card-3d-wrapper flex-1">
                          <PremiumProductCard
                            product={product}
                            onSelect={() => { setSelectedProduct(product); setIsModalOpen(true); }}
                            onAddToCart={() => { addToCart(product); addToast(`${product.name} added!`, 'success'); }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>

          {/* Loading state overlay */}
          {loading && (
            <div className="fixed inset-0 z-50 bg-[#FAF7F2]/80 dark:bg-[#080808]/85 backdrop-blur-md flex flex-col items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 border-t-2 border-r-2 border-b-2 border-transparent border-t-[#C9A84C] rounded-full mb-5"
              />
              <p className="text-lg font-bold tracking-widest text-[#C9A84C] uppercase text-center animate-pulse">
                Analyzing Skin Factors & Pores...
              </p>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default RoutineBuilder;
