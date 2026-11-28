import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { AdditionItem } from '../../../shared/catalog/catalog.types';
import { formatBRL } from '../../../shared/catalog/pricing.rules';

interface CustomizeAdditionsListProps {
  title: string;
  items: AdditionItem[];
  quantities: Record<string, number>;
  onChangeQty: (additionId: string, delta: number) => void;
}

export const CustomizeAdditionsList: React.FC<CustomizeAdditionsListProps> = ({
  title,
  items,
  quantities,
  onChangeQty
}) => {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">{title}</h3>
        <span className="rounded-full bg-[#22252D] px-2.5 py-1 text-xs font-semibold text-slate-300">
          Opcional
        </span>
      </div>

      <div className="space-y-2">
        {items.map(add => {
          const qty = quantities[add.id] || 0;
          return (
            <div
              key={add.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-2.5 transition-colors ${
                qty > 0
                  ? 'border-amber-400/60 bg-[#232018]'
                  : 'border-white/10 bg-[#191B20]'
              }`}
            >
              <div className="min-w-0 flex-1 pl-1">
                <p className="text-sm font-semibold text-white break-words">{add.name}</p>
                <p className="text-sm font-bold text-amber-400">+ {formatBRL(add.priceInCents)}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {qty > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => onChangeQty(add.id, -1)}
                      aria-label={`Remover 1 ${add.name}`}
                      className="tap-press flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#22252D] text-white hover:bg-[#2B303A] cursor-pointer"
                    >
                      <Minus width={18} height={18} aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center text-base font-bold text-white">{qty}</span>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onChangeQty(add.id, 1)}
                  aria-label={`Adicionar 1 ${add.name}`}
                  className="tap-press flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-gray-950 hover:bg-amber-300 cursor-pointer"
                >
                  <Plus width={20} height={20} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
