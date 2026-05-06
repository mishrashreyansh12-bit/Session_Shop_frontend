import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import CategoryFilter from './CategoryFilter';
import ProductModal from './ProductModal';
import PremiumProductCard from './PremiumProductCard';
import { motion } from 'framer-motion';

const ProductPage = ({ seasonName, title, subtitle, bgColor, categoryFilter, children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addToCart } = useCart();

  const normalizeText = (text) =>
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

  const uniqueProducts = products.filter((product, index, self) =>
    index === self.findIndex((other) => other._id === product._id)
  );

  const filteredProducts = uniqueProducts.filter((product) => {
    const searchText = [
      product.name,
      product.category,
      product.subcategory,
      product.season,
      product.description,
      ...(product.tags || []),
      ...(product.categories || [])
    ]
      .filter(Boolean)
      .map(normalizeText)
      .join(' ');

    const tokens = normalizeText(searchTerm).split(' ').filter(Boolean);
    const matchesSearch = tokens.length === 0 || tokens.every((token) => searchText.includes(token));
    const matchesCategory =
      activeCategory === 'All' ||
      product.category === activeCategory ||
      (product.categories || []).includes(activeCategory);

    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let data;

        if (seasonName === 'All' || seasonName === 'Shop') {
          // Fetch all products
          const response = await axios.get('http://localhost:5000/api/products');
          data = response.data;
        } else if (categoryFilter) {
          // Fetch all products and filter by category on frontend
          const response = await axios.get('http://localhost:5000/api/products');
          data = response.data.filter(product =>
            product.category?.toLowerCase().includes(categoryFilter.toLowerCase()) ||
            (product.categories || []).some(cat => cat.toLowerCase().includes(categoryFilter.toLowerCase()))
          );
        } else {
          // Fetch by season
          const response = await axios.get(`http://localhost:5000/api/products/season/${seasonName}`);
          data = response.data;
        }

        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load collection.');
        setLoading(false);
      }
    };

    fetchProducts();
  }, [seasonName, categoryFilter]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    }
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  return (
    <>
      <ProductModal 
        product={selectedProduct} 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProduct(null);
        }}
      />

      <div className={`min-h-screen ${bgColor} dark:bg-transparent py-20 transition-colors duration-300`}>
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20 max-w-2xl mx-auto"
          >
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-gray-400 mb-4">{seasonName} ARCHIVE</p>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-black dark:text-white transition-colors">{title}</h1>
            <p className="mt-6 text-lg text-gray-500 dark:text-gray-400 font-light transition-colors">{subtitle}</p>
          </motion.div>

          {React.Children.map(children, child => {
            if (React.isValidElement(child)) {
              return React.cloneElement(child, { products });
            }
            return child;
          })}

          <div className="flex flex-col gap-6 mb-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative max-w-xl w-full">
                <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">
                  🔎
                </span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products, categories, body care, skin care..."
                  className="w-full rounded-full border border-gray-200 bg-white/90 py-3 pl-12 pr-5 text-sm text-slate-900 shadow-sm outline-none transition duration-300 focus:border-black focus:ring-2 focus:ring-black/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing <span className="font-semibold text-black dark:text-white">{filteredProducts.length}</span> of <span className="font-semibold text-black dark:text-white">{uniqueProducts.length}</span> products
              </div>
            </div>

            {!loading && !error && uniqueProducts.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                <CategoryFilter
                  categories={[
                    'All',
                    ...new Set(
                      uniqueProducts.flatMap((p) => [
                        p.category,
                        ...(p.categories || [])
                      ]).filter(Boolean)
                    )
                  ]}
                  activeCategory={activeCategory}
                  onCategoryChange={setActiveCategory}
                />
              </motion.div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <span className="text-sm font-medium tracking-widest uppercase text-gray-400 animate-pulse">Loading...</span>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 font-medium py-12">
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              No products match your search or category.
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10"
            >
              {filteredProducts.map((product) => (
                <motion.div
                  variants={cardVariants}
                  key={product._id}
                  className="three-d-card"
                >
                  <PremiumProductCard
                    product={product}
                    onSelect={() => handleProductClick(product)}
                    onAddToCart={() => addToCart(product)}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductPage;
