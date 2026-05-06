import React from 'react';
import { motion } from 'framer-motion';

const PremiumFeatureSection = () => {
  const features = [
    {
      icon: '🌿',
      title: 'Premium Ingredients',
      description: 'Handpicked natural ingredients for optimal seasonal care',
    },
    {
      icon: '✨',
      title: 'Luxury Formulation',
      description: 'Dermatologist-tested and cruelty-free beauty products',
    },
    {
      icon: '🌍',
      title: 'Sustainable',
      description: 'Eco-friendly packaging with zero environmental impact',
    },
    {
      icon: '⚡',
      title: 'Fast Delivery',
      description: 'Premium packaging delivered to your door in 48 hours',
    },
  ];

  return (
    <section className="py-20 px-6 lg:px-12">
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-gray-500 dark:text-gray-400 mb-4">
            WHY CHOOSE US
          </p>
          <h2 className="text-4xl md:text-5xl font-extrabold text-black dark:text-white mb-6">
            Premium Beauty, Made Simple
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Discover why thousands of beauty enthusiasts trust us for their seasonal skincare needs
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="premium-card p-8 hover:shadow-2xl"
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-black dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PremiumFeatureSection;
