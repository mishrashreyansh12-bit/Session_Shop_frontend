import React, { useState } from 'react';
import ProductModal from './ProductModal';

const RotatingShowcase = ({ products = [], title = 'Season Essentials' }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const container = e.currentTarget;
    const box = container.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const rotateY = ((x - box.width / 2) / (box.width / 2)) * 16;
    const rotateX = -((y - box.height / 2) / (box.height / 2)) * 16;
    setTilt({ x: rotateX, y: rotateY });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  // If no products provided, render nothing or a fallback
  if (products.length === 0) return null;

  // Limit to at most 6 products for a nice circle
  const showcaseProducts = products.slice(0, 6);

  return (
    <div 
      className="flex flex-col items-center py-20 overflow-hidden bg-gradient-to-b from-transparent to-[rgba(201,168,76,0.02)] dark:to-[#0D0B08]/40 border border-[rgba(201,168,76,0.12)] rounded-[32px] mb-12 relative transition-colors duration-300 shadow-[0_15px_40px_rgba(0,0,0,0.02)]" 
      style={{ perspective: '1200px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      
      <div className="mb-14 text-center z-10">
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C] mb-2 block">✦ Interactive 3D Orbit ✦</span>
        <h3 className="text-3xl font-bold text-gray-800 dark:text-white transition-colors tracking-tight font-serif">{title}</h3>
        <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Move cursor to orbit 3D space · Click to view detail</p>
      </div>

      <style>
        {`
          @keyframes spin3d {
            from { transform: rotateY(0deg); }
            to { transform: rotateY(360deg); }
          }
          .carousel-perspective-wrapper {
            transform-style: preserve-3d;
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 320px;
          }
          .carousel-container {
            width: 190px;
            height: 250px;
            position: relative;
            transform-style: preserve-3d;
            animation: spin3d 24s infinite linear;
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
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            overflow: hidden;
            border: 1px solid rgba(201,168,76,0.25);
            cursor: pointer;
            transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease, filter 0.3s ease;
            background: #111;
          }
          .carousel-item::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 20px;
            background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%);
            pointer-events: none;
            z-index: 10;
          }
          .carousel-item:hover {
            box-shadow: 0 0 25px 8px rgba(201,168,76,0.25);
            border-color: rgba(201,168,76,0.8);
          }
          .carousel-item img {
            transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .carousel-item:hover img {
            transform: scale(1.08);
          }
        `}
      </style>

      <div 
        className="carousel-perspective-wrapper"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: isHovered ? 'none' : 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        <div className="carousel-container mb-8">
          {showcaseProducts.map((product, idx) => {
            const angle = (360 / showcaseProducts.length) * idx;
            return (
              <div 
                key={product._id || idx} 
                className="carousel-item group"
                style={{ 
                  transform: `rotateY(${angle}deg) translateZ(280px)`,
                  transformStyle: 'preserve-3d'
                }}
                onClick={() => setSelectedProduct(product)}
              >
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-4 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                  <p className="text-[#C9A84C] text-[8px] uppercase tracking-widest font-black mb-1 text-center">{product.category}</p>
                  <p className="text-white font-bold text-center text-xs truncate">{product.name}</p>
                  <p className="text-white/60 font-semibold text-center text-[10px] mt-0.5">₹{product.price}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Glow shadow indicator under the carousel */}
      <div 
        className="absolute bottom-6 w-72 h-3 blur-3xl opacity-30 rounded-full"
        style={{ 
          background: 'radial-gradient(circle, rgba(201,168,76,0.6) 0%, transparent 70%)',
          transform: 'translateZ(-10px)'
        }}
      />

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
