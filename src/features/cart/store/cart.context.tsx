import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, MenuItem } from '../../../shared/catalog/catalog.types';
import { calculateSubtotalCents } from '../../../shared/catalog/pricing.rules';
import {
  AppRoute,
  buildCustomerUrl,
  parseAppLocation,
  parseValidTableNumber
} from '../../../shared/catalog/table-routing';
import { smoothScrollToTop } from '../../../shared/motion/lenis';

export type { AppRoute };

interface CartContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, extraPath?: string) => void;
  tableNumber: number | null;
  selectedOperatorTable: number;
  setSelectedOperatorTable: (n: number) => void;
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

const TABLE_KEY = 'duzarco_table_v2';

function resolveInitialLocation(): {
  route: AppRoute;
  tableNumber: number | null;
  operatorTable: number;
} {
  if (typeof window === 'undefined') {
    return { route: '/', tableNumber: null, operatorTable: 1 };
  }
  const parsed = parseAppLocation(window.location.pathname, window.location.search);
  let tableNumber = parsed.tableNumber;

  if (tableNumber) {
    try { sessionStorage.setItem(TABLE_KEY, String(tableNumber)); } catch { /* ignore */ }
    const canonical = buildCustomerUrl(parsed.route, tableNumber);
    if (window.location.pathname !== canonical) {
      window.history.replaceState({}, '', canonical);
    }
  } else if (parsed.route === '/') {
    try { sessionStorage.removeItem(TABLE_KEY); } catch { /* ignore */ }
  } else if (parsed.route === '/sacola' || parsed.route === '/pedidos' || parsed.route === '/sobre') {
    try {
      const saved = parseValidTableNumber(sessionStorage.getItem(TABLE_KEY));
      if (saved) {
        tableNumber = saved;
        const canonical = buildCustomerUrl(parsed.route, saved);
        if (window.location.pathname !== canonical) {
          window.history.replaceState({}, '', canonical);
        }
      }
    } catch { /* ignore */ }
  }

  return { route: parsed.route, tableNumber, operatorTable: parsed.operatorTable };
}

function loadCartForTable(tableNumber: number | null): CartItem[] {
  if (typeof window === 'undefined') return [];
  const key = `duzarco_cart_v5_${tableNumber ?? 'avulso'}`;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initial] = useState(resolveInitialLocation);
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [tableNumber, setTableNumber] = useState<number | null>(initial.tableNumber);
  const [selectedOperatorTable, setSelectedOperatorTable] = useState<number>(initial.operatorTable);
  const [cart, setCart] = useState<CartItem[]>(() => loadCartForTable(initial.tableNumber));
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  const cartKey = `duzarco_cart_v5_${tableNumber ?? 'avulso'}`;

  useEffect(() => {
    const onPop = () => {
      const parsed = parseAppLocation(window.location.pathname, window.location.search);
      setRoute(parsed.route);
      if (parsed.tableNumber) {
        setTableNumber(parsed.tableNumber);
        try { sessionStorage.setItem(TABLE_KEY, String(parsed.tableNumber)); } catch { /* ignore */ }
        setCart(loadCartForTable(parsed.tableNumber));
      } else if (parsed.route === '/') {
        setTableNumber(null);
        try { sessionStorage.removeItem(TABLE_KEY); } catch { /* ignore */ }
        setCart(loadCartForTable(null));
      }
      if (window.location.pathname.startsWith('/operador/mesa/')) {
        setSelectedOperatorTable(parsed.operatorTable);
      }
      smoothScrollToTop(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cartKey, cart]);

  const navigate = (to: AppRoute, extraPath?: string) => {
    const targetUrl = extraPath || buildCustomerUrl(to, tableNumber);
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
