import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  
  // A cart belongs to a specific shop since checkout is per-shop
  const [cartShopId, setCartShopId] = useState(() => {
    return localStorage.getItem('cartShopId') || null;
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
    if (cartShopId) {
      localStorage.setItem('cartShopId', cartShopId);
    } else {
      localStorage.removeItem('cartShopId');
    }
  }, [cart, cartShopId]);

  const addToCart = (product, shopId) => {
    if (cart.length > 0 && cartShopId !== shopId) {
      if (!window.confirm("Your cart contains items from another shop. Clear cart and add this item?")) {
        return;
      }
      setCart([]);
    }

    setCartShopId(shopId);

    setCart(prev => {
      const existing = prev.find(item => item.product._id === product._id);
      if (existing) {
        return prev.map(item => 
          item.product._id === product._id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1, price: product.price }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => {
      const updated = prev.filter(item => item.product._id !== productId);
      if (updated.length === 0) setCartShopId(null);
      return updated;
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    setCart(prev => prev.map(item => 
      item.product._id === productId 
        ? { ...item, quantity } 
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    setCartShopId(null);
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart,
      cartShopId,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartTotal,
      cartItemCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
