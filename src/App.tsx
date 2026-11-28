import React, { useEffect } from 'react';
import { SacolaPage } from './features/cart/components/SacolaPage';
import { CartProvider, useCart } from './features/cart/store/cart.context';
import { AboutStorePage } from './features/info/components/AboutStorePage';
import { CustomizeSheet } from './features/menu/components/CustomizeSheet';
import { MenuPage } from './features/menu/components/MenuPage';
import { TableSelectorSheet } from './features/menu/components/TableSelectorSheet';
import { OperatorPage } from './features/operator/components/OperatorPage';
import { OrdersPage } from './features/orders/components/OrdersPage';
import { initAppLenis } from './shared/motion/lenis';
import { BottomAppNav } from './shared/ui/BottomAppNav';

const AppShell: React.FC = () => {
  const { route, customizingItem, closeCustomize } = useCart();

  useEffect(() => {
    return initAppLenis();
  }, []);

  const isStaffRoute = route === '/operador' || route === '/cozinha';

  return (
    <div className="min-h-screen bg-[#111215] text-[#F8FAFC]">
      {route === '/' && <MenuPage />}
      {route === '/sacola' && <SacolaPage />}
      {route === '/pedidos' && <OrdersPage />}
      {route === '/sobre' && <AboutStorePage />}
      {route === '/operador' && <OperatorPage initialTab="operador" />}
      {route === '/cozinha' && <OperatorPage initialTab="cozinha" />}

      {customizingItem && (
        <CustomizeSheet product={customizingItem} onClose={closeCustomize} />
      )}
      <TableSelectorSheet />
      {!isStaffRoute && <BottomAppNav />}
    </div>
  );
};

export function App() {
  return (
    <CartProvider>
      <AppShell />
    </CartProvider>
  );
}

export default App;
