import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, MenuItem } from '../../../shared/catalog/catalog.types';
import { calculateSubtotalCents } from '../../../shared/catalog/pricing.rules';
import { TOTAL_TABLES } from '../../../shared/catalog/store.config';
import { smoothScrollToTop } from '../../../shared/motion/lenis';

export type AppRoute = '/' | '/sacola' | '/pedidos' | '/sobre' | '/operador' | '/cozinha';

interface CartContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, extraPath?: string) => void;
  tableNumber: number | null;
  selectedOperatorTable: number;
  setSelectedOperatorTable: (n: number) => void;
  selectTable: (n: number) => void;
  tableModalOpen: boolean;
  setTableModalOpen: (open: boolean) => void;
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
}

const CART_KEY = 'duzarco_cart_v4';
const TABLE_KEY = 'duzarco_table_v2';

function parseTableFromUrl(): number | null {
  if (typeof window === 'undefined') return null;
  const pathMatch = window.location.pathname.match(/^\/mesa\/(\d{1,2})\/?$/);
  if (pathMatch) {
    const num = Number(pathMatch[1]);
    if (num >= 1 && num <= TOTAL_TABLES) return num;
  }
  const param = Number(new URLSearchParams(window.location.search).get('mesa') || '0');
  if (param >= 1 && param <= TOTAL_TABLES) return param;
  return null;
}

function parseRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/operador')) return '/operador';
  if (pathname.startsWith('/cozinha')) return '/cozinha';
  if (pathname === '/sacola' || pathname === '/pedidos' || pathname === '/sobre') return pathname;
  return '/';
}

function parseOperatorTableFromUrl(): number {
  if (typeof window === 'undefined') return 1;
  const m = window.location.pathname.match(/^\/operador\/mesa\/(\d{1,2})\/?$/);
  const num = m ? Number(m[1]) : 1;
  return num >= 1 && num <= TOTAL_TABLES ? num : 1;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : '/'
  );
  const [selectedOperatorTable, setSelectedOperatorTable] = useState<number>(parseOperatorTableFromUrl);
  const [tableModalOpen, setTableModalOpen] = useState(false);

  const [tableNumber, setTableNumber] = useState<number | null>(() => {
    const fromUrl = parseTableFromUrl();
    if (fromUrl) {
      try { sessionStorage.setItem(TABLE_KEY, String(fromUrl)); } catch { /* ignore */ }
      return fromUrl;
    }
    try {
      const saved = Number(sessionStorage.getItem(TABLE_KEY) || '0');
      return saved >= 1 && saved <= TOTAL_TABLES ? saved : null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname));
      const urlTable = parseTableFromUrl();
      if (urlTable) setTableNumber(urlTable);
      if (window.location.pathname.startsWith('/operador/mesa/')) {
        setSelectedOperatorTable(parseOperatorTableFromUrl());
      }
      smoothScrollToTop(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  const selectTable = (n: number) => {
    if (n < 1 || n > TOTAL_TABLES) return;
    setTableNumber(n);
    try { sessionStorage.setItem(TABLE_KEY, String(n)); } catch { /* ignore */ }
    setTableModalOpen(false);
    if (route === '/' && typeof window !== 'undefined') {
      window.history.replaceState({}, '', `/mesa/${n}`);
    }
  };

  const navigate = (to: AppRoute, extraPath?: string) => {
    const targetUrl = extraPath || (to === '/' && tableNumber ? `/mesa/${tableNumber}` : to);
    if (typeof window !== 'undefined' && window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setRoute(to);
    smoothScrollToTop(true);
  };

  const addToCart = (item: CartItem) => setCart(prev => [...prev, item]);
  const removeItem = (cartItemId: string) => setCart(prev => prev.filter(i => i.cartItemId !== cartItemId));
  const clearCart = () => setCart([]);

  const updateItemQty = (cartItemId: string, nextQty: number) => {
    if (nextQty <= 0) return removeItem(cartItemId);
    setCart(prev => prev.map(i => (
      i.cartItemId === cartItemId ? { ...i, quantity: nextQty, totalPriceInCents: i.unitPriceInCents * nextQty } : i
    )));
  };

  return (
    <CartContext.Provider
      value={{
        route,
        navigate,
        tableNumber,
        selectedOperatorTable,
        setSelectedOperatorTable,
        selectTable,
        tableModalOpen,
        setTableModalOpen,
        cart,
        cartCount: cart.reduce((acc, i) => acc + i.quantity, 0),
        cartSubtotalCents: calculateSubtotalCents(cart),
        addToCart,
        updateItemQty,
        removeItem,
        clearCart,
        customizingItem,
        openCustomize: setCustomizingItem,
        closeCustomize: () => setCustomizingItem(null)
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
  return ctx;
}
