import React from 'react';
import ProductPage from '../components/ProductPage';
import RotatingShowcase from '../components/RotatingShowcase';

const Summer = () => {
  return (
    <ProductPage
      seasonName="Summer"
      title="Summer Collection"
      subtitle="Beat the heat with our breezy, stylish summer essentials."
      bgColor="bg-[#FAFAFA]"
    >
      <RotatingShowcase />
    </ProductPage>
  );
};

export default Summer;