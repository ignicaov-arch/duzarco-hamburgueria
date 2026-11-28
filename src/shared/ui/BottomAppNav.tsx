import React from 'react';
import { ClipboardList, Info, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { formatBRL, formatTableLabel } from '../catalog/pricing.rules';
import { AppRoute, useCart } from '../../features/cart/store/cart.context';

export const BottomAppNav: React.FC = () => {
  const { route, navigate, cartCount, cartSubtotalCents, tableNumber } = useCart();

  const items: Array<{ id: AppRoute; label: string; Icon: React.FC<{ width?: number; height?: number; className?: string }> }> = [
    { id: '/', label: 'Cardápio', Icon: UtensilsCrossed },
    { id: '/sacola', label: 'Sacola', Icon: ShoppingBag },
    { id: '/pedidos', label: 'Pedidos', Icon: ClipboardList },
    { id: '/sobre', label: 'A Casa', Icon: Info }
  ];

  return (
    <nav
      aria-label="Navegação principal do aplicativo"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/15 nav-glass pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto max-w-5xl px-3 py-2 sm:px-6">
        {cartCount > 0 && route !== '/sacola' && (
          <button
            type="button"
            onClick={() => navigate('/sacola')}
            className="tap-press mb-2 flex min-h-[52px] w-full items-center justify-between rounded-2xl bg-amber-400 px-4 py-2 text-gray-950 shadow-lg hover:bg-amber-300 cursor-pointer"
          >
            <span className="flex items-center gap-2 text-sm font-extrabold sm:text-base">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-xs font-extrabold text-amber-400">
                {cartCount}
              </span>
              <span>
                {tableNumber ? `Ver sacola (${formatTableLabel(tableNumber)})` : 'Ver minha sacola'}
              </span>
            </span>
            <span className="text-base font-extrabold">{formatBRL(cartSubtotalCents)}</span>
          </button>
        )}

        <div className="grid grid-cols-4 gap-1.5">
          {items.map(({ id, label, Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`tap-press relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active ? 'bg-white/10 text-amber-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon width={20} height={20} className="shrink-0" />
                <span>{label}</span>
                {id === '/sacola' && cartCount > 0 && (
                  <span className="absolute right-2 top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-extrabold text-gray-950">
                    {cartCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
