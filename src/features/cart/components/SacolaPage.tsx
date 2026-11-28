import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { OrderCustomerInfo } from '../../../shared/catalog/catalog.types';
import { DRINKS_DATA, JUICES_DATA } from '../../../shared/catalog/drinks.data';
import { formatBRL } from '../../../shared/catalog/pricing.rules';
import { submitOrderToServer } from '../data/orders.api';
import { useCart } from '../store/cart.context';
import { CheckoutFormStep } from './CheckoutFormStep';
import { OrderReceiptView } from './OrderReceiptView';

export const SacolaPage: React.FC = () => {
  const {
    cart,
    cartSubtotalCents,
    updateItemQty,
    removeItem,
    clearCart,
    navigate,
    openCustomize,
    saveReceipt,
    lastCreatedReceipt,
    clearLastReceipt
  } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [idemKey, setIdemKey] = useState(() => crypto.randomUUID());

  if (lastCreatedReceipt) {
    return (
      <OrderReceiptView
        receipt={lastCreatedReceipt}
        onBackToMenu={() => {
          clearLastReceipt();
          navigate('/');
        }}
      />
    );
  }

  const hasDrink = cart.some(i => i.category === 'bebidas' || i.category === 'sucos');
  const drinkSuggestions = [DRINKS_DATA[0], JUICES_DATA[1], JUICES_DATA[7]];

  const handleCheckout = async (customer: OrderCustomerInfo) => {
    setServerError('');
    setIsSubmitting(true);
    try {
      const receipt = await submitOrderToServer(cart, customer, idemKey);
      saveReceipt(receipt);
      clearCart();
      setIdemKey(crypto.randomUUID());
      try {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
      } catch {
        // confetti optional
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erro ao enviar pedido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 pb-36 sm:px-6">
        <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#22252D] text-amber-400">
            <ShoppingBag width={32} height={32} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-white">Sua sacola está vazia</h1>
          <p className="mt-2 text-base text-slate-300">
            Escolha um lanche na chapa ou um suco natural para começar seu pedido.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="tap-press mt-6 inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-amber-400 px-8 text-base font-extrabold text-gray-950 hover:bg-amber-300 cursor-pointer"
          >
            Ver Cardápio Completo
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-36 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">1. Sua Sacola</h1>
        <button
          type="button"
          onClick={clearCart}
          className="min-h-[48px] rounded-xl px-3 text-sm font-semibold text-red-300 hover:bg-red-500/15 cursor-pointer"
        >
          Limpar sacola
        </button>
      </div>

      <section className="space-y-3">
        {cart.map(item => (
          <article key={item.cartItemId} className="rounded-3xl border border-white/10 bg-[#191B20] p-3.5 space-y-3">
            <div className="flex items-start gap-3">
              <img src={item.image} alt={item.productName} width={72} height={72} className="h-18 w-18 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-white break-words">
                    {item.productName}{item.selectedOption ? ` (${item.selectedOption})` : ''}
                  </h2>
                  <button
                    type="button"
                    onClick={() => removeItem(item.cartItemId)}
                    aria-label={`Remover ${item.productName}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-300 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 width={18} height={18} aria-hidden="true" />
                  </button>
                </div>
                {item.condimentChoice && <p className="text-xs text-slate-300">{item.condimentChoice}</p>}
                {item.removedIngredients.length > 0 && <p className="text-xs text-red-300">Sem: {item.removedIngredients.join(', ')}</p>}
                {item.additions.length > 0 && (
                  <p className="text-xs text-amber-300">+ {item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ')}</p>
                )}
                {item.notes && <p className="text-xs text-slate-400">Obs: {item.notes}</p>}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
              <span className="text-lg font-extrabold text-amber-400">{formatBRL(item.totalPriceInCents)}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateItemQty(item.cartItemId, item.quantity - 1)}
                  aria-label="Diminuir"
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#22252D] text-white cursor-pointer"
                >
                  <Minus width={18} height={18} aria-hidden="true" />
                </button>
                <span className="w-6 text-center text-base font-bold text-white">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateItemQty(item.cartItemId, item.quantity + 1)}
                  aria-label="Aumentar"
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-gray-950 cursor-pointer"
                >
                  <Plus width={18} height={18} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {!hasDrink && (
        <section className="space-y-3 rounded-[28px] border border-white/10 bg-[#191B20] p-4">
          <h2 className="text-base font-bold text-white">Que tal uma bebida bem gelada?</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {drinkSuggestions.map(drink => (
              <button
                key={drink.id}
                type="button"
                onClick={() => openCustomize(drink)}
                className="tap-press flex min-h-[52px] items-center justify-between rounded-xl border border-white/10 bg-[#111215] px-3.5 py-2.5 text-left hover:border-amber-400/50 cursor-pointer"
              >
                <span className="truncate text-sm font-semibold text-white pr-2">{drink.name}</span>
                <span className="shrink-0 text-sm font-bold text-amber-400">{formatBRL(drink.priceInCents)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <CheckoutFormStep
        subtotalCents={cartSubtotalCents}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onSubmitOrder={handleCheckout}
      />
    </main>
  );
};
