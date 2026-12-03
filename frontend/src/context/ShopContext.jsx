import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const fetchCart = async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setCartItems(data.items || []);
    } catch {
      setCartItems([]);
    }
  };

  const fetchWishlist = async () => {
    if (!user) {
      setWishlist([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.products || []);
    } catch {
      setWishlist([]);
    }
  };

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [user]);

  const addToCart = async (productId) => {
    const { data } = await api.post('/cart', { productId, increment: 1 });
    setCartItems(data.items || []);
  };

  const updateCartQty = async (productId, quantity) => {
    const { data } = await api.post('/cart', { productId, quantity });
    setCartItems(data.items || []);
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/cart/${productId}`);
    setCartItems(data.items || []);
  };

  const toggleWishlist = async (productId) => {
    const { data } = await api.post('/wishlist/toggle', { productId });
    setWishlist(data.products || []);
  };

  const clearCartState = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        cartItems,
        wishlist,
        cartCount,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        clearCartState,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
