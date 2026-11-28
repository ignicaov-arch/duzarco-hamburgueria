import React, { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { ADDITIONS_DATA, CONDIMENT_OPTIONS, MONTE_BASE_ITEMS } from '../../../shared/catalog/additions.data';
import { MenuItem, SelectedAddition } from '../../../shared/catalog/catalog.types';
import { calculateItemUnitCents, formatBRL } from '../../../shared/catalog/pricing.rules';
import { useCart } from '../../cart/store/cart.context';
import { CustomizeAdditionsList } from './CustomizeAdditionsList';
import { CustomizeOptionsGroup } from './CustomizeOptionsGroup';

interface CustomizeSheetProps {
  product: MenuItem;
  onClose: () => void;
}

export const CustomizeSheet: React.FC<CustomizeSheetProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedOption, setSelectedOption] = useState<string>(product.options?.[0] ?? '');
  const [condimentChoice, setCondimentChoice] = useState<string>(
    product.requiresCondiments ? CONDIMENT_OPTIONS[0].label : ''
  );
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [additionCounts, setAdditionCounts] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isBurger = product.category === 'lanches' || product.category === 'monte';
  const availableAdditions = product.isCustomBuilder ? [...MONTE_BASE_ITEMS, ...ADDITIONS_DATA] : ADDITIONS_DATA;

  const selectedAdditions: SelectedAddition[] = availableAdditions
    .filter(a => (additionCounts[a.id] || 0) > 0)
    .map(a => ({ additionId: a.id, name: a.name, priceInCents: a.priceInCents, quantity: additionCounts[a.id] }));

  const unitCents = calculateItemUnitCents(product, selectedAdditions);
  const totalCents = unitCents * quantity;

  const handleQtyDelta = (id: string, delta: number) => {
    setErrorMsg('');
    setAdditionCounts(prev => {
      const next = Math.max(0, Math.min(10, (prev[id] || 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const toggleRemoved = (ing: string) => {
    setRemovedIngredients(prev => (prev.includes(ing) ? prev.filter(i => i !== ing) : [...prev, ing]));
  };

  const handleConfirm = () => {
    if (product.isCustomBuilder && selectedAdditions.length === 0) {
      setErrorMsg('Escolha ao menos 1 ingrediente para montar seu lanche.');
      return;
    }
    addToCart({
      cartItemId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      image: product.image,
      quantity,
      selectedOption: product.options ? selectedOption : undefined,
      condimentChoice: product.requiresCondiments ? condimentChoice : undefined,
      removedIngredients,
      additions: selectedAdditions,
      notes: notes.trim(),
      unitPriceInCents: unitCents,
      totalPriceInCents: totalCents
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="fixed inset-0 bg-black/80" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-white/15 bg-[#14151A] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6">
          <h2 className="text-lg font-bold text-white truncate">{product.name}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar personalização"
            className="tap-press flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#22252D] text-white hover:bg-[#2B303A] cursor-pointer"
          >
            <X width={20} height={20} aria-hidden="true" />
          </button>
        </div>

        <div data-lenis-prevent className="ui-scroll-area flex-1 space-y-6 p-4 sm:p-6">
          <div className="flex items-center gap-4 rounded-[28px] border border-white/10 bg-[#191B20] p-4">
            <img src={product.image} alt={product.name} width={88} height={88} className="h-22 w-22 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="text-sm leading-relaxed text-slate-200">{product.description}</p>
              <p className="mt-1.5 text-lg font-extrabold text-amber-400">{formatBRL(product.priceInCents)}</p>
            </div>
          </div>

          <CustomizeOptionsGroup
            product={product}
            selectedOption={selectedOption}
            onSelectOption={setSelectedOption}
            condimentChoice={condimentChoice}
            onSelectCondiment={setCondimentChoice}
            removedIngredients={removedIngredients}
            onToggleRemoved={toggleRemoved}
          />

          {isBurger && (
            <CustomizeAdditionsList
              title={product.isCustomBuilder ? 'Monte os ingredientes do seu lanche' : 'Acréscimos na chapa'}
              items={availableAdditions}
              quantities={additionCounts}
              onChangeQty={handleQtyDelta}
            />
          )}

          <section className="space-y-2">
            <label htmlFor="item-notes" className="block text-base font-bold text-white">Observações para a cozinha</label>
            <textarea
              id="item-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: pão bem prensado, carne ao ponto..."
              className="w-full rounded-xl border border-white/15 bg-[#191B20] p-3.5 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </section>
        </div>

        <div className="border-t border-white/10 bg-[#191B20] p-4 sm:px-6">
          {errorMsg && <p className="mb-2.5 text-sm font-semibold text-red-300">{errorMsg}</p>}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-[#111215] p-1">
              <button type="button" onClick={() => setQuantity(q => Math.max(1, q - 1))} aria-label="Diminuir quantidade" className="flex h-12 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10 cursor-pointer">
                <Minus width={18} height={18} aria-hidden="true" />
              </button>
              <span className="w-6 text-center text-base font-bold text-white">{quantity}</span>
              <button type="button" onClick={() => setQuantity(q => Math.min(20, q + 1))} aria-label="Aumentar quantidade" className="flex h-12 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10 cursor-pointer">
                <Plus width={18} height={18} aria-hidden="true" />
              </button>
            </div>
            <button type="button" onClick={handleConfirm} className="tap-press flex min-h-[56px] flex-1 items-center justify-center rounded-2xl bg-amber-400 px-3.5 text-sm sm:text-base font-extrabold text-gray-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap">
              <span>Adicionar · {formatBRL(totalCents)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
