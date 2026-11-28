import React, { useState } from 'react';
import { CheckCircle2, CreditCard, CupSoda } from 'lucide-react';
import { TablePanelSummary } from '../../../shared/catalog/catalog.types';
import { formatBRL, formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { ORDER_STATUS_LABELS } from '../../orders/domain/order-progress';
import { closeTableSession } from '../data/operator.api';

interface OperatorTablePanelProps {
  table: TablePanelSummary;
  onRefresh: () => Promise<void>;
}

export const OperatorTablePanel: React.FC<OperatorTablePanelProps> = ({ table, onRefresh }) => {
  const [closing, setClosing] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const handleCloseTable = async () => {
    if (!table.sessionId) return;
    setErrMsg('');
    setClosing(true);
    try {
      await closeTableSession(table.tableNumber, table.sessionId);
      await onRefresh();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Erro ao encerrar mesa.');
    } finally {
      setClosing(false);
    }
  };

  return (
    <section className="rounded-[28px] border border-white/15 bg-[#191B20] p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${table.sessionId ? 'bg-amber-400/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
            {table.sessionId ? 'Mesa Ocupada (Conta Aberta)' : 'Mesa Livre'}
          </span>
          <h2 className="mt-1.5 text-2xl font-extrabold text-white">Painel · {formatTableLabel(table.tableNumber)}</h2>
          {table.openedAt && (
            <p className="text-xs text-slate-300">
              Aberta às {new Date(table.openedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-slate-300">Total a Cobrar no Balcão</p>
          <p className="text-3xl font-extrabold text-amber-400">{formatBRL(table.totalCents)}</p>
        </div>
      </div>

      {!table.sessionId || table.orders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111215] p-6 text-center space-y-1">
          <p className="text-base font-bold text-white">Nenhum consumo pendente nesta mesa</p>
          <p className="text-sm text-slate-300">Quando um cliente escanear o QR Code da {formatTableLabel(table.tableNumber)}, todos os itens e valores aparecem aqui.</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {table.orders.map(order => (
              <div key={order.id} className="rounded-2xl border border-white/10 bg-[#111215] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-white">#{order.orderCode}</span>
                    <span className="rounded-full bg-[#22252D] px-2.5 py-0.5 text-xs font-bold text-amber-300">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <span className="font-extrabold text-amber-400">{formatBRL(order.totalCents)}</span>
                </div>
                {order.customerName && <p className="text-xs text-slate-300">Cliente: {order.customerName}</p>}
                <ul className="space-y-1.5 border-t border-white/10 pt-2">
                  {order.items.map((item, idx) => (
                    <li key={`${item.cartItemId}-${idx}`} className="flex items-start justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-100">
                          {item.quantity}x {item.productName}{item.selectedOption ? ` (${item.selectedOption})` : ''}
                        </span>
                        {item.serveDrinkFirst && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                            <CupSoda width={12} height={12} aria-hidden="true" /> Bebida antes
                          </span>
                        )}
                        {item.additions.length > 0 && (
                          <p className="text-xs text-amber-300">+ {item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ')}</p>
                        )}
                      </div>
                      <span className="shrink-0 font-bold text-slate-200">{formatBRL(item.totalPriceInCents)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {errMsg && <p className="rounded-xl border border-red-400/50 bg-red-500/15 p-3 text-sm font-semibold text-red-200">{errMsg}</p>}

          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
              <CreditCard width={18} height={18} aria-hidden="true" />
              <span>Cobrança presencial na maquininha ou caixa do balcão ({formatBRL(table.totalCents)})</span>
            </div>
            <button type="button" disabled={closing} onClick={handleCloseTable} className="tap-press flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 text-base font-extrabold text-gray-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer">
              <CheckCircle2 width={20} height={20} aria-hidden="true" />
              <span>{closing ? 'Fechando e limpando mesa...' : `Confirmar Pagamento no Balcão (Limpar ${formatTableLabel(table.tableNumber)})`}</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
};
