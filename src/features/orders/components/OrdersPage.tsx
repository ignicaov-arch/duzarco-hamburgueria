import React, { useCallback, useEffect, useState } from 'react';
import { Camera, Clock, QrCode, RefreshCw } from 'lucide-react';
import { TableSessionResponse } from '../../../shared/catalog/catalog.types';
import { formatBRL, formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { STORE_INFO } from '../../../shared/catalog/store.config';
import { fetchTableSession } from '../../cart/data/orders.api';
import { useCart } from '../../cart/store/cart.context';
import { OrderProgressCard } from './OrderProgressCard';

export const OrdersPage: React.FC = () => {
  const { tableNumber, navigate } = useCart();
  const [sessionData, setSessionData] = useState<TableSessionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadOrders = useCallback(async () => {
    if (!tableNumber) return;
    setLoading(true);
    try {
      const res = await fetchTableSession(tableNumber);
      setSessionData(res);
      setErr('');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Erro ao atualizar pedidos da mesa.');
    } finally {
      setLoading(false);
    }
  }, [tableNumber]);

  useEffect(() => {
    loadOrders();
    const poll = setInterval(loadOrders, 6000);
    const clock = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [loadOrders]);

  if (!tableNumber) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 pb-36 sm:px-6">
        <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-8 text-center space-y-4">
          <QrCode width={40} height={40} className="mx-auto text-amber-400" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold text-white">Acompanhamento por Mesa</h1>
          <p className="text-sm text-slate-300">
            Escaneie o QR Code fixado na sua mesa para acompanhar o preparo do pedido em tempo real.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="tap-press inline-flex min-h-[54px] items-center justify-center rounded-2xl bg-amber-400 px-6 text-base font-extrabold text-gray-950 cursor-pointer"
          >
            Voltar ao Cardápio
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-36 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Pedidos · {formatTableLabel(tableNumber)}</h1>
          <p className="text-sm text-slate-300">Acompanhamento em tempo real (~30 min após a cozinha aceitar).</p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="tap-press inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-[#191B20] px-4 text-sm font-bold text-white cursor-pointer"
        >
          <RefreshCw width={16} height={16} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          <span>Atualizar</span>
        </button>
      </div>

      {sessionData && sessionData.sessionOpen && (
        <div className="rounded-[28px] border border-amber-400/40 bg-[#191B20] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-amber-300">Consumo Atual da Mesa</p>
            <p className="text-xs text-slate-300">{STORE_INFO.counterPaymentNotice}</p>
          </div>
          <span className="text-2xl font-extrabold text-amber-400 shrink-0">{formatBRL(sessionData.totalCents)}</span>
        </div>
      )}

      {err && <p className="rounded-2xl border border-red-400/40 bg-red-500/15 p-3.5 text-sm font-semibold text-red-200">{err}</p>}

      {sessionData && sessionData.orders.length === 0 ? (
        <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-8 text-center space-y-3">
          <Clock width={32} height={32} className="mx-auto text-slate-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-white">Mesa livre sem pedidos ativos</h2>
          <p className="text-sm text-slate-300">
            Assim que você enviar um pedido ou a mesa for encerrada no balcão, esta tela fica limpa para novos pedidos.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="tap-press mt-2 inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-amber-400 px-6 text-base font-extrabold text-gray-950 cursor-pointer"
          >
            Abrir Cardápio
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sessionData?.orders.map(order => (
            <OrderProgressCard key={order.id} order={order} nowMs={nowMs} />
          ))}
        </div>
      )}

      <p className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 pt-2">
        <Camera width={15} height={15} className="text-emerald-400" aria-hidden="true" />
        <span>{STORE_INFO.filmingNotice} · {STORE_INFO.kitchenNotice}</span>
      </p>
    </main>
  );
};
