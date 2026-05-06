import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const PremiumCTASection = () => {
  return (
    <section className="py-24 px-6 lg:px-12 overflow-hidden">
      <div className="max-w-[1400px] mx-auto">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black dark:from-gray-950 dark:via-gray-900 dark:to-black opacity-5 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="relative premium-card p-12 lg:p-20 text-center border-2 border-gray-200/50 dark:border-gray-800/50"
        >
          {/* Decorative Elements */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full opacity-20 blur-2xl" />
          <div className="absolute -bottom-8 right-10 w-20 h-20 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full opacity-20 blur-2xl" />

          {/* Content */}
          <div className="relative z-10">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-extrabold text-black dark:text-white mb-6"
            >
              Experience Luxury
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-400">
                Seasonal Care
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              viewport={{ once: true }}
              className="text-xl text-gray-700 dark:text-gray-300 mb-10 max-w-2xl mx-auto"
            >
              Discover our curated collection of premium seasonal beauty products. Tailored to your skin's needs throughout the year.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link
                to="/shop"
                className="premium-button-primary text-base px-10 py-4"
              >
                Shop Now
              </Link>
              <Link
                to="/body-care"
                className="premium-button-secondary text-base px-10 py-4"
              >
                Browse Collection
              </Link>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              viewport={{ once: true }}
              className="mt-12 flex flex-wrap justify-center gap-8 text-center"
            >
              <div>
                <p className="text-3xl font-bold text-black dark:text-white">10K+</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Happy Customers</p>
              </div>
              <div className="border-l border-gray-300 dark:border-gray-700" />
              <div>
                <p className="text-3xl font-bold text-black dark:text-white">100%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Satisfaction Rated</p>
              </div>
              <div className="border-l border-gray-300 dark:border-gray-700" />
              <div>
                <p className="text-3xl font-bold text-black dark:text-white">48hrs</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Fast Delivery</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PremiumCTASection;
