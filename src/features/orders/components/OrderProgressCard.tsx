import React from 'react';
import { Check, Clock } from 'lucide-react';
import { TableOrderRecord } from '../../../shared/catalog/catalog.types';
import { formatBRL } from '../../../shared/catalog/pricing.rules';
import { computeOrderProgress, ORDER_STEPS } from '../domain/order-progress';

interface OrderProgressCardProps {
  order: TableOrderRecord;
  nowMs: number;
}

export const OrderProgressCard: React.FC<OrderProgressCardProps> = ({ order, nowMs }) => {
  const prog = computeOrderProgress(order, nowMs);

  return (
    <article className="rounded-[28px] border border-white/10 bg-[#191B20] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-base font-extrabold text-white">Pedido {order.orderCode}</span>
          <p className="text-xs text-slate-300">
            {new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            {order.customerName ? ` · ${order.customerName}` : ''}
          </p>
        </div>
        <span className="text-lg font-extrabold text-amber-400">{formatBRL(order.totalCents)}</span>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Clock width={16} height={16} className="text-amber-400 shrink-0" aria-hidden="true" />
            <span>{prog.headline}</span>
          </span>
          <span className="text-xs font-bold text-amber-300">{prog.percent}%</span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-[#111215] border border-white/10" role="progressbar" aria-valuenow={prog.percent} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700"
            style={{ width: `${prog.percent}%` }}
          />
        </div>

        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {ORDER_STEPS.map((label, idx) => {
            const done = idx <= prog.stepIndex;
            const current = idx === prog.stepIndex;
            return (
              <div key={label} className="flex flex-col items-center text-center gap-1">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${
                    done ? 'bg-emerald-500 text-gray-950' : 'bg-[#22252D] text-slate-400'
                  } ${current ? 'ring-2 ring-amber-400' : ''}`}
                >
                  {done ? <Check width={14} height={14} aria-hidden="true" /> : idx + 1}
                </span>
                <span className={`text-[11px] leading-tight font-semibold ${done ? 'text-white' : 'text-slate-400'}`}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-slate-300">{prog.detail}</p>
      </div>

      <ul className="space-y-2 border-t border-white/10 pt-3">
        {order.items.map((item, idx) => (
          <li key={`${item.cartItemId}-${idx}`} className="rounded-xl bg-[#111215] p-3 text-sm">
            <div className="flex items-center justify-between gap-2 font-bold text-white">
              <span>{item.quantity}x {item.productName}{item.selectedOption ? ` (${item.selectedOption})` : ''}</span>
              <span className="text-amber-400 shrink-0">{formatBRL(item.totalPriceInCents)}</span>
            </div>
            {item.serveDrinkFirst && (
              <span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                Mandar bebida antes
              </span>
            )}
            {item.removedIngredients.length > 0 && (
              <p className="mt-1 text-xs text-red-300">Sem: {item.removedIngredients.join(', ')}</p>
            )}
            {item.additions.length > 0 && (
              <p className="mt-1 text-xs text-amber-300">+ {item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ')}</p>
            )}
            {item.notes && <p className="mt-1 text-xs text-slate-400">Obs: {item.notes}</p>}
          </li>
        ))}
      </ul>
    </article>
  );
};
