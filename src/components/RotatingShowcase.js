import React, { useState } from 'react';
import ProductModal from './ProductModal';

const RotatingShowcase = ({ products = [], title = 'Season Essentials' }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  // If no products provided, render nothing or a fallback
  if (products.length === 0) return null;

  // Limit to at most 6 products for a nice circle
  const showcaseProducts = products.slice(0, 6);

  return (
    <div className="flex flex-col items-center py-20 overflow-hidden bg-gradient-to-b from-transparent to-gray-50 dark:to-[#111] rounded-3xl mb-12 relative transition-colors duration-300" style={{ perspective: '1200px' }}>
      
      <div className="mb-10 text-center">
        <h3 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm transition-colors">Hover to pause, click to view details</p>
      </div>

      <style>
        {`
          @keyframes spin3d {
            from { transform: rotateY(0deg); }
            to { transform: rotateY(360deg); }
          }
          .carousel-container {
            width: 220px;
            height: 280px;
            position: relative;
            transform-style: preserve-3d;
            animation: spin3d 20s infinite linear;
          }
          .carousel-container:hover {
            animation-play-state: paused;
          }
          .carousel-item {
            position: absolute;
            width: 100%;
            height: 100%;
            left: 0;
            top: 0;
            border-radius: 16px;
            box-shadow: 0 15px 35px rgba(0,0,0,0.2);
            overflow: hidden;
            border: 4px solid white;
            cursor: pointer;
            transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
            background: white;
          }
          .dark .carousel-item {
            border-color: #333;
            box-shadow: 0 15px 35px rgba(0,0,0,0.5);
          }
          .carousel-item:hover {
            box-shadow: 0 0 20px 5px rgba(0, 0, 0, 0.1);
          }
          .dark .carousel-item:hover {
            box-shadow: 0 0 20px 5px rgba(255, 255, 255, 0.1);
          }
          .carousel-item img {
            transition: transform 0.5s ease;
          }
          .carousel-item:hover img {
            transform: scale(1.1);
          }
        `}
      </style>

      <div className="carousel-container mb-16">
        {showcaseProducts.map((product, idx) => {
          const angle = (360 / showcaseProducts.length) * idx;
          return (
            <div 
              key={product._id || idx} 
              className="carousel-item group"
              style={{ transform: `rotateY(${angle}deg) translateZ(280px)` }}
              onClick={() => setSelectedProduct(product)}
            >
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-white font-bold text-center truncate">{product.name}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Render the ProductModal */}
      <ProductModal 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
    </div>
  );
};

export default RotatingShowcase;
