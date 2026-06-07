import React from 'react';
import ProductPage from '../components/ProductPage';
import RotatingShowcase from '../components/RotatingShowcase';

const BodyCare = () => {
  return (
    <ProductPage
      seasonName="Body Care"
      title="Body Care Essentials"
      subtitle="Complete your daily routine with our premium collection of body cleansers, moisturizers, sun protection, and specialized kits."
      bgColor="bg-orange-50"
      categoryFilter="Body Care"
    >
      <RotatingShowcase title="Body Care Favorites" />
    </ProductPage>
  );
};

export default BodyCare;
