import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductModal from '../components/ProductModal';
import PremiumFeatureSection from '../components/PremiumFeatureSection';
import PremiumTestimonials from '../components/PremiumTestimonials';
import PremiumCTASection from '../components/PremiumCTASection';
import API_BASE from '../utils/api';
import { getCurrentSeason, getSeasonDisplayName, filterProductsBySeason, sortProductsByStatus } from '../utils/seasonUtils';
import { useAuth } from '../context/AuthContext';
import PremiumUpgradeModal from '../components/PremiumUpgradeModal';
import AiChatWidget from '../components/AiChatWidget';
import NiveaAdSection from '../components/NiveaAdSection';
import WeatherWidget from '../components/WeatherWidget';
import AiSkinConsultantModal from '../components/AiSkinConsultantModal';
import { trackProductView, trackProductCartAdd, getPersonalizedRecommendations } from '../utils/recommendationEngine';



const SEASON_PALETTE = {
  summer: { from: '#FF6B35', via: '#F7931E', to: '#FFD700', label: '☀️ Summer', tagline: 'Glow Season' },
  winter: { from: '#667EEA', via: '#764BA2', to: '#A8EDEA', label: '❄️ Winter', tagline: 'Nourish Season' },
  rainy:  { from: '#11998E', via: '#38EF7D', to: '#56CCF2', label: '🌧️ Rainy', tagline: 'Protect Season' },
};

const seasonOptions = [
  { key: 'summer', label: '☀️ Summer' },
  { key: 'winter', label: '❄️ Winter' },
  { key: 'rainy', label: '🌧️ Rainy' },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [activeSeason, setActiveSeason] = useState(getCurrentSeason());
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showConsultant, setShowConsultant] = useState(false);
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 600], [0, 100]);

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
    const rotateY = ((x - box.width / 2) / (box.width / 2)) * 12;
    const rotateX = -((y - box.height / 2) / (box.height / 2)) * 12;
    setTilt({ x: rotateX, y: rotateY });
    setGlare({ x: (x / box.width) * 100, y: (y / box.height) * 100 });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const activeSeasonName = getSeasonDisplayName(activeSeason);
  const palette = SEASON_PALETTE[activeSeason];

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API_BASE}/api/products`);
        setProducts(data || []);
      } catch (error) {
        console.error('Products load failed', error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  // Track product views when selectedProduct modal opens
  useEffect(() => {
    if (selectedProduct) {
      trackProductView(selectedProduct._id);
    }
  }, [selectedProduct]);

  const seasonProducts = useMemo(() => {
    const filtered = filterProductsBySeason(products, activeSeason);
    return sortProductsByStatus(filtered);
  }, [products, activeSeason]);

  // Real-time calculated trending products based on views/carts/purchases count
  const trendingProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const sorted = [...products].sort((a, b) => {
      const scoreA = (a.viewsCount || 0) * 1 + (a.cartCount || 0) * 5 + (a.purchasesCount || 0) * 10;
      const scoreB = (b.viewsCount || 0) * 1 + (b.cartCount || 0) * 5 + (b.purchasesCount || 0) * 10;
      return scoreB - scoreA;
    });
    const filtered = sorted.filter(p => p.season && p.season.includes(activeSeason));
    return filtered.slice(0, 6);
  }, [products, activeSeason]);

  // Personalized recommendations computed from localStorage history
  const personalizedProducts = useMemo(() => {
    return getPersonalizedRecommendations(products, 4);
  }, [products, selectedProduct]);

  const bestSellers = useMemo(() => products.filter(p => p.bestseller).slice(0, 4), [products]);
  const featuredProducts = useMemo(() => products.filter(p => p.featured).slice(0, 3), [products]);
  const heroProduct = seasonProducts[0] || products[0] || null;

  const handleAdd = (product, e) => {
    e.stopPropagation();
    if (product.premium && !isPremium) {
      setShowUpgrade(true);
      return;
    }
    addToCart(product);
    addToast(`${product.name} added to cart!`, 'success');
    trackProductCartAdd(product._id);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#080808] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0D0B08] via-[#1C1610] to-[#0A0806]" />

        {/* Animated luxury glow orbs dynamically colored by active season */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.35, 0.15],
            background: `radial-gradient(circle, ${palette.from}33 0%, transparent 70%)`
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-[700px] h-[700px] -left-60 -top-40 rounded-full blur-[100px] pointer-events-none"
        />
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.12, 0.28, 0.12],
            background: `radial-gradient(circle, ${palette.via}26 0%, transparent 70%)`
          }}
          transition={{ duration: 12, repeat: Infinity, delay: 2.5, ease: "easeInOut" }}
          className="absolute w-[500px] h-[500px] right-0 bottom-0 rounded-full blur-[90px] pointer-events-none"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.08, 0.2, 0.08],
            background: `radial-gradient(circle, ${palette.to}22 0%, transparent 70%)`
          }}
          transition={{ duration: 14, repeat: Infinity, delay: 5, ease: "easeInOut" }}
          className="absolute w-[400px] h-[400px] right-1/3 top-1/4 rounded-full blur-[80px] pointer-events-none"
        />

        {/* Dynamic 3D Moving Particle Field */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-50">
          {Array.from({ length: 18 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: Math.random() * 6 + 3,
                height: Math.random() * 6 + 3,
                background: i % 2 === 0 ? 'radial-gradient(circle, #C9A84C 0%, transparent 80%)' : 'radial-gradient(circle, #fff 0%, transparent 80%)',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                filter: 'blur(0.5px)',
              }}
              animate={{
                y: [0, Math.random() * -120 - 40, 0],
                x: [0, Math.random() * 40 - 20, 0],
                scale: [1, Math.random() * 1.6 + 0.6, 1],
                opacity: [0.15, Math.random() * 0.7 + 0.15, 0.15],
              }}
              transition={{
                duration: Math.random() * 18 + 12,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: Math.random() * 6,
              }}
            />
          ))}
        </div>

        {/* Glassmorphic lines overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage:'linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)', backgroundSize:'60px 60px' }} />

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-16 py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Left — Copy with animated entry on season switch */}
            <motion.div
              key={activeSeason}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-3 rounded-full border border-[rgba(201,168,76,0.3)] bg-[rgba(201,168,76,0.08)] px-5 py-2.5 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-[#C9A84C] animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A84C]">{palette.tagline} · {activeSeasonName}</span>
              </div>

              <h1 className="text-6xl md:text-7xl lg:text-[88px] font-bold text-white leading-[0.92] tracking-tight">
                <span className="block">Luxury</span>
                <span className="block shimmer-gold">Seasonal</span>
                <span className="block text-white/85">Beauty</span>
              </h1>

              <p className="text-xl text-white/60 leading-relaxed max-w-lg font-cormorant italic font-light">
                Curated skincare formulated for India's seasons. Premium ingredients, real results — delivered to your door in 48 hours.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/shop" className="premium-button gold-button text-[11px]">
                  Shop {activeSeasonName} Collection
                </Link>
                <Link to="/body-care"
                  className="premium-button text-[11px] border border-white/20 text-white hover:bg-white/10"
                  style={{background:'transparent'}}>
                  Explore Body Care
                </Link>
              </div>

              <div className="flex gap-10 pt-2">
                {[{v:'35+',l:'Products'},{v:'10K+',l:'Customers'},{v:'4.9★',l:'Rating'}].map(s=>(
                  <div key={s.l}>
                    <p className="text-3xl font-bold text-white">{s.v}</p>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-white/35 mt-1">{s.l}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right — 3D Product Card with animated entry */}
            <motion.div
              key={heroProduct?._id || activeSeason}
              initial={{ opacity: 0, scale: 0.95, x: 40 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              style={{ y: heroParallax }}
              className="relative hidden lg:block"
            >
              <div
                className="card-3d-wrapper cursor-pointer"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                <div
                  className="card-3d relative rounded-[32px] overflow-hidden border border-white/10 shadow-[0_40px_120px_rgba(0,0,0,0.6)] bg-slate-950"
                  style={{
                    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.02, 1.02, 1.02)`,
                    transition: isHovered ? 'none' : 'transform 0.5s ease-out',
                    transformStyle: 'preserve-3d',
                  }}
                  onClick={() => heroProduct && setSelectedProduct(heroProduct)}
                >
                  {/* Glow halo */}
                  <div
                    className="absolute -inset-4 rounded-[40px] blur-3xl opacity-30 pointer-events-none"
                    style={{
                      background: `linear-gradient(135deg,${palette.from},${palette.to})`,
                      transform: 'translateZ(-20px)'
                    }}
                  />

                  {/* Image wrapper */}
                  <div className="relative w-full h-[580px]">
                    {heroProduct
                      ? <img src={heroProduct.image} alt={heroProduct.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-white/5 animate-pulse" />}

                    {/* Glare reflection overlay */}
                    {isHovered && (
                      <div
                        className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
                        style={{
                          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.18) 0%, transparent 60%)`,
                        }}
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                    
                    <div className="absolute bottom-0 left-0 right-0 p-8" style={{ transform: 'translateZ(40px)' }}>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(201,168,76,0.2)] border border-[rgba(201,168,76,0.35)] px-3 py-1 mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A84C]">
                          ✦ Featured {heroProduct?.premium ? '· Premium' : ''}
                        </span>
                      </span>
                      <h3 className="text-2xl font-bold text-white mb-1">{heroProduct?.name}</h3>
                      <p className="text-white/55 text-sm mb-5 line-clamp-2">{heroProduct?.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-[#C9A84C]">
                          ₹{heroProduct?.price?.toLocaleString('en-IN')}
                        </span>
                        {heroProduct?.premium && !isPremium ? (
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              setShowUpgrade(true);
                            }}
                            className="premium-button text-[11px] px-6 py-3 border border-[#C9A84C] text-[#C9A84C] hover:bg-[#C9A84C] hover:text-black font-extrabold transition-all duration-300"
                            style={{ background: 'transparent' }}
                          >
                            🔒 Unlock Premium
                          </button>
                        ) : (
                          <button
                            onClick={e => heroProduct && handleAdd(heroProduct, e)}
                            className="premium-button gold-button text-[11px] px-6 py-3"
                          >
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating mini cards */}
              {featuredProducts[1] && (
                <motion.div animate={{y:[0,-14,0]}} transition={{duration:4,repeat:Infinity,ease:'easeInOut'}}
                  className="absolute -left-20 top-1/3 w-44 rounded-2xl overflow-hidden border border-white/12 shadow-2xl backdrop-blur-md"
                  style={{background:'rgba(255,255,255,0.07)'}}>
                  <img src={featuredProducts[1].image} alt="" className="w-full h-28 object-cover" />
                  <div className="p-3">
                    <p className="text-white text-xs font-semibold truncate">{featuredProducts[1].name}</p>
                    <p className="text-[#C9A84C] text-xs font-bold mt-0.5">₹{featuredProducts[1].price?.toLocaleString('en-IN')}</p>
                  </div>
                </motion.div>
              )}
              {featuredProducts[2] && (
                <motion.div animate={{y:[0,12,0]}} transition={{duration:5,repeat:Infinity,ease:'easeInOut',delay:1}}
                  className="absolute -right-10 top-10 w-40 rounded-2xl overflow-hidden border border-white/12 shadow-2xl backdrop-blur-md"
                  style={{background:'rgba(255,255,255,0.07)'}}>
                  <img src={featuredProducts[2].image} alt="" className="w-full h-24 object-cover" />
                  <div className="p-3">
                    <p className="text-white text-xs font-semibold truncate">{featuredProducts[2].name}</p>
                    <p className="text-[#C9A84C] text-xs font-bold mt-0.5">₹{featuredProducts[2].price?.toLocaleString('en-IN')}</p>
                  </div>
                </motion.div>
              )}

              {/* Rating badge */}
              <motion.div animate={{y:[0,-8,0]}} transition={{duration:3.5,repeat:Infinity,ease:'easeInOut',delay:0.5}}
                className="absolute -right-6 bottom-36 rounded-2xl border border-[rgba(201,168,76,0.3)] px-4 py-3 backdrop-blur-sm shadow-xl"
                style={{background:'rgba(201,168,76,0.1)'}}>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⭐</span>
                  <div>
                    <p className="text-white font-bold text-sm">4.9 / 5</p>
                    <p className="text-white/45 text-xs">10K+ reviews</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll cue */}
        <motion.div animate={{y:[0,10,0]}} transition={{duration:2,repeat:Infinity}}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-white/25 text-[10px] uppercase tracking-[0.35em]">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-[rgba(201,168,76,0.6)] to-transparent" />
        </motion.div>
      </section>

      {/* ── LUXURY BRANDS PARTNERSHIPS ── */}
      <section className="py-12 bg-white/40 dark:bg-black/10 border-y border-[rgba(201,168,76,0.12)]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16 flex flex-wrap justify-between items-center gap-8">
          <p className="text-[9px] uppercase tracking-[0.25em] text-gray-400 dark:text-gray-500 font-extrabold">Featured International Brands:</p>
          <div className="flex flex-wrap items-center gap-10 md:gap-14 opacity-50 dark:opacity-40">
            {['AESOP', 'CUROLOGY', 'ORDINARY', 'NIVEA', 'SEASONAL BEAUTY'].map((brand, i) => (
              <motion.span
                key={i}
                whileHover={{ scale: 1.05, opacity: 0.9 }}
                className="text-xs md:text-sm font-black tracking-[0.3em] font-serif text-gray-800 dark:text-white transition-all cursor-default"
              >
                {brand}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* ── SEASON SELECTOR ── */}
      <section className="relative z-20 py-8">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
          <motion.div initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
            className="luxury-card p-2 flex items-center justify-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold px-4 hidden sm:block">Season</span>
            <div className="w-px h-5 bg-[rgba(201,168,76,0.2)] hidden sm:block" />
            {seasonOptions.map(s=>(
              <button key={s.key} onClick={()=>setActiveSeason(s.key)}
                className={`relative px-7 py-3 rounded-full text-sm font-semibold transition-all duration-300 ${
                  activeSeason===s.key
                    ? 'bg-[#0D0D0D] dark:bg-[#FAF7F2] text-white dark:text-black shadow-lg'
                    : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white'}`}>
                {s.label}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── MARQUEE STRIP ── */}
      <div className="overflow-hidden border-y border-[rgba(201,168,76,0.1)] py-5 bg-[rgba(201,168,76,0.02)]">
        <div className="flex">
          <div className="marquee-track flex items-center gap-14 whitespace-nowrap">
            {['Premium Skincare','Seasonal Beauty','Natural Ingredients','Dermatologist Tested','Cruelty Free','Made in India',
              'Premium Skincare','Seasonal Beauty','Natural Ingredients','Dermatologist Tested','Cruelty Free','Made in India'].map((t,i)=>(
              <span key={i} className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#C9A84C]/50">
                <span className="w-1 h-1 rounded-full bg-[#C9A84C]/40" />{t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── WEATHER-BASED DYNAMIC PRODUCTS WIDGET ── */}
      <WeatherWidget 
        products={products} 
        onProductClick={setSelectedProduct} 
        onAddToCart={handleAdd} 
      />

      {/* ── TRENDING PRODUCTS ── */}
      <section className="py-28 max-w-[1400px] mx-auto px-6 lg:px-16">
        <motion.div initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
          className="flex items-end justify-between mb-14">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold mb-3">{activeSeasonName} Picks</p>
            <h2 className="text-5xl md:text-6xl font-bold text-[#0D0D0D] dark:text-white leading-tight">
              Trending<br/><span className="gold-text">This Season</span>
            </h2>
          </div>
          <Link to="/shop" className="hidden md:flex items-center gap-2 text-sm font-semibold text-[#C9A84C] hover:gap-4 transition-all duration-300">
            View All <span>→</span>
          </Link>
        </motion.div>

        <div className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory" style={{scrollbarWidth:'none'}}>
          {loading
            ? Array.from({length:4}).map((_,i)=>(
                <div key={i} className="snap-start min-w-[300px] h-[460px] rounded-3xl bg-gray-100 dark:bg-gray-900 animate-pulse flex-shrink-0" />
              ))
            : trendingProducts.map((product,i)=>(
                <motion.div key={product._id} initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}}
                  viewport={{once:true}} transition={{delay:i*0.07}}
                  className="snap-start min-w-[300px] flex-shrink-0 card-3d-wrapper">
                  <div onClick={()=>setSelectedProduct(product)}
                    className="luxury-card overflow-hidden cursor-pointer group h-full">
                    <div className="relative h-72 img-zoom">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      {product.premium && (
                        <div className="absolute top-4 left-4 rounded-full bg-gradient-to-r from-[#C9A84C] to-[#E8C97A] px-3 py-1.5 shadow-lg">
                          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-black">✦ Premium</span>
                        </div>
                      )}
                      {product.stock===0 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="bg-white text-black text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full">Out of Stock</span>
                        </div>
                      )}
                      {product.stock>0 && (
                        <button onClick={e=>handleAdd(product,e)}
                          className="absolute bottom-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 premium-button gold-button text-[11px] px-6 py-2.5 whitespace-nowrap">
                          Add to Cart
                        </button>
                      )}
                    </div>
                    <div className="p-6">
                      <p className="text-[10px] uppercase tracking-[0.25em] text-[#C9A84C] font-bold mb-2">{product.category}</p>
                      <h3 className="text-lg font-bold text-[#0D0D0D] dark:text-white mb-2 line-clamp-2">{product.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-bold text-[#0D0D0D] dark:text-white">₹{product.price?.toLocaleString('en-IN')}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[#C9A84C]">★</span>
                          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">{product.rating||4.5}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
          }
        </div>
      </section>

      {/* ── PERSONALIZED RECOMMENDATIONS ── */}
      {personalizedProducts.length > 0 && (
        <section className="py-24 bg-[#FAF7F2] dark:bg-[#0A0A0A] border-b border-[rgba(201,168,76,0.12)]">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-14">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C] mb-2 font-bold">Based on your behavior</p>
              <h2 className="text-5xl font-bold tracking-tight text-[#0D0D0D] dark:text-white font-serif">Recommended For You</h2>
            </motion.div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {personalizedProducts.map((product) => (
                <div key={product._id} className="card-3d-wrapper" onClick={() => setSelectedProduct(product)}>
                  <div className="luxury-card overflow-hidden cursor-pointer group h-full">
                    <div className="relative h-60 overflow-hidden">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      {product.premium && (
                        <div className="absolute top-4 left-4 rounded-full bg-[#C9A84C] text-black px-2.5 py-1 text-[8px] font-black uppercase tracking-wider shadow-md">
                          Premium
                        </div>
                      )}
                    </div>
                    <div className="p-5 space-y-2">
                      <h4 className="text-[9px] font-bold text-[#C9A84C] uppercase tracking-wider truncate">{product.brand}</h4>
                      <h3 className="text-sm font-bold text-[#0D0D0D] dark:text-white line-clamp-1 group-hover:text-[#C9A84C] transition-colors">{product.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{product.description}</p>
                      <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-white/5">
                        <span className="text-base font-black text-[#0D0D0D] dark:text-white">₹{product.price}</span>
                        <span className="text-xs text-[#C9A84C] font-semibold">★ {product.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AI SKIN CONSULTANT CTA BANNER ── */}
      <section className="py-20 max-w-[1400px] mx-auto px-6 lg:px-16">
        <div className="bg-gradient-to-r from-[#161210] via-[#0D0B08] to-[#1C1610] border border-[rgba(201,168,76,0.35)] rounded-[32px] p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-60 h-60 rounded-full blur-[90px] bg-[rgba(201,168,76,0.12)] pointer-events-none" />
          
          <div className="space-y-3 relative z-10 text-center md:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C] bg-[rgba(201,168,76,0.1)] border border-[#C9A84C]/30 rounded-full px-4.5 py-1.5 inline-block">
              ✦ Interactive Diagnostics
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-white font-serif tracking-tight leading-snug">
              Consult our AI Skin Specialist
            </h2>
            <p className="text-xs text-white/50 max-w-md font-light leading-relaxed">
              Answer a few questions about your skin type and current climate to receive a customized dermatological routine and product suggestions.
            </p>
          </div>
          
          <div className="relative z-10 shrink-0">
            <button
              onClick={() => setShowConsultant(true)}
              className="premium-button gold-button text-xs tracking-widest font-black uppercase px-8 py-4.5 shadow-lg shadow-[rgba(201,168,76,0.25)] bg-[#C9A84C] hover:bg-[#E8C97A] text-black font-extrabold transition-all rounded-full border-0 cursor-pointer"
            >
              ✨ Start Free Skin Quiz
            </button>
          </div>
        </div>
      </section>

      {/* ── WHAT WE OFFER ── */}
      <section className="py-24 bg-[#FAF7F2] dark:bg-[#070707] border-y border-[rgba(201,168,76,0.08)]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
          <div className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold mb-4">What We Offer</p>
            <h2 className="text-4xl md:text-5xl font-bold text-[#0D0D0D] dark:text-white font-cormorant italic">Our Premium Services</h2>
            <div className="w-20 h-px bg-[#C9A84C] mx-auto mt-5" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Climate-Tailored Skincare',
                desc: 'Specialized face washes, sunscreens, and gels designed dynamically to adapt to hot summers, humid monsoons, and dry winters.',
                icon: '🌦️'
              },
              {
                title: 'Luxury Wellness & Body Care',
                desc: 'Premium organic body lotions, talcum powders, underarm roll-ons, and botanical body mists to keep you refreshed and protected.',
                icon: '🌸'
              },
              {
                title: 'The Premium Member Club',
                desc: 'Unlock exclusive high-potency products, receive automated 10% discounts on checkout, and enjoy free 24h express shipping.',
                icon: '👑'
              }
            ].map((offer, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{ y: -8 }}
                className="luxury-card p-8 bg-white dark:bg-[#0D0B08] group"
              >
                <span className="text-4xl mb-4 block group-hover:scale-110 transition-transform duration-300">{offer.icon}</span>
                <h3 className="text-xl font-bold text-[#0D0D0D] dark:text-white mb-3">{offer.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-light">{offer.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <NiveaAdSection />

      {/* ── BEST SELLERS — Dark cinematic grid ── */}
      <section className="py-28 bg-[#0D0B08] dark:bg-[#050505] relative overflow-hidden">
        <div className="orb orb-gold absolute w-[600px] h-[600px] -left-40 top-0 opacity-20" />
        <div className="orb orb-rose absolute w-[400px] h-[400px] right-0 bottom-0 opacity-15" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-16">
          <motion.div initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold mb-4">Most Loved</p>
            <h2 className="text-5xl md:text-6xl font-bold text-white">Best Sellers</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loading
              ? Array.from({length:4}).map((_,i)=>(
                  <div key={i} className="h-[400px] rounded-3xl bg-white/5 animate-pulse" />
                ))
              : bestSellers.map((product,i)=>(
                  <motion.div key={product._id} initial={{opacity:0,scale:0.95}} whileInView={{opacity:1,scale:1}}
                    viewport={{once:true}} transition={{delay:i*0.1}}
                    onClick={()=>setSelectedProduct(product)}
                    className="group cursor-pointer relative rounded-3xl overflow-hidden border border-white/8 hover:border-[rgba(201,168,76,0.45)] transition-all duration-500"
                    style={{background:'rgba(255,255,255,0.04)'}}>
                    <div className="img-zoom h-64">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A84C] mb-1">{product.category}</p>
                      <h3 className="text-white font-bold text-lg mb-3 line-clamp-2">{product.name}</h3>
                      <div className="flex items-center justify-between">
                        <span className="text-[#C9A84C] font-bold text-lg">₹{product.price?.toLocaleString('en-IN')}</span>
                        <button onClick={e=>handleAdd(product,e)}
                          className="opacity-0 group-hover:opacity-100 transition-all duration-300 text-[11px] font-bold uppercase tracking-widest text-black bg-[#C9A84C] hover:bg-[#E8C97A] px-4 py-2 rounded-full">
                          Add
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
            }
          </div>
        </div>
      </section>

      {/* ── ABOUT US & HERITAGE ── */}
      <section className="py-28 max-w-[1400px] mx-auto px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold">About Us</p>
            <h2 className="text-4xl md:text-5xl font-bold text-[#0D0D0D] dark:text-white leading-tight font-serif">
              Science of Seasons, <br />
              <span className="gold-text">Crafted for Luxury</span>
            </h2>
            <div className="w-16 h-px bg-[#C9A84C]" />
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-light">
              Founded with the vision to harmonize beauty rituals with local climates, Seasonal Beauty crafts high-performance formulations tailored to Indian weather. We fuse time-tested natural active botanicals with state-of-the-art dermatological sciences.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-light">
              Every season calls for a shift in your skin barrier protection. From humid monsoons to dry winters, our curated packages guarantee balance, protection, and premium organic nourishment verified by global skincare laboratories.
            </p>
            <div className="pt-4">
              <Link to="/shop" className="premium-button text-[10px] uppercase font-bold tracking-widest border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white text-black dark:text-white px-6 py-3 rounded-full" style={{ background: 'transparent' }}>
                Discover Our Science
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-[32px] overflow-hidden border border-[rgba(201,168,76,0.18)] shadow-2xl h-[450px]"
          >
            <img
              src="https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80"
              alt="Skincare formulation laboratory"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B08]/85 via-transparent to-transparent flex items-end p-8">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#C9A84C] font-bold mb-1">Dermatology Verified</p>
                <h4 className="text-white font-bold text-lg">Tested under extreme Indian climate cycles</h4>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ── */}
      <section className="py-28 max-w-[1400px] mx-auto px-6 lg:px-16">
        <motion.div initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-center mb-16">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold mb-4">Our Promise</p>
          <h2 className="text-5xl md:text-6xl font-bold text-[#0D0D0D] dark:text-white">
            Why <span className="gold-text">Seasonal Shop</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {icon:'🌿',title:'Natural Ingredients',desc:'Handpicked botanicals formulated for Indian skin and climate.'},
            {icon:'🔬',title:'Dermatologist Tested',desc:'Every product clinically tested for safety and efficacy.'},
            {icon:'🌍',title:'Eco Packaging',desc:'Sustainable, recyclable packaging with zero compromise on luxury.'},
            {icon:'⚡',title:'48hr Delivery',desc:'Premium packaging delivered express across India.'},
          ].map((item,i)=>(
            <motion.div key={i} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}}
              viewport={{once:true}} transition={{delay:i*0.1}} whileHover={{y:-8}}
              className="luxury-card p-8 text-center group">
              <div className="text-5xl mb-5 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
              <div className="gold-line mb-5 mx-auto w-12" />
              <h3 className="text-lg font-bold text-[#0D0D0D] dark:text-white mb-3">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── EDITORIAL BLOG & ARTICLES ── */}
      <section className="py-28 bg-[#FAF7F2] dark:bg-[#060606] border-y border-[rgba(201,168,76,0.1)]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
          <div className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold mb-4">Editorial Blog</p>
            <h2 className="text-4xl md:text-5xl font-bold text-[#0D0D0D] dark:text-white font-serif">Seasonal Advice & Journals</h2>
            <div className="w-20 h-px bg-[#C9A84C] mx-auto mt-5" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Shielding Your Skin from Monsoon Humidity',
                desc: 'Excess humidity triggers oiliness and acne. Discover how non-comedogenic tea tree extracts can save your skin.',
                image: 'https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?auto=compress&cs=tinysrgb&w=500',
                date: 'June 01, 2026',
                tag: 'Monsoon Guide'
              },
              {
                title: 'Why SPF 50 Gel is Essential in Summers',
                desc: 'A complete breakdown of UV protection barriers and why lightweight gel formulations are critical in summers.',
                image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80',
                date: 'May 18, 2026',
                tag: 'Sun Protection'
              },
              {
                title: 'The Guide to Dry-Skin Winter Barriers',
                desc: 'Nourish your skin with natural lip lipids and body creams. Read our checklist for preventing skin cracks.',
                image: 'https://images.pexels.com/photos/6621463/pexels-photo-6621463.jpeg?auto=compress&cs=tinysrgb&w=500',
                date: 'Dec 12, 2025',
                tag: 'Winter Nourishment'
              }
            ].map((blog, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{ y: -8 }}
                className="luxury-card overflow-hidden h-full group bg-white dark:bg-[#0D0B08]"
              >
                <div className="h-56 img-zoom relative">
                  <img src={blog.image} alt={blog.title} className="w-full h-full object-cover animate-pulse-slow" />
                  <span className="absolute top-4 left-4 bg-[#0D0B08]/80 text-[#C9A84C] text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-[#C9A84C]/30">
                    {blog.tag}
                  </span>
                </div>
                <div className="p-6">
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold block mb-2">{blog.date}</span>
                  <h3 className="text-xl font-bold text-[#0D0D0D] dark:text-white mb-3 group-hover:text-[#C9A84C] transition-colors leading-snug font-serif">
                    {blog.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed mb-4 font-light">
                    {blog.desc}
                  </p>
                  <span className="text-[11px] font-bold text-[#C9A84C] inline-flex items-center gap-1 hover:gap-2 transition-all cursor-pointer">
                    Read Article <span>→</span>
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ProductModal product={selectedProduct} isOpen={!!selectedProduct} onClose={()=>setSelectedProduct(null)} />
      
      <AiSkinConsultantModal 
        isOpen={showConsultant} 
        onClose={() => setShowConsultant(false)} 
        products={products} 
        onAddToCart={handleAdd} 
        addToast={addToast} 
      />

      <PremiumUpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} />
      <AiChatWidget onTriggerPremium={() => setShowUpgrade(true)} />
      <PremiumFeatureSection />
      <PremiumCTASection />
      <PremiumTestimonials />
    </div>
  );
};

export default Home;
