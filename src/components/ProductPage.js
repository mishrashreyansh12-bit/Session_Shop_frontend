import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import ProductModal from './ProductModal';
import PremiumProductCard from './PremiumProductCard';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import API_BASE from '../utils/api';
import { trackSearchQuery } from '../utils/recommendationEngine';

const SEASON_CONFIG = {
  Summer: {
    from: '#FF6B35', to: '#FFD700',
    orb1: 'rgba(255,107,53,0.5)', orb2: 'rgba(255,215,0,0.3)',
    icon: '☀️', tag: 'Glow Season', accent: '#F7931E',
  },
  Winter: {
    from: '#667EEA', to: '#A8EDEA',
    orb1: 'rgba(102,126,234,0.5)', orb2: 'rgba(168,237,234,0.3)',
    icon: '❄️', tag: 'Nourish Season', accent: '#A8EDEA',
  },
  Rainy: {
    from: '#11998E', to: '#56CCF2',
    orb1: 'rgba(17,153,142,0.5)', orb2: 'rgba(86,204,242,0.3)',
    icon: '🌧️', tag: 'Protect Season', accent: '#38EF7D',
  },
  Shop: {
    from: '#C9A84C', to: '#E8C97A',
    orb1: 'rgba(201,168,76,0.5)', orb2: 'rgba(232,201,122,0.3)',
    icon: '✨', tag: 'All Collections', accent: '#C9A84C',
  },
  'Body Care': {
    from: '#F093FB', to: '#FDB99B',
    orb1: 'rgba(240,147,251,0.5)', orb2: 'rgba(253,185,155,0.3)',
    icon: '🌸', tag: 'Body Essentials', accent: '#F5576C',
  },
};

const DEFAULT_CFG = SEASON_CONFIG['Shop'];

const ProductPage = ({ seasonName, title, subtitle, bgColor, categoryFilter, children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    setVisibleCount(24);
  }, [searchTerm, activeCategory]);

  // Debounced search query tracker
  useEffect(() => {
    if (!searchTerm.trim()) return;
    const timer = setTimeout(() => {
      trackSearchQuery(searchTerm);
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { addToCart } = useCart();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 120]);
  const cfg = SEASON_CONFIG[seasonName] || DEFAULT_CFG;

  const uniqueProducts = products.filter((p, i, s) =>
    i === s.findIndex((o) => o._id === p._id)
  );

  const categories = [
    'All',
    ...new Set(
      uniqueProducts.flatMap((p) => [p.category, ...(p.categories || [])]).filter(Boolean)
    ),
  ];

  // Smart Search logic with semantic weights and relevance ranking
  const filteredProducts = React.useMemo(() => {
    let result = uniqueProducts.filter((product) => {
      return (
        activeCategory === 'All' ||
        product.category === activeCategory ||
        (product.categories || []).includes(activeCategory)
      );
    });

    const query = searchTerm.trim().toLowerCase();
    if (!query) return result;

    const tokens = query.split(' ').filter(Boolean);
    
    const scored = result.map((product) => {
      let score = 0;
      
      const prodName = (product.name || '').toLowerCase();
      const prodDesc = (product.description || '').toLowerCase();
      const prodCat = (product.category || '').toLowerCase();
      const prodSub = (product.subcategory || '').toLowerCase();
      const prodTags = (product.tags || []).map(t => t.toLowerCase());
      const prodSkin = (product.skinType || []).map(s => s.toLowerCase());
      const prodConcerns = (product.concerns || []).map(c => c.toLowerCase());
      const prodSeason = (product.season || []).map(s => s.toLowerCase());

      tokens.forEach(token => {
        // Match skin type (e.g. "oily" query matches oily skin type products)
        if (prodSkin.some(s => s.includes(token))) score += 25;
        
        // Match concern (e.g. "acne" query matches Acne concern products)
        if (prodConcerns.some(c => c.includes(token))) score += 25;
        
        // Match season
        if (prodSeason.includes(token)) score += 15;
        
        // Category / Subcategory
        if (prodCat.includes(token)) score += 10;
        if (prodSub.includes(token)) score += 12;

        // Name matches (highly relevant)
        if (prodName.includes(token)) {
          score += 15;
          const words = prodName.split(' ');
          if (words.includes(token)) score += 10;
        }

        // Tags match
        if (prodTags.includes(token)) score += 8;

        // Description matches
        if (prodDesc.includes(token)) score += 3;
      });

      return { product, score };
    });

    return scored
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.product);
  }, [uniqueProducts, searchTerm, activeCategory]);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        let data;
        if (seasonName === 'All' || seasonName === 'Shop') {
          data = (await axios.get(`${API_BASE}/api/products`)).data;
        } else if (categoryFilter) {
          const all = (await axios.get(`${API_BASE}/api/products`)).data;
          data = all.filter((p) =>
            p.category?.toLowerCase().includes(categoryFilter.toLowerCase()) ||
            (p.categories || []).some((c) => c.toLowerCase().includes(categoryFilter.toLowerCase()))
          );
        } else {
          data = (await axios.get(`${API_BASE}/api/products/season/${seasonName.toLowerCase()}`)).data;
        }
        setProducts(data);
      } catch {
        setError('Failed to load collection.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [seasonName, categoryFilter]);

  return (
    <>
      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedProduct(null); }}
      />

      <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#080808]">

        {/* ══════════════════════════════════════
            HERO — full dark cinematic
        ══════════════════════════════════════ */}
        <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
          {/* Base dark bg */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0D0B08] via-[#161210] to-[#080808]" />

          {/* Orb 1 */}
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-[800px] h-[800px] -left-60 -top-60 rounded-full blur-[120px] pointer-events-none"
            style={{ background: `radial-gradient(circle, ${cfg.orb1} 0%, transparent 65%)` }}
          />
          {/* Orb 2 */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.45, 0.2] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
            className="absolute w-[600px] h-[600px] right-0 bottom-0 rounded-full blur-[100px] pointer-events-none"
            style={{ background: `radial-gradient(circle, ${cfg.orb2} 0%, transparent 65%)` }}
          />
          {/* Orb 3 center */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 7 }}
            className="absolute w-[400px] h-[400px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px] pointer-events-none"
            style={{ background: `radial-gradient(circle, rgba(201,168,76,0.2) 0%, transparent 70%)` }}
          />

          {/* Gold grid */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: 'linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />

          {/* Noise grain */}
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")" }}
          />

          <motion.div style={{ y: heroY }} className="relative z-10 w-full max-w-[1200px] mx-auto px-6 lg:px-16 py-32 text-center">

            {/* Season badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-3 rounded-full border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.1)] px-6 py-3 backdrop-blur-md mb-8"
            >
              <motion.span
                animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-[#C9A84C]"
              />
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-[#C9A84C]">
                {cfg.icon}&nbsp;&nbsp;{cfg.tag}
              </span>
            </motion.div>

            {/* Main title */}
            <motion.h1
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1 }}
              className="text-6xl md:text-8xl lg:text-[100px] font-black text-white leading-[0.88] tracking-tight mb-6"
            >
              <span
                className="block"
                style={{
                  background: `linear-gradient(135deg, ${cfg.from} 0%, #fff 50%, ${cfg.to} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {title}
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }}
              className="text-lg md:text-xl text-white/45 max-w-xl mx-auto leading-relaxed font-light mb-10"
            >
              {subtitle}
            </motion.p>

            {/* Gold line */}
            <motion.div
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 0.4 }}
              className="w-40 h-px mx-auto mb-10"
              style={{ background: `linear-gradient(90deg, transparent, ${cfg.accent}, transparent)` }}
            />

            {/* Stats */}
            {!loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
                className="flex justify-center gap-12"
              >
                {[
                  { v: uniqueProducts.length, l: 'Products' },
                  { v: categories.length - 1, l: 'Categories' },
                  { v: uniqueProducts.filter((p) => p.premium).length || '—', l: 'Premium' },
                ].map((s) => (
                  <div key={s.l} className="text-center">
                    <p className="text-4xl font-black text-white">{s.v}</p>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 mt-1.5">{s.l}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </motion.div>

          {/* Bottom fade into page */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#FAF7F2] dark:from-[#080808] to-transparent" />
        </section>

        {/* ══════════════════════════════════════
            STICKY FILTER BAR
        ══════════════════════════════════════ */}
        <div className="sticky top-[79px] z-40">
          {/* Glass bg */}
          <div className="absolute inset-0 bg-[rgba(250,247,242,0.9)] dark:bg-[rgba(8,8,8,0.92)] backdrop-blur-2xl border-b border-[rgba(201,168,76,0.15)]" />

          <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-16 py-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-3">

              {/* Search */}
              <div className="relative w-full sm:max-w-sm">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-[#C9A84C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${seasonName} products...`}
                  className="w-full rounded-full border border-[rgba(201,168,76,0.2)] bg-white dark:bg-[#111] py-2.5 pl-11 pr-5 text-sm text-slate-900 dark:text-white outline-none transition-all duration-300 focus:border-[#C9A84C] focus:shadow-[0_0_0_3px_rgba(201,168,76,0.15)] placeholder:text-gray-400 dark:placeholder:text-gray-600"
                />
              </div>

              {/* Count badge */}
              <div className="flex items-center gap-2 text-sm shrink-0">
                <span className="px-3 py-1 rounded-full bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.25)] text-[#C9A84C] font-bold text-xs">
                  {filteredProducts.length} results
                </span>
                <span className="text-gray-400 dark:text-gray-600 text-xs">of {uniqueProducts.length}</span>
              </div>
            </div>

            {/* Category pills */}
            {!loading && !error && categories.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {categories.map((cat) => (
                  <motion.button
                    key={cat}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${
                      activeCategory === cat
                        ? 'text-black shadow-lg shadow-[rgba(201,168,76,0.4)]'
                        : 'bg-transparent border border-[rgba(201,168,76,0.15)] text-gray-500 dark:text-gray-500 hover:border-[rgba(201,168,76,0.4)] hover:text-[#C9A84C]'
                    }`}
                    style={
                      activeCategory === cat
                        ? { background: `linear-gradient(135deg, ${cfg.from}, ${cfg.to})` }
                        : {}
                    }
                  >
                    {cat}
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ══════════════════════════════════════
            CHILDREN (RotatingShowcase etc.)
        ══════════════════════════════════════ */}
        {children && (
          <div className="max-w-[1400px] mx-auto px-6 lg:px-16 pt-12">
            {React.Children.map(children, (child) =>
              React.isValidElement(child) ? React.cloneElement(child, { products }) : child
            )}
          </div>
        )}

        {/* ══════════════════════════════════════
            PRODUCTS GRID
        ══════════════════════════════════════ */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16 py-16">

          {/* Section label */}
          {!loading && !error && filteredProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-end justify-between mb-12"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold mb-2">
                  {activeCategory === 'All' ? `${seasonName} Collection` : activeCategory}
                </p>
                <h2 className="text-4xl md:text-5xl font-black text-[#0D0D0D] dark:text-white leading-tight">
                  {activeCategory === 'All' ? 'All Products' : activeCategory}
                </h2>
              </div>
              <div className="hidden md:block w-px h-12 bg-gradient-to-b from-transparent via-[rgba(201,168,76,0.4)] to-transparent" />
            </motion.div>
          )}

          {/* Loading skeletons */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-3xl overflow-hidden border border-[rgba(201,168,76,0.1)]">
                  <div className="h-72 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-[#111] dark:to-[#1a1a1a] animate-pulse" />
                  <div className="p-5 space-y-3 bg-white dark:bg-[#0d0d0d]">
                    <div className="h-2.5 w-1/3 bg-[rgba(201,168,76,0.15)] rounded-full animate-pulse" />
                    <div className="h-5 w-3/4 bg-gray-200 dark:bg-[#1a1a1a] rounded-full animate-pulse" />
                    <div className="h-3 w-full bg-gray-100 dark:bg-[#151515] rounded-full animate-pulse" />
                    <div className="h-3 w-2/3 bg-gray-100 dark:bg-[#151515] rounded-full animate-pulse" />
                    <div className="flex justify-between pt-2">
                      <div className="h-6 w-16 bg-gray-200 dark:bg-[#1a1a1a] rounded-full animate-pulse" />
                      <div className="h-8 w-8 bg-[rgba(201,168,76,0.15)] rounded-full animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <span className="text-6xl">⚠️</span>
              <p className="text-red-500 font-semibold text-lg">{error}</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && filteredProducts.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-32 gap-5"
            >
              <div className="w-24 h-24 rounded-full bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] flex items-center justify-center text-4xl">
                🔍
              </div>
              <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">No products found</p>
              <p className="text-sm text-gray-400">Try a different search or category</p>
              <button
                onClick={() => { setSearchTerm(''); setActiveCategory('All'); }}
                className="mt-2 px-8 py-3 rounded-full font-bold text-[11px] uppercase tracking-[0.2em] text-black transition-all hover:shadow-lg hover:shadow-[rgba(201,168,76,0.3)] hover:-translate-y-0.5"
                style={{ background: `linear-gradient(135deg, ${cfg.from}, ${cfg.to})` }}
              >
                Clear Filters
              </button>
            </motion.div>
          )}

          {/* Products */}
          {!loading && !error && filteredProducts.length > 0 && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              <AnimatePresence>
                {filteredProducts.slice(0, visibleCount).map((product) => (
                  <motion.div
                    key={product._id}
                    layout
                    variants={{
                      hidden: { opacity: 0, y: 40, scale: 0.95 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
                    }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    className="card-3d-wrapper"
                  >
                    <PremiumProductCard
                      product={product}
                      onSelect={() => { setSelectedProduct(product); setIsModalOpen(true); }}
                      onAddToCart={() => addToCart(product)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {visibleCount < filteredProducts.length && (
            <div className="flex justify-center mt-12">
              <button
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="premium-button gold-button text-xs tracking-widest font-black uppercase px-10 py-4 shadow-lg shadow-[rgba(201,168,76,0.15)]"
              >
                Load More Products
              </button>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════
            BOTTOM DARK BANNER
        ══════════════════════════════════════ */}
        <section className="relative overflow-hidden py-28">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0D0B08] via-[#161210] to-[#080808]" />
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute w-[700px] h-[700px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] pointer-events-none"
            style={{ background: `radial-gradient(circle, ${cfg.orb1} 0%, transparent 65%)` }}
          />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
          <div className="relative z-10 text-center max-w-2xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            >
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#C9A84C] font-black mb-5">
                {cfg.icon}&nbsp;&nbsp;{cfg.tag}
              </p>
              <h2
                className="text-5xl md:text-6xl font-black mb-5 leading-tight"
                style={{
                  background: `linear-gradient(135deg, ${cfg.from}, #fff 50%, ${cfg.to})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {title}
              </h2>
              <div className="w-24 h-px mx-auto mb-6"
                style={{ background: `linear-gradient(90deg, transparent, ${cfg.accent}, transparent)` }}
              />
              <p className="text-white/35 text-base leading-relaxed font-light">{subtitle}</p>
            </motion.div>
          </div>
        </section>

      </div>
    </>
  );
};

export default ProductPage;
