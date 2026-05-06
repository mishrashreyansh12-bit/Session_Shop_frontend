import React from 'react';

const CategoryFilter = ({ categories, activeCategory, onCategoryChange }) => {
  return (
    <div className="flex flex-wrap justify-center gap-3 mb-16">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={`px-6 py-2.5 text-sm tracking-wide transition-all duration-300 ${
            activeCategory === category
              ? 'bg-black text-white font-medium'
              : 'bg-transparent text-gray-500 hover:text-black border border-gray-200 hover:border-black'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
