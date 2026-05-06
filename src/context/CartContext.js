import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    const itemKey = `${product._id}-${product.variant || 'standard'}`;
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.itemKey === itemKey);
      if (existing) {
        return prevCart.map((item) =>
          item.itemKey === itemKey ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prevCart, { ...product, qty: 1, itemKey }];
    });
  };

  const removeFromCart = (productId, variant = 'standard') => {
    const itemKey = `${productId}-${variant}`;
    setCart((prevCart) => prevCart.filter((item) => item.itemKey !== itemKey));
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
