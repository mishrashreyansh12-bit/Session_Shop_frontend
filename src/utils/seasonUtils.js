// Utility to detect current season
export const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1;

  if (month >= 3 && month <= 6) return 'summer';
  if (month >= 7 && month <= 9) return 'rainy';
  return 'winter';
};

// Utility to get season display name
export const getSeasonDisplayName = (season) => {
  const seasonMap = {
    summer: 'Summer',
    winter: 'Winter',
    rainy: 'Rainy',
  };
  return seasonMap[season] || season;
};

// Utility to filter products by season
export const filterProductsBySeason = (products, season) => {
  if (!season || season === 'all') return products;
  return products.filter((product) =>
    product.season && product.season.includes(season)
  );
};

// Utility to sort products by featured/bestseller status
export const sortProductsByStatus = (products) => {
  return [...products].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    if (a.bestseller && !b.bestseller) return -1;
    if (!a.bestseller && b.bestseller) return 1;
    return 0;
  });
};

// Utility to get related products
export const getRelatedProducts = (product, allProducts, limit = 4) => {
  if (!product || !allProducts) return [];

  const related = allProducts.filter((p) => {
    if (p._id === product._id) return false;
    // Same category
    if (p.category === product.category) return true;
    // Same skin type
    if (p.skinType && product.skinType && 
        p.skinType.some((st) => product.skinType.includes(st))) return true;
    // Same season
    if (p.season && product.season &&
        p.season.some((s) => product.season.includes(s))) return true;
    return false;
  });

  return related.slice(0, limit);
};
