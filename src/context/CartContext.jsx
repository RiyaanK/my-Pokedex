import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [marketData, setMarketData] = useState({});

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('pokemonCart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error loading cart:', e);
        setCart([]);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('pokemonCart', JSON.stringify(cart));
  }, [cart]);

  // Memoized cart functions to prevent unnecessary re-renders
  const updateCartPrices = useCallback((newMarketData) => {
    setMarketData(newMarketData);
    setCart(prevCart => 
      prevCart.map(item => {
        const currentPrice = newMarketData[item.id]?.currentPrice || item.price;
        return { ...item, currentPrice };
      })
    );
  }, []);

  const addToCart = useCallback((pokemon) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === pokemon.id);
      
      if (existingItem) {
        return prevCart.map(item =>
          item.id === pokemon.id
            ? { ...item, quantity: item.quantity + 1, currentPrice: pokemon.price }
            : item
        );
      }
      
      return [...prevCart, { ...pokemon, quantity: 1, currentPrice: pokemon.price }];
    });
  }, []);

  const removeFromCart = useCallback((pokemonId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== pokemonId));
  }, []);

  const updateQuantity = useCallback((pokemonId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(pokemonId);
      return;
    }
    
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === pokemonId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Memoized cart calculations
  const getCartTotal = useCallback(() => {
    return cart.reduce((total, item) => {
      const price = item.currentPrice || item.price || 100;
      return total + (price * item.quantity);
    }, 0);
  }, [cart]);

  const getCartCount = useCallback(() => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  const isInCart = useCallback((pokemonId) => {
    return cart.some(item => item.id === pokemonId);
  }, [cart]);

  const getCartItemQuantity = useCallback((pokemonId) => {
    const item = cart.find(item => item.id === pokemonId);
    return item ? item.quantity : 0;
  }, [cart]);

  const getCartItemPrice = useCallback((pokemonId) => {
    const item = cart.find(item => item.id === pokemonId);
    return item ? (item.currentPrice || item.price) : 0;
  }, [cart]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    cart,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isInCart,
    getCartItemQuantity,
    getCartItemPrice,
    updateCartPrices,
    marketData
  }), [
    cart,
    isCartOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isInCart,
    getCartItemQuantity,
    getCartItemPrice,
    updateCartPrices,
    marketData
  ]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};