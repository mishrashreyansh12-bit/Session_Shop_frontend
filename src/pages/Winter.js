import React from 'react';
import ProductPage from '../components/ProductPage';
import RotatingShowcase from '../components/RotatingShowcase';

const Winter = () => {
  return (
    <ProductPage
      seasonName="Winter"
      title="Winter Collection"
      subtitle="Stay warm and cozy without compromising on style."
      bgColor="bg-[#FAFAFA]"
    >
      <RotatingShowcase />
    </ProductPage>
  );
};

export default Winter;