import React, { useState } from 'react';
import { Clock, RotateCcw, Search } from 'lucide-react';
import { formatBRL } from '../../../shared/catalog/pricing.rules';
import { lookupOrderByCode, OrderLookupResponse } from '../../cart/data/orders.api';
import { useCart } from '../../cart/store/cart.context';

export const OrdersPage: React.FC = () => {
  const { orderHistory, repeatOrderItems, navigate } = useCart();
  const [codeInput, setCodeInput] = useState('');
  const [last4Input, setLast4Input] = useState('');
  const [lookupResult, setLookupResult] = useState<OrderLookupResponse | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    setIsSearching(true);
    try {
      const data = await lookupOrderByCode(codeInput, last4Input);
      setLookupResult(data);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Pedido não encontrado.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-36 sm:px-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Meus Pedidos</h1>
        <p className="mt-1 text-sm text-slate-300">Consulte pedidos anteriores ou repita em um toque.</p>
      </div>

      <form onSubmit={handleLookup} className="space-y-4 rounded-[28px] border border-white/10 bg-[#191B20] p-4 sm:p-5">
        <h2 className="text-base font-bold text-white">Buscar pedido por código</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="lookup-code" className="block text-sm font-semibold text-slate-200">Código (ex: DZ-1234)</label>
            <input
              id="lookup-code"
              type="text"
              required
              value={codeInput}
              onChange={e => setCodeInput(e.target.value)}
              placeholder="DZ-0000"
              className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base uppercase text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="lookup-last4" className="block text-sm font-semibold text-slate-200">4 últimos dígitos do telefone</label>
            <input
              id="lookup-last4"
              type="tel"
              inputMode="numeric"
              maxLength={4}
              required
              value={last4Input}
              onChange={e => setLast4Input(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4091"
              className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>
        {lookupError && <p className="text-sm font-semibold text-red-300">{lookupError}</p>}
        <button
          type="submit"
          disabled={isSearching}
          className="tap-press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 text-base font-extrabold text-gray-950 hover:bg-amber-300 cursor-pointer"
        >
          <Search width={18} height={18} aria-hidden="true" />
          <span>{isSearching ? 'Buscando...' : 'Consultar Pedido'}</span>
        </button>

        {lookupResult && (
          <div className="rounded-2xl border border-emerald-400/40 bg-[#111215] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">#{lookupResult.orderCode} ({lookupResult.status})</span>
              <span className="font-extrabold text-amber-400">{formatBRL(lookupResult.totalCents)}</span>
            </div>
            <p className="text-sm text-slate-300">
              {lookupResult.items.map(i => `${i.quantity}x ${i.productName}`).join(' · ')}
            </p>
            <button
              type="button"
              onClick={() => repeatOrderItems(lookupResult.items)}
              className="tap-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 text-sm font-bold text-amber-200 cursor-pointer"
            >
              <RotateCcw width={16} height={16} aria-hidden="true" />
              <span>Repetir este pedido</span>
            </button>
          </div>
        )}
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Histórico neste aparelho</h2>
        {orderHistory.length === 0 ? (
          <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-6 text-center">
            <Clock width={28} height={28} className="mx-auto mb-2 text-slate-400" aria-hidden="true" />
            <p className="text-base font-semibold text-white">Nenhum pedido salvo ainda</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="tap-press mt-4 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-amber-400 px-6 text-sm font-extrabold text-gray-950 cursor-pointer"
            >
              Ir para o Cardápio
            </button>
          </div>
        ) : (
          orderHistory.map(rec => (
            <article key={rec.orderCode} className="rounded-[28px] border border-white/10 bg-[#191B20] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-base font-extrabold text-white">Pedido {rec.orderCode}</span>
                  <p className="text-xs text-slate-300">{new Date(rec.createdAt).toLocaleString('pt-BR')}</p>
                </div>
                <span className="text-lg font-extrabold text-amber-400">{formatBRL(rec.totalCents)}</span>
              </div>
              <p className="text-sm text-slate-200">{rec.items.map(i => `${i.quantity}x ${i.productName}`).join(' · ')}</p>
              <button
                type="button"
                onClick={() => repeatOrderItems(rec.items)}
                className="tap-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#22252D] text-sm font-bold text-white hover:bg-[#2B303A] cursor-pointer"
              >
                <RotateCcw width={16} height={16} aria-hidden="true" />
                <span>Pedir novamente</span>
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  );
};
