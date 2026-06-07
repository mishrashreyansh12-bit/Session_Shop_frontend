import React from 'react';
import { motion } from 'framer-motion';

const features = [
  {
    icon: '🌿',
    title: 'Natural Ingredients',
    description: 'Handpicked botanicals and actives formulated specifically for Indian skin types and climate conditions.',
    stat: '100%',
    statLabel: 'Natural',
  },
  {
    icon: '✨',
    title: 'Luxury Formulation',
    description: 'Dermatologist-tested, cruelty-free formulas that deliver visible results from the very first use.',
    stat: '50+',
    statLabel: 'Actives',
  },
  {
    icon: '🌍',
    title: 'Sustainable',
    description: 'Eco-conscious packaging made from recycled materials — luxury without the environmental cost.',
    stat: '0',
    statLabel: 'Plastic Waste',
  },
  {
    icon: '⚡',
    title: 'Express Delivery',
    description: 'Premium packaging, carefully sealed and delivered to your door within 48 hours across India.',
    stat: '48h',
    statLabel: 'Delivery',
  },
];

const PremiumFeatureSection = () => (
  <section className="py-28 px-6 lg:px-16 relative overflow-hidden">
    {/* Background */}
    <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2] via-[#F5EFE4] to-[#FAF7F2] dark:from-[#080808] dark:via-[#0F0C08] dark:to-[#080808]" />
    <div className="orb orb-gold absolute w-[500px] h-[500px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10" />

    <div className="relative z-10 max-w-[1400px] mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-20"
      >
        <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-[#C9A84C] mb-4">Why Choose Us</p>
        <h2 className="text-5xl md:text-6xl font-bold text-[#0D0D0D] dark:text-white mb-6">
          Premium Beauty,<br />
          <span className="gold-text">Made Simple</span>
        </h2>
        <div className="gold-line w-24 mx-auto" />
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -10 }}
            className="luxury-card p-8 group text-center relative overflow-hidden"
          >
            {/* Glow on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-[rgba(201,168,76,0.06)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[24px]" />

            <div className="relative z-10">
              <div className="text-5xl mb-5 group-hover:scale-110 transition-transform duration-400">{f.icon}</div>

              {/* Stat */}
              <div className="mb-5">
                <p className="text-3xl font-bold gold-text">{f.stat}</p>
                <p className="text-[10px] uppercase tracking-[0.25em] text-gray-400 dark:text-gray-500 mt-1">{f.statLabel}</p>
              </div>

              <div className="gold-line w-10 mx-auto mb-5" />

              <h3 className="text-lg font-bold text-[#0D0D0D] dark:text-white mb-3">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default PremiumFeatureSection;
