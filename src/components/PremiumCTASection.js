import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const PremiumCTASection = () => (
  <section className="py-28 px-6 lg:px-16 relative overflow-hidden bg-[#0D0B08] dark:bg-[#050505]">
    {/* Orbs */}
    <motion.div
      animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
      transition={{ duration: 10, repeat: Infinity }}
      className="orb orb-gold absolute w-[600px] h-[600px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    />
    <div className="orb orb-rose absolute w-[300px] h-[300px] right-20 top-10 opacity-15" />
    <div className="orb orb-sky absolute w-[250px] h-[250px] left-20 bottom-10 opacity-10" />

    {/* Grid */}
    <div className="absolute inset-0 opacity-[0.03]"
      style={{ backgroundImage: 'linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

    <div className="relative z-10 max-w-[1000px] mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(201,168,76,0.3)] bg-[rgba(201,168,76,0.08)] px-5 py-2.5 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] animate-pulse" />
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C9A84C]">Limited Time Offer</span>
        </div>

        <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
          Experience<br />
          <span className="shimmer-gold">Luxury Seasonal</span><br />
          Care
        </h2>

        <p className="text-xl text-white/50 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
          Discover our curated collection of premium seasonal beauty products. Tailored to your skin's needs throughout the year.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link to="/shop" className="premium-button gold-button text-[11px] px-10 py-4">
            Shop Now
          </Link>
          <Link to="/body-care"
            className="premium-button text-[11px] px-10 py-4 border border-white/20 text-white hover:bg-white/10"
            style={{ background: 'transparent' }}>
            Browse Collection
          </Link>
        </div>

        {/* Trust stats */}
        <div className="flex flex-wrap justify-center gap-12">
          {[
            { value: '10K+', label: 'Happy Customers' },
            { value: '100%', label: 'Satisfaction Rated' },
            { value: '48hrs', label: 'Fast Delivery' },
            { value: '35+', label: 'Premium Products' },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <p className="text-3xl font-bold gold-text">{s.value}</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/35 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  </section>
);

export default PremiumCTASection;
