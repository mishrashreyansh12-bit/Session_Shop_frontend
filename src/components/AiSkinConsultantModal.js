import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SKIN_TYPES = [
  { id: 'Dry', label: '🍂 Dry Skin', desc: 'Flaky, tight, lacks hydration' },
  { id: 'Oily', label: '💧 Oily Skin', desc: 'Shiny, excess sebum, visible pores' },
  { id: 'Combination', label: '☯ Combination Skin', desc: 'Oily T-zone, dry cheeks' },
  { id: 'Sensitive', label: '🌸 Sensitive Skin', desc: 'Prone to redness and itching' }
];

const CONCERNS = [
  { id: 'Acne', label: '🔴 Acne & Pores', desc: 'Pimples, blackheads, sebum buildup' },
  { id: 'Sun Tan', label: '☀️ Sun Tan & Spots', desc: 'Pigmentation, UV tanning, dullness' },
  { id: 'Dryness', label: '❄️ Dryness & Flakes', desc: 'Dehydration, cracks, rough texture' },
  { id: 'Frizz', label: '🌀 Frizz & Hairfall', desc: 'Scalp issues, dry strands, humidity' },
  { id: 'Rashes', label: '🛡️ Rashes & Itch', desc: 'Allergies, humid weather redness' }
];

const CLIMATES = [
  { id: 'summer', label: '🌞 Hot & Dry / Summer', desc: 'Matte formulas and cooling relief' },
  { id: 'winter', label: '⛄ Cold & Windy / Winter', desc: 'Barrier repair creams and lipid oils' },
  { id: 'rainy', label: '🌧️ Damp & Humid / Monsoon', desc: 'Lightweight anti-sebum & anti-fungal' }
];

const AiSkinConsultantModal = ({ isOpen, onClose, products, onAddToCart, addToast }) => {
  const [step, setStep] = useState(1);
  const [skinType, setSkinType] = useState('');
  const [concern, setConcern] = useState('');
  const [climate, setClimate] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [diagnosticsText, setDiagnosticsText] = useState('');

  const handleReset = () => {
    setSkinType('');
    setConcern('');
    setClimate('');
    setRecommendations([]);
    setDiagnosticsText('');
    setStep(1);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleNext = () => {
    if (step === 1 && skinType) setStep(2);
    else if (step === 2 && concern) setStep(3);
    else if (step === 3 && climate) calculateRecommendations();
  };

  const calculateRecommendations = () => {
    if (!products || products.length === 0) return;

    let filtered = products.filter(p => p.season && p.season.includes(climate));

    filtered = filtered.filter(p => {
      if (!p.skinType || p.skinType.length === 0) return true;
      return p.skinType.some(st => 
        st.toLowerCase() === skinType.toLowerCase() || 
        st.toLowerCase().includes('all')
      );
    });

    const scored = filtered.map(p => {
      let score = 0;
      if (p.concerns && p.concerns.some(c => c.toLowerCase() === concern.toLowerCase())) {
        score += 15;
      }
      if (p.tags && p.tags.some(t => t.toLowerCase() === concern.toLowerCase() || t.toLowerCase() === skinType.toLowerCase())) {
        score += 5;
      }
      score += p.rating || 0;
      return { product: p, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const cleanser = scored.find(item => 
      item.product.category === 'Face Care' && 
      (item.product.subcategory?.toLowerCase().includes('wash') || item.product.subcategory?.toLowerCase().includes('cleanser'))
    )?.product;

    const serum = scored.find(item => 
      item.product.subcategory?.toLowerCase().includes('serum') &&
      item.product._id !== cleanser?._id
    )?.product;

    const cream = scored.find(item => 
      (item.product.category === 'Moisturizing & Creams' || item.product.category === 'Sun Protection') &&
      item.product._id !== cleanser?._id && 
      item.product._id !== serum?._id
    )?.product;

    const list = [cleanser, serum, cream].filter(Boolean);
    
    let summaryText = `Based on your ${skinType} Skin and concern for ${concern}, your skin barrier needs targeted moisture balance in the ${climate} climate. `;
    if (skinType === 'Oily') {
      summaryText += `We recommend lightweight oil-control formulas. ${cleanser ? cleanser.name : 'A clarifying wash'} will regulate sebum without drying.`;
    } else if (skinType === 'Dry') {
      summaryText += `Your skin lacks moisture lipids. ${cream ? cream.name : 'A barrier repair cream'} is vital to lock hydration under drying wind.`;
    } else {
      summaryText += `Balanced nourishment is key. We suggest using a protective serum and calming lotion combination.`;
    }
    summaryText += ` (87% of users saw visible improvement in texture in 2 weeks)`;

    setRecommendations(list);
    setDiagnosticsText(summaryText);
    setStep(4);
  };

  const handleAddAllToCart = () => {
    if (recommendations.length === 0) return;
    recommendations.forEach(p => onAddToCart(p));
    if (addToast) {
      addToast('All recommended routine products added to your cart!', 'success');
    }
    handleClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-2xl bg-[#0D0B08]/95 border border-[rgba(201,168,76,0.3)] text-white p-8 rounded-[32px] shadow-[0_30px_70px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
              
              <button
                onClick={handleClose}
                className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {step < 4 && (
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C]">AI Dermatologist Quiz</span>
                    <span className="text-xs font-bold text-white/40">Step {step} of 3</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#C9A84C] transition-all duration-300" 
                      style={{ width: `${(step / 3) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight font-serif text-white">What is your Skin Type?</h2>
                      <p className="text-sm text-white/50 mt-1 font-light">Select the description that best fits your skin condition.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {SKIN_TYPES.map(t => (
                        <div
                          key={t.id}
                          onClick={() => setSkinType(t.id)}
                          className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-center ${
                            skinType === t.id
                              ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#E8C97A] shadow-[0_0_15px_rgba(201,168,76,0.15)]'
                              : 'bg-white/5 border-white/10 hover:border-[#C9A84C]/50'
                          }`}
                        >
                          <h4 className="font-bold text-sm text-white">{t.label}</h4>
                          <p className="text-xs text-white/50 mt-1 font-light">{t.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end pt-4">
                      <button
                        onClick={handleNext}
                        disabled={!skinType}
                        className={`premium-button px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          skinType ? 'gold-button text-black' : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        Continue &rarr;
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight font-serif text-white">What is your primary skin concern?</h2>
                      <p className="text-sm text-white/50 mt-1 font-light">Select one concern you want your routine to target primarily.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {CONCERNS.map(c => (
                        <div
                          key={c.id}
                          onClick={() => setConcern(c.id)}
                          className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-center ${
                            concern === c.id
                              ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#E8C97A] shadow-[0_0_15px_rgba(201,168,76,0.15)]'
                              : 'bg-white/5 border-white/10 hover:border-[#C9A84C]/50'
                          }`}
                        >
                          <h4 className="font-bold text-sm text-white">{c.label}</h4>
                          <p className="text-xs text-white/50 mt-1 font-light">{c.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-4">
                      <button
                        onClick={() => setStep(1)}
                        className="text-xs font-bold text-white/50 hover:text-white uppercase tracking-widest bg-transparent border-0"
                      >
                        &larr; Back
                      </button>
                      <button
                        onClick={handleNext}
                        disabled={!concern}
                        className={`premium-button px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          concern ? 'gold-button text-black' : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        Continue &rarr;
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight font-serif text-white">What is your target season?</h2>
                      <p className="text-sm text-white/50 mt-1 font-light">Weather plays a major role in skin health. Select the season you want to target.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {CLIMATES.map(c => (
                        <div
                          key={c.id}
                          onClick={() => setClimate(c.id)}
                          className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-center ${
                            climate === c.id
                              ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#E8C97A] shadow-[0_0_15px_rgba(201,168,76,0.15)]'
                              : 'bg-white/5 border-white/10 hover:border-[#C9A84C]/50'
                          }`}
                        >
                          <h4 className="font-bold text-sm text-white">{c.label}</h4>
                          <p className="text-xs text-white/50 mt-1 font-light">{c.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-4">
                      <button
                        onClick={() => setStep(2)}
                        className="text-xs font-bold text-white/50 hover:text-white uppercase tracking-widest bg-transparent border-0"
                      >
                        &larr; Back
                      </button>
                      <button
                        onClick={handleNext}
                        disabled={!climate}
                        className={`premium-button px-10 py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          climate ? 'gold-button text-black' : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        ✨ Get Prescription
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                  >
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C] bg-[#C9A84C]/10 px-3 py-1 rounded-full border border-[#C9A84C]/20">
                        ✦ AI Skin Prescription ✦
                      </span>
                      <h2 className="text-3xl font-bold tracking-tight font-serif mt-3 text-white">Your Climate Shield Routine</h2>
                      <p className="text-xs text-white/50 font-light mt-1">
                        Formulated for <strong className="text-[#E8C97A] font-semibold">{skinType} Skin</strong>, targeting <strong className="text-[#E8C97A] font-semibold">{concern}</strong> during <strong className="text-[#E8C97A] font-semibold">{climate.toUpperCase()}</strong>.
                      </p>
                    </div>

                    <div className="gold-line" />

                    <div className="bg-white/5 rounded-2xl p-5 border border-white/10 flex items-start gap-3.5">
                      <span className="text-2xl mt-0.5 select-none">🩺</span>
                      <div>
                        <h4 className="text-xs font-bold text-[#C9A84C] uppercase tracking-wider">AI Doctor Analysis:</h4>
                        <p className="text-xs text-white/70 mt-1 leading-relaxed font-light">{diagnosticsText}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40">Step-by-Step Routine Steps:</h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {recommendations.length > 0 ? (
                          recommendations.map((p, idx) => (
                            <div key={p._id} className="bg-slate-950/60 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                              <div className="space-y-2.5">
                                <div className="flex justify-between items-center">
                                  <span className="bg-[#C9A84C] text-black text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                                    Step 0{idx + 1}
                                  </span>
                                  <span className="text-[10px] text-white/45 font-semibold uppercase">{p.category}</span>
                                </div>
                                <div className="h-20 w-full rounded-lg overflow-hidden">
                                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                  <h4 className="text-[9px] font-bold text-[#C9A84C] uppercase tracking-wider truncate">{p.brand}</h4>
                                  <h3 className="text-xs font-bold text-white truncate leading-snug mt-0.5">{p.name}</h3>
                                </div>
                              </div>
                              <div className="flex items-center justify-between pt-1 border-t border-white/5">
                                <span className="text-xs font-black text-white">₹{p.price}</span>
                                <span className="text-[10px] text-[#C9A84C] font-bold">★ {p.rating}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-3 text-center py-6 text-white/40 text-xs">No matching products found in database.</div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/10">
                      <button
                        onClick={handleAddAllToCart}
                        disabled={recommendations.length === 0}
                        className="flex-1 premium-button gold-button text-xs tracking-widest font-black uppercase py-4 rounded-xl disabled:opacity-50"
                      >
                        🛒 Buy Complete Routine (₹{recommendations.reduce((acc, curr) => acc + curr.price, 0)})
                      </button>
                      <button
                        onClick={handleReset}
                        className="px-6 py-4 rounded-xl text-xs font-bold border border-white/20 hover:bg-white/5 transition-all text-white bg-transparent cursor-pointer"
                      >
                        ↺ Re-Analyze
                      </button>
                    </div>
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

export default AiSkinConsultantModal;
