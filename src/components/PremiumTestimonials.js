import React from 'react';
import { motion } from 'framer-motion';

const PremiumTestimonials = () => {
  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Beauty Influencer',
      rating: 5,
      text: 'The seasonal logic is game-changing! I finally found products perfect for monsoon season.',
      avatar: '👩‍💼',
    },
    {
      name: 'Aisha Khan',
      role: 'Skincare Expert',
      rating: 5,
      text: 'Premium quality at affordable prices. The luxury packaging is just the cherry on top!',
      avatar: '👨‍⚕️',
    },
    {
      name: 'Meera Patel',
      role: 'Regular Customer',
      rating: 5,
      text: 'Been using Seasonal Shop for 6 months. The results are incredible and my skin has never looked better.',
      avatar: '👩‍🦰',
    },
  ];

  const renderStars = (rating) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={`text-lg ${i < rating ? 'text-yellow-500' : 'text-gray-300'}`}>
            ★
          </span>
        ))}
      </div>
    );
  };

  return (
    <section className="py-24 px-6 lg:px-12 bg-white/50 dark:bg-gray-950/50 backdrop-blur-sm">
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-gray-500 dark:text-gray-400 mb-4">
            LOVED BY CUSTOMERS
          </p>
          <h2 className="text-4xl md:text-5xl font-extrabold text-black dark:text-white mb-6">
            What Our Customers Say
          </h2>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="premium-card p-8 flex flex-col"
            >
              {/* Stars */}
              <div className="mb-4">
                {renderStars(testimonial.rating)}
              </div>

              {/* Quote */}
              <p className="text-gray-700 dark:text-gray-300 text-lg font-medium mb-8 flex-grow italic">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4 pt-6 border-t border-gray-200 dark:border-gray-800">
                <div className="text-4xl">{testimonial.avatar}</div>
                <div>
                  <p className="font-bold text-black dark:text-white">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 uppercase tracking-widest">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PremiumTestimonials;
