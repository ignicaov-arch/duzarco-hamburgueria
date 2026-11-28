import React, { createContext, useContext, useEffect, useState } from 'react';
import { calculateSubtotalCents } from '../../../shared/catalog/pricing.rules';
import { CartItem, CreatedOrderReceipt, MenuItem } from '../../../shared/catalog/catalog.types';
import { smoothScrollToTop } from '../../../shared/motion/lenis';

export type AppRoute = '/' | '/sacola' | '/pedidos' | '/sobre';

interface CartContextValue {
  route: AppRoute;
  navigate: (to: AppRoute) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalCents: number;
  addToCart: (item: CartItem) => void;
  updateItemQty: (cartItemId: string, nextQty: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  customizingItem: MenuItem | null;
  openCustomize: (item: MenuItem) => void;
  closeCustomize: () => void;
  orderHistory: CreatedOrderReceipt[];
  saveReceipt: (receipt: CreatedOrderReceipt) => void;
  repeatOrderItems: (items: CartItem[]) => void;
  lastCreatedReceipt: CreatedOrderReceipt | null;
  clearLastReceipt: () => void;
}

const CART_KEY = 'duzarco_cart_v3';
const HISTORY_KEY = 'duzarco_orders_v2';

function parseRoute(pathname: string): AppRoute {
  if (pathname === '/sacola' || pathname === '/pedidos' || pathname === '/sobre') {
    return pathname;
  }
  return '/';
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : '/'
  );
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [orderHistory, setOrderHistory] = useState<CreatedOrderReceipt[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? (JSON.parse(raw) as CreatedOrderReceipt[]) : [];
    } catch {
      return [];
    }
  });
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [lastCreatedReceipt, setLastCreatedReceipt] = useState<CreatedOrderReceipt | null>(null);

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname));
      smoothScrollToTop(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // storage quota unavailable
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(orderHistory.slice(0, 15)));
    } catch {
      // storage quota unavailable
    }
  }, [orderHistory]);

  const navigate = (to: AppRoute) => {
    if (to !== route) {
      window.history.pushState({}, '', to);
      setRoute(to);
    }
    smoothScrollToTop(true);
  };

  const addToCart = (item: CartItem) => setCart(prev => [...prev, item]);

  const removeItem = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateItemQty = (cartItemId: string, nextQty: number) => {
    if (nextQty <= 0) {
      removeItem(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.cartItemId !== cartItemId) return item;
      return { ...item, quantity: nextQty, totalPriceInCents: item.unitPriceInCents * nextQty };
    }));
  };

  const clearCart = () => setCart([]);

  const saveReceipt = (receipt: CreatedOrderReceipt) => {
    setLastCreatedReceipt(receipt);
    setOrderHistory(prev => [receipt, ...prev.filter(r => r.orderCode !== receipt.orderCode)].slice(0, 15));
  };

  const repeatOrderItems = (items: CartItem[]) => {
    const cloned = items.map((item, idx) => ({
      ...item,
      cartItemId: `${item.productId}-rep-${Date.now()}-${idx}`
    }));
    setCart(prev => [...prev, ...cloned]);
    navigate('/sacola');
  };

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartSubtotalCents = calculateSubtotalCents(cart);

  return (
    <CartContext.Provider
      value={{
        route,
        navigate,
        cart,
        cartCount,
        cartSubtotalCents,
        addToCart,
        updateItemQty,
        removeItem,
        clearCart,
        customizingItem,
        openCustomize: (item) => {
          setLastCreatedReceipt(null);
          setCustomizingItem(item);
        },
        closeCustomize: () => setCustomizingItem(null),
        orderHistory,
        saveReceipt,
        repeatOrderItems,
        lastCreatedReceipt,
        clearLastReceipt: () => setLastCreatedReceipt(null)
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart precisa estar dentro de CartProvider');
  return ctx;
};
