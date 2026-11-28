import React, { useState } from 'react';
import { Camera, ChefHat, Minus, Plus, QrCode, ShoppingBag, Trash2 } from 'lucide-react';
import { DRINKS_DATA, JUICES_DATA } from '../../../shared/catalog/drinks.data';
import { formatBRL, formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { STORE_INFO } from '../../../shared/catalog/store.config';
import { submitTableOrder } from '../data/orders.api';
import { useCart } from '../store/cart.context';

export const SacolaPage: React.FC = () => {
  const {
    cart,
    cartSubtotalCents,
    tableNumber,
    updateItemQty,
    removeItem,
    clearCart,
    navigate,
    openCustomize
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [idemKey, setIdemKey] = useState(() => crypto.randomUUID());

  const hasDrink = cart.some(i => i.category === 'bebidas' || i.category === 'sucos');
  const drinkSuggestions = [DRINKS_DATA[0], JUICES_DATA[1], JUICES_DATA[7]];

  const handleSendToKitchen = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!tableNumber) {
      setErrorMsg('Selecione o número da sua mesa (01 a 10) antes de enviar.');
      return;
    }
    setIsSubmitting(true);
    try {
      await submitTableOrder(tableNumber, customerName, cart, idemKey);
      clearCart();
      setIdemKey(crypto.randomUUID());
      navigate('/pedidos');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar pedido para a cozinha.');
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
            Escolha os lanches, bebidas ou sucos naturais para enviar direto para a cozinha.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="tap-press mt-6 inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-amber-400 px-8 text-base font-extrabold text-gray-950 hover:bg-amber-300 cursor-pointer"
          >
            Ver Cardápio da Mesa
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-36 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">
          {tableNumber ? `Sacola · ${formatTableLabel(tableNumber)}` : 'Sacola'}
        </h1>
        <button type="button" onClick={clearCart} className="min-h-[48px] rounded-xl px-3 text-sm font-semibold text-red-300 hover:bg-red-500/15 cursor-pointer">
          Limpar sacola
        </button>
      </div>

      <section className="space-y-3">
        {cart.map(item => (
          <article key={item.cartItemId} className="rounded-3xl border border-white/10 bg-[#191B20] p-3.5 space-y-3">
            <div className="flex items-start gap-3">
              <img src={item.image} alt={item.productName} width={72} height={72} className="h-18 w-18 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-white break-words">
                    {item.productName}{item.selectedOption ? ` (${item.selectedOption})` : ''}
                  </h2>
                  <button type="button" onClick={() => removeItem(item.cartItemId)} aria-label={`Remover ${item.productName}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-300 hover:bg-red-500/15 hover:text-red-300 cursor-pointer">
                    <Trash2 width={18} height={18} aria-hidden="true" />
                  </button>
                </div>
                {item.serveDrinkFirst && (
                  <span className="inline-block rounded-full border border-amber-400/50 bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                    Mandar bebida antes
                  </span>
                )}
                {item.removedIngredients.length > 0 && <p className="text-xs text-red-300">Sem: {item.removedIngredients.join(', ')}</p>}
                {item.additions.length > 0 && <p className="text-xs text-amber-300">+ {item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ')}</p>}
                {item.notes && <p className="text-xs text-slate-400">Obs: {item.notes}</p>}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
              <span className="text-lg font-extrabold text-amber-400">{formatBRL(item.totalPriceInCents)}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => updateItemQty(item.cartItemId, item.quantity - 1)} aria-label="Diminuir" className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#22252D] text-white cursor-pointer">
                  <Minus width={18} height={18} aria-hidden="true" />
                </button>
                <span className="w-6 text-center text-base font-bold text-white">{item.quantity}</span>
                <button type="button" onClick={() => updateItemQty(item.cartItemId, item.quantity + 1)} aria-label="Aumentar" className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-gray-950 cursor-pointer">
                  <Plus width={18} height={18} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {!hasDrink && (
        <section className="space-y-3 rounded-[28px] border border-white/10 bg-[#191B20] p-4">
          <h2 className="text-base font-bold text-white">Quer incluir bebida ou suco?</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {drinkSuggestions.map(drink => (
              <button key={drink.id} type="button" onClick={() => openCustomize(drink)} className="tap-press flex min-h-[52px] items-center justify-between rounded-xl border border-white/10 bg-[#111215] px-3.5 py-2.5 text-left hover:border-amber-400/50 cursor-pointer">
                <span className="truncate text-sm font-semibold text-white pr-2">{drink.name}</span>
                <span className="shrink-0 text-sm font-bold text-amber-400">{formatBRL(drink.priceInCents)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <form onSubmit={handleSendToKitchen} className="space-y-5 rounded-[28px] border border-white/10 bg-[#191B20] p-4 sm:p-6">
        {tableNumber ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-[#111215] px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-200 min-w-0">
              <QrCode width={18} height={18} className="text-amber-400 shrink-0" aria-hidden="true" />
              <span>Mesa vinculada ao pedido</span>
            </span>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-400 px-3.5 py-1 text-xs font-extrabold text-gray-950">
              {formatTableLabel(tableNumber)}
            </span>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-3.5 text-sm font-semibold text-amber-200">
            Escaneie o QR Code fixado na sua mesa para enviar o pedido direto para a cozinha.
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="table-cust-name" className="block text-sm font-bold text-slate-200">Seu nome (opcional)</label>
          <input
            id="table-cust-name"
            type="text"
            maxLength={60}
            value={customerName}
            onChange={e => setCustomerName(e.target.value)}
            placeholder="Ex: Lucas (para chamar na mesa)"
            className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div className="space-y-2 rounded-2xl border border-white/10 bg-[#111215] p-3.5 text-xs font-semibold">
          <p className="flex items-center gap-2 text-amber-200">
            <ChefHat width={16} height={16} className="text-amber-400 shrink-0" aria-hidden="true" />
            <span>{STORE_INFO.kitchenNotice} · {STORE_INFO.counterPaymentNotice}</span>
          </p>
          <p className="flex items-center gap-2 text-slate-300">
            <Camera width={16} height={16} className="text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{STORE_INFO.filmingNotice}</span>
          </p>
        </div>

        {errorMsg && <p className="rounded-xl border border-red-400/50 bg-red-500/15 p-3.5 text-sm font-semibold text-red-200">{errorMsg}</p>}

        <button type="submit" disabled={isSubmitting || !tableNumber} className="tap-press flex min-h-[58px] w-full items-center justify-center rounded-2xl bg-amber-400 px-4 text-sm sm:text-base font-extrabold whitespace-nowrap text-gray-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer">
          {isSubmitting
            ? 'Enviando para a cozinha...'
            : tableNumber
              ? `Enviar para a Cozinha · ${formatBRL(cartSubtotalCents)}`
              : 'Acesse pelo QR Code da sua mesa'}
        </button>
      </form>
    </main>
  );
};
