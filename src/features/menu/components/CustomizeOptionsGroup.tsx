import React from 'react';
import { Check } from 'lucide-react';
import { MenuItem } from '../../../shared/catalog/catalog.types';

interface CustomizeOptionsGroupProps {
  product: MenuItem;
  selectedOption: string;
  onSelectOption: (val: string) => void;
  serveDrinkFirst: boolean;
  onToggleDrinkFirst: (val: boolean) => void;
  removedIngredients: string[];
  onToggleRemoved: (ing: string) => void;
}

export const CustomizeOptionsGroup: React.FC<CustomizeOptionsGroupProps> = ({
  product,
  selectedOption,
  onSelectOption,
  serveDrinkFirst,
  onToggleDrinkFirst,
  removedIngredients,
  onToggleRemoved
}) => {
  const isDrinkOrJuice = product.category === 'bebidas' || product.category === 'sucos';

  return (
    <>
      {isDrinkOrJuice && (
        <section className="space-y-2">
          <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-400/10 p-3.5">
            <div className="min-w-0">
              <span className="block text-base font-bold text-white">Mandar bebida antes?</span>
              <span className="block text-xs text-slate-300">
                Servir na mesa imediatamente antes dos lanches ficarem prontos
              </span>
            </div>
            <input
              type="checkbox"
              checked={serveDrinkFirst}
              onChange={(e) => onToggleDrinkFirst(e.target.checked)}
              className="h-6 w-6 shrink-0 accent-amber-400 cursor-pointer"
            />
          </label>
        </section>
      )}

      {product.options && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Escolha a opção</h3>
            <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-300">Obrigatório</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {product.options.map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => onSelectOption(opt)}
                className={`tap-press flex min-h-[52px] items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                  selectedOption === opt
                    ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                    : 'border-white/10 bg-[#191B20] text-slate-200 hover:bg-[#22252D]'
                }`}
              >
                <span>{opt}</span>
                {selectedOption === opt && <Check width={18} height={18} className="text-amber-400 shrink-0" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </section>
      )}

      {product.defaultIngredients && product.defaultIngredients.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-base font-bold text-white">Deseja retirar algum item?</h3>
          <div className="flex flex-wrap gap-2">
            {product.defaultIngredients.map(ing => {
              const removed = removedIngredients.includes(ing);
              return (
                <button
                  key={ing}
                  type="button"
                  onClick={() => onToggleRemoved(ing)}
                  className={`tap-press min-h-[48px] rounded-full border px-4 text-sm font-semibold cursor-pointer ${
                    removed
                      ? 'border-red-400 bg-red-500/20 text-red-200 line-through'
                      : 'border-white/15 bg-[#191B20] text-slate-200 hover:bg-[#22252D]'
                  }`}
                >
                  {removed ? `Sem ${ing}` : ing}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
};
