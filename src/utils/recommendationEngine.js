import axios from 'axios';
import API_BASE from './api';

// Helper to track backend interactions
export const trackProductActionBackend = async (productId, actionType) => {
  try {
    await axios.post(`${API_BASE}/api/products/${productId}/track`, { actionType });
  } catch (error) {
    console.error('Failed to track action on backend', error);
  }
};

// Local storage keys
const VIEWED_KEY = 'seasonal_shop_viewed_products';
const SEARCHES_KEY = 'seasonal_shop_searches';
const CART_ACTIONS_KEY = 'seasonal_shop_cart_actions';

// Get lists from localStorage
export const getTrackedViews = () => {
  try {
    return JSON.parse(localStorage.getItem(VIEWED_KEY)) || [];
  } catch {
    return [];
  }
};

export const getTrackedSearches = () => {
  try {
    return JSON.parse(localStorage.getItem(SEARCHES_KEY)) || [];
  } catch {
    return [];
  }
};

// Track action locally and on backend
export const trackProductView = (productId) => {
  if (!productId) return;
  trackProductActionBackend(productId, 'view');
  
  const viewed = getTrackedViews();
  // Filter out existing and keep last 10
  const filtered = [productId, ...viewed.filter(id => id !== productId)].slice(0, 10);
  localStorage.setItem(VIEWED_KEY, JSON.stringify(filtered));
};

export const trackProductCartAdd = (productId) => {
  if (!productId) return;
  trackProductActionBackend(productId, 'cart');
  
  const carts = JSON.parse(localStorage.getItem(CART_ACTIONS_KEY)) || [];
  const filtered = [productId, ...carts.filter(id => id !== productId)].slice(0, 10);
  localStorage.setItem(CART_ACTIONS_KEY, JSON.stringify(filtered));
};

export const trackProductPurchase = (productId) => {
  if (!productId) return;
  trackProductActionBackend(productId, 'purchase');
};

export const trackSearchQuery = (query) => {
  if (!query || !query.trim()) return;
  const searches = getTrackedSearches();
  const normalized = query.trim().toLowerCase();
  const filtered = [normalized, ...searches.filter(q => q !== normalized)].slice(0, 5);
  localStorage.setItem(SEARCHES_KEY, JSON.stringify(filtered));
};

// Recommendation algorithm based on views
export const getPersonalizedRecommendations = (products, limit = 4) => {
  if (!products || products.length === 0) return [];
  
  const viewedIds = getTrackedViews();
  if (viewedIds.length === 0) {
    // Fallback: return top rated products
    return [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, limit);
  }

  // Get the most recently viewed product details
  const recentlyViewedProducts = viewedIds
    .map(id => products.find(p => p._id === id))
    .filter(Boolean);

  if (recentlyViewedProducts.length === 0) {
    return [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, limit);
  }

  const primaryRef = recentlyViewedProducts[0];

  // Filter out products already viewed
  const candidates = products.filter(p => !viewedIds.includes(p._id));

  // Score candidates based on similarity to primary ref and recently viewed list
  const scored = candidates.map(p => {
    let score = 0;
    
    // Category match
    if (p.category === primaryRef.category) score += 20;
    
    // Subcategory match
    if (p.subcategory && primaryRef.subcategory && p.subcategory === primaryRef.subcategory) score += 10;
    
    // Brand match
    if (p.brand && primaryRef.brand && p.brand === primaryRef.brand) score += 5;
    
    // Skin type match overlap
    if (p.skinType && primaryRef.skinType) {
      const overlap = p.skinType.filter(st => primaryRef.skinType.includes(st));
      score += overlap.length * 5;
    }
    
    // Concern match overlap
    if (p.concerns && primaryRef.concerns) {
      const overlap = p.concerns.filter(c => primaryRef.concerns.includes(c));
      score += overlap.length * 8;
    }

    // Add rating influence
    score += (p.rating || 0);

    return { product: p, score };
  });

  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  return scored.map(s => s.product).slice(0, limit);
};
