import React, { useState } from 'react';
import { Check, ChefHat, Clock, CupSoda } from 'lucide-react';
import { OrderStatus, TableOrderRecord } from '../../../shared/catalog/catalog.types';
import { formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { computeOrderProgress } from '../../orders/domain/order-progress';
import { updateOrderStatus } from '../data/operator.api';

interface KitchenBoardProps {
  queue: TableOrderRecord[];
  nowMs: number;
  onRefresh: () => Promise<void>;
}

export const KitchenBoard: React.FC<KitchenBoardProps> = ({ queue, nowMs, onRefresh }) => {
  const [busyId, setBusyId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdvance = async (
    orderId: string,
    status: Extract<OrderStatus, 'EM_PREPARO' | 'PRONTO' | 'ENTREGUE'>
  ) => {
    setErrorMsg('');
    setBusyId(orderId);
    try {
      await updateOrderStatus(orderId, status);
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao atualizar pedido.');
    } finally {
      setBusyId('');
    }
  };

  if (queue.length === 0) {
    return (
      <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-10 text-center space-y-2">
        <ChefHat width={36} height={36} className="mx-auto text-emerald-400" aria-hidden="true" />
        <h2 className="text-xl font-bold text-white">Cozinha em dia</h2>
        <p className="text-sm text-slate-300">Nenhum pedido aguardando preparo na chapa no momento.</p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      {errorMsg && <p className="rounded-xl border border-red-400/50 bg-red-500/15 p-3 text-sm font-semibold text-red-200">{errorMsg}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {queue.map(order => {
          const prog = computeOrderProgress(order, nowMs);
          const isBusy = busyId === order.id;
          return (
            <article key={order.id} className="rounded-[28px] border border-white/15 bg-[#191B20] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-xl bg-amber-400 px-3 py-1.5 text-sm font-extrabold text-gray-950">
                    {formatTableLabel(order.tableNumber)}
                  </span>
                  <div>
                    <p className="text-base font-bold text-white">#{order.orderCode}</p>
                    <p className="text-xs text-slate-300">
                      {new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      {order.customerName ? ` · ${order.customerName}` : ''}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Clock width={14} height={14} aria-hidden="true" />
                  <span>{order.status === 'EM_PREPARO' ? `${prog.elapsedMinutes}/30m` : prog.headline}</span>
                </span>
              </div>

              {order.hasDrinkFirst && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-400/20 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-amber-200">
                  <CupSoda width={18} height={18} className="shrink-0" aria-hidden="true" />
                  <span>Mandar bebida antes na mesa</span>
                </div>
              )}

              <ul className="space-y-2">
                {order.items.map((item, idx) => (
                  <li key={`${item.cartItemId}-${idx}`} className="rounded-xl bg-[#111215] p-3 text-sm">
                    <p className="font-bold text-white">
                      {item.quantity}x {item.productName}{item.selectedOption ? ` (${item.selectedOption})` : ''}
                    </p>
                    {item.serveDrinkFirst && (
                      <span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                        Servir antes
                      </span>
                    )}
                    {item.removedIngredients.length > 0 && (
                      <p className="mt-1 text-xs font-semibold text-red-300">SEM: {item.removedIngredients.join(', ')}</p>
                    )}
                    {item.additions.length > 0 && (
                      <p className="mt-1 text-xs font-semibold text-amber-300">
                        ACRÉSCIMOS: {item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ')}
                      </p>
                    )}
                    {item.notes && <p className="mt-1 text-xs text-slate-300">OBS: {item.notes}</p>}
                  </li>
                ))}
              </ul>

              <div className="pt-1">
                {order.status === 'AGUARDANDO_COZINHA' && (
                  <button type="button" disabled={isBusy} onClick={() => handleAdvance(order.id, 'EM_PREPARO')} className="tap-press flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 text-base font-extrabold text-gray-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer">
                    <ChefHat width={20} height={20} aria-hidden="true" />
                    <span>Aceitar na Cozinha (Iniciar 30 min)</span>
                  </button>
                )}
                {order.status === 'EM_PREPARO' && (
                  <button type="button" disabled={isBusy} onClick={() => handleAdvance(order.id, 'PRONTO')} className="tap-press flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-4 text-base font-extrabold text-gray-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer">
                    <Check width={20} height={20} aria-hidden="true" />
                    <span>Marcar Pedido Pronto</span>
                  </button>
                )}
                {order.status === 'PRONTO' && (
                  <button type="button" disabled={isBusy} onClick={() => handleAdvance(order.id, 'ENTREGUE')} className="tap-press flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-500/20 px-4 text-base font-extrabold text-emerald-200 cursor-pointer">
                    <Check width={20} height={20} aria-hidden="true" />
                    <span>Confirmar Entrega na Mesa</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
