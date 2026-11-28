import React from 'react';
import { X } from 'lucide-react';
import { formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { TABLE_NUMBERS } from '../../../shared/catalog/store.config';
import { useCart } from '../../cart/store/cart.context';

export const TableSelectorSheet: React.FC = () => {
  const { tableModalOpen, setTableModalOpen, tableNumber, selectTable } = useCart();

  if (!tableModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Selecionar Mesa">
      <div className="fixed inset-0 bg-black/80" onClick={() => setTableModalOpen(false)} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md rounded-t-[28px] sm:rounded-[28px] border border-white/15 bg-[#14151A] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-white">Qual é a sua mesa?</h2>
            <p className="text-sm text-slate-300">Cada mesa possui seu pedido independente.</p>
          </div>
          <button
            type="button"
            onClick={() => setTableModalOpen(false)}
            aria-label="Fechar seleção de mesa"
            className="tap-press flex h-12 w-12 items-center justify-center rounded-full bg-[#22252D] text-white cursor-pointer"
          >
            <X width={20} height={20} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {TABLE_NUMBERS.map(n => {
            const active = tableNumber === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => selectTable(n)}
                className={`tap-press flex min-h-[56px] items-center justify-center rounded-2xl border text-base font-extrabold cursor-pointer ${
                  active
                    ? 'border-amber-400 bg-amber-400 text-gray-950'
                    : 'border-white/15 bg-[#191B20] text-white hover:border-amber-400/50'
                }`}
              >
                {formatTableLabel(n)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
