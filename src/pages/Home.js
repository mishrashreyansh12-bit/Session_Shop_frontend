import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import ProductModal from '../components/ProductModal';
import PremiumFeatureSection from '../components/PremiumFeatureSection';
import PremiumTestimonials from '../components/PremiumTestimonials';
import PremiumCTASection from '../components/PremiumCTASection';
import { getCurrentSeason, getSeasonDisplayName, filterProductsBySeason, sortProductsByStatus } from '../utils/seasonUtils';

const seasonOptions = [
  { key: 'summer', label: '☀ Summer' },
  { key: 'winter', label: '❄ Winter' },
  { key: 'rainy', label: '🌧 Rainy' },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [activeSeason, setActiveSeason] = useState(getCurrentSeason());
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { addToCart } = useCart();

  const activeSeasonName = getSeasonDisplayName(activeSeason);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get('http://localhost:5000/api/products');
        setProducts(data || []);
      } catch (error) {
        console.error('Products load failed', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const seasonProducts = useMemo(() => {
    const filtered = filterProductsBySeason(products, activeSeason);
    return sortProductsByStatus(filtered);
  }, [products, activeSeason]);

  const trendingProducts = useMemo(() => seasonProducts.slice(0, 6), [seasonProducts]);
  const bestSellers = useMemo(() => products.filter((product) => product.bestseller).slice(0, 4), [products]);
  const showcaseProducts = useMemo(() => {
    const uniqueSeasonItems = seasonProducts.filter((product, index, self) => self.findIndex((item) => item.image === product.image) === index);
    return uniqueSeasonItems.slice(0, 6);
  }, [seasonProducts]);
  const heroProduct = seasonProducts[0] || products[0] || null;

  return (
    <div className="min-h-screen bg-[#F8FBFF] dark:bg-[#050816] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-[#0f172a]" />
        <div className="absolute -left-20 top-16 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="absolute right-0 top-32 h-56 w-56 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-20 bg-white/10 backdrop-blur-xl" />

        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-12 py-20 lg:py-24">
          <div className="flex flex-col gap-6 lg:gap-8">
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur-xl shadow-lg shadow-slate-900/10">
              <span className="font-semibold">Season logic</span>
              <span className="text-slate-300">Current: {activeSeasonName}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="max-w-2xl"
                >
                  <p className="text-sm uppercase tracking-[0.35em] text-sky-300">Premium Seasonal Care</p>
                  <h1 className="mt-4 text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">Real products, real weather logic, premium results.</h1>
                  <p className="mt-6 text-lg text-slate-200/90 leading-9">See the best {activeSeasonName.toLowerCase()} essentials first with our seasonal filter. From sunscreen and cooling gels in summer to rich creams and oils in winter, your homepage now feels like a curated store.</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="flex flex-wrap gap-4"
                >
                  <Link to="/shop" className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-900 shadow-xl shadow-slate-950/10 transition duration-300 hover:-translate-y-0.5 hover:bg-slate-100">
                    Explore {activeSeasonName} Essentials
                  </Link>
                  <Link to="/body-care" className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-7 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition duration-300 hover:bg-white/15">
                    Get Glow Ready ☀
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  {[
                    { label: 'Top sellers', value: `${bestSellers.length}` },
                    { label: 'Season-ready', value: `${seasonProducts.length}` },
                    { label: 'Premium sets', value: '12+' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-[1.75rem] border border-white/15 bg-white/10 p-5 text-white shadow-[0_30px_80px_-60px_rgba(255,255,255,0.5)] backdrop-blur-xl">
                      <p className="text-3xl font-extrabold">{item.value}</p>
                      <p className="mt-2 text-sm uppercase tracking-[0.2em] text-slate-200/80">{item.label}</p>
                    </div>
                  ))}
                </motion.div>
              </div>

              <div className="relative rounded-[2.5rem] border border-white/10 bg-white/10 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5" />
                <div className="relative">
                  <div className="rounded-[2rem] overflow-hidden border border-white/15 bg-slate-950 shadow-xl">
                    {heroProduct ? (
                      <img src={heroProduct.image} alt={heroProduct.name} className="h-[520px] w-full object-cover" />
                    ) : (
                      <div className="h-[520px] bg-slate-800" />
                    )}
                  </div>

                  <div className="absolute left-6 top-6 rounded-full bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white backdrop-blur-sm">{activeSeasonName} hero</div>

                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="rounded-[2rem] border border-white/15 bg-black/60 p-6 text-white backdrop-blur-xl">
                      <p className="text-xs uppercase tracking-[0.3em] text-sky-300">Featured product</p>
                      <h2 className="mt-3 text-3xl font-bold leading-tight">{heroProduct?.name || 'Seasonal Essential'}</h2>
                      <p className="mt-3 text-sm text-slate-300 max-w-xl">{heroProduct?.description || 'Designed to meet the highest seasonal demands with targeted care and clean ingredients.'}</p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <span className="rounded-full bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-slate-100">₹{heroProduct?.price?.toLocaleString('en-IN') || '499'}</span>
                        <Link to="/shop" className="rounded-full bg-sky-500 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-sky-400 transition">Shop Now</Link>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 -mt-16">
        <div className="rounded-[2rem] border border-white/15 bg-white/90 p-4 shadow-2xl shadow-slate-950/10 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {seasonOptions.map((season) => (
              <button
                key={season.key}
                onClick={() => setActiveSeason(season.key)}
                className={`rounded-full px-5 py-3 text-sm font-semibold transition ${activeSeason === season.key ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'bg-white/80 text-slate-800 hover:bg-slate-50'}`}>
                {season.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Trending Products</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">Top season picks</h2>
          </div>
          <p className="max-w-2xl text-sm text-slate-500 dark:text-slate-400">A premium carousel of the season’s best products with the strongest visual appeal and relevance.</p>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="min-w-[320px] rounded-[2rem] bg-slate-100 dark:bg-slate-900 h-[380px] animate-pulse" />
            ))
          ) : (
            trendingProducts.map((product) => (
              <motion.div
                key={product._id}
                whileHover={{ y: -8 }}
                className="snap-start min-w-[320px] flex-shrink-0 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xl transition duration-300 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950 cursor-pointer three-d-card"
                onClick={() => setSelectedProduct(product)}
              >
                <div className="relative overflow-hidden rounded-[2rem] h-72 bg-slate-100 three-d-panel">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover transition duration-500 hover:scale-105" />
                </div>
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{product.category}</p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{product.name}</h3>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{product.description?.slice(0, 80)}…</p>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">₹{product.price?.toLocaleString('en-IN')}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-24">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-950 transition-colors">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Best Sellers</p>
            <h2 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Our highest-rated collections</h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {bestSellers.map((product) => (
                <div
                  key={product._id}
                  onClick={() => setSelectedProduct(product)}
                  className="cursor-pointer rounded-[1.75rem] border border-slate-200 p-4 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  <img src={product.image} alt={product.name} className="h-36 w-full rounded-[1.5rem] object-cover" />
                  <div className="mt-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{product.category}</p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{product.name}</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">₹{product.price?.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-950 transition-colors">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Why Choose Us</p>
            <h2 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Why customers trust Seasonal Shop</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                { title: 'Real Season Logic', text: 'Products curated for current weather and skin needs.' },
                { title: 'Premium Visuals', text: 'Modern card design with soft glow and glass-style polish.' },
                { title: 'Trusted Ingredients', text: 'Formulas for sun, rain and winter care.' },
                { title: 'Always Available', text: 'Shop All keeps every essential product live.' },
              ].map((item) => (
                <div key={item.title} className="rounded-[1.75rem] border border-slate-200/80 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900 transition-colors">
                  <p className="text-sm uppercase tracking-[0.3em] text-sky-500">★</p>
                  <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-24 pb-24">
        <div className="rounded-[2rem] border border-white/10 bg-white/90 p-8 shadow-2xl shadow-slate-950/10 backdrop-blur-xl">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Our Selection</p>
              <h2 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Best Sellers</h2>
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">A curated carousel of our most loved products, chosen with care for the best experience.</p>
            </div>
            <div className="overflow-hidden rounded-[2rem] bg-slate-950 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {(showcaseProducts.length ? showcaseProducts : trendingProducts).slice(0, 4).map((product) => (
                  <div
                    key={product._id}
                    onClick={() => setSelectedProduct(product)}
                    className="group cursor-pointer overflow-hidden rounded-[1.75rem] border border-slate-700 bg-slate-950 p-4 transition duration-300 hover:-translate-y-1 hover:border-sky-400"
                  >
                    <div className="overflow-hidden rounded-[1.5rem] bg-slate-900">
                      <img src={product.image} alt={product.name} className="h-56 w-full object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <div className="mt-4">
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{product.category}</p>
                      <h3 className="mt-2 text-lg font-bold text-white">{product.name}</h3>
                      <p className="mt-2 text-sm text-slate-400">{product.description?.slice(0, 90)}…</p>
                      <div className="mt-4 flex items-center justify-between gap-4">
                        <span className="text-lg font-bold text-white">₹{product.price?.toLocaleString('en-IN')}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                          className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-400"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProductModal product={selectedProduct} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} />

      {/* Premium Feature Section */}
      <PremiumFeatureSection />

      {/* Premium CTA Section */}
      <PremiumCTASection />

      {/* Testimonials Section */}
      <PremiumTestimonials />
    </div>
  );
};

export default Home;
