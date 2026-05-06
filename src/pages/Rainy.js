import React from 'react';
import ProductPage from '../components/ProductPage';
import RotatingShowcase from '../components/RotatingShowcase';

const Rainy = () => {
  return (
    <ProductPage
      seasonName="Rainy"
      title="Rainy Collection"
      subtitle="Waterproof gear to keep you dry and happy."
      bgColor="bg-[#FAFAFA]"
    >
      <RotatingShowcase />
    </ProductPage>
  );
};

export default Rainy;