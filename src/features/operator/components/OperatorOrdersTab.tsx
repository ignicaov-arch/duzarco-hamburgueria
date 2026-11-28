import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { TableOrderRecord } from '../../../shared/catalog/catalog.types';
import { formatBRL, formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { TABLE_NUMBERS } from '../../../shared/catalog/store.config';
import { ORDER_STATUS_LABELS } from '../../orders/domain/order-progress';

interface OperatorOrdersTabProps {
  orders: TableOrderRecord[];
}

export const OperatorOrdersTab: React.FC<OperatorOrdersTabProps> = ({ orders }) => {
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'paid'>('all');
  const [tableFilter, setTableFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return orders.filter(o => {
      if (filterMode === 'active' && (o.status === 'PAGO' || o.status === 'CANCELADO')) return false;
      if (filterMode === 'paid' && o.status !== 'PAGO') return false;
      if (tableFilter !== 'all' && o.tableNumber !== Number(tableFilter)) return false;
      return true;
    });
  }, [orders, filterMode, tableFilter]);

  const totalFilteredCents = filtered.filter(o => o.status !== 'CANCELADO').reduce((s, o) => s + o.totalCents, 0);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pedidos-duzarco-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-white/10 bg-[#191B20] p-4">
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'all', label: 'Todos' },
            { id: 'active', label: 'Em andamento' },
            { id: 'paid', label: 'Pagos (Histórico)' }
          ] as const).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`tap-press min-h-[48px] rounded-xl px-4 text-sm font-bold cursor-pointer ${
                filterMode === tab.id ? 'bg-amber-400 text-gray-950' : 'bg-[#111215] text-slate-200 border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select aria-label="Filtrar por mesa" value={tableFilter} onChange={e => setTableFilter(e.target.value)} className="ui-select min-w-[150px] text-base">
            <option value="all">Todas as mesas</option>
            {TABLE_NUMBERS.map(n => <option key={n} value={String(n)}>{formatTableLabel(n)}</option>)}
          </select>
          <button type="button" onClick={handleExportJson} aria-label="Exportar pedidos JSON" className="tap-press flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#111215] px-4 text-sm font-bold text-white cursor-pointer">
            <Download width={16} height={16} aria-hidden="true" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 text-sm text-slate-300">
        <span>{filtered.length} pedido(s) exibido(s)</span>
        <span className="font-extrabold text-amber-400">Soma: {formatBRL(totalFilteredCents)}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-8 text-center text-sm text-slate-300">
          Nenhum pedido encontrado para este filtro.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(o => (
            <article key={o.id} className="rounded-2xl border border-white/10 bg-[#191B20] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#22252D] px-2.5 py-1 text-xs font-extrabold text-amber-300">
                    {formatTableLabel(o.tableNumber)}
                  </span>
                  <span className="font-extrabold text-white">#{o.orderCode}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${o.status === 'PAGO' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-400/20 text-amber-200'}`}>
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                </div>
                <span className="text-lg font-extrabold text-amber-400">{formatBRL(o.totalCents)}</span>
              </div>
              <p className="text-xs text-slate-300">
                Criado em {new Date(o.createdAt).toLocaleString('pt-BR')}
                {o.paidAt ? ` · Pago em ${new Date(o.paidAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}
              </p>
              <p className="text-sm text-slate-200">
                {o.items.map(i => `${i.quantity}x ${i.productName}${i.serveDrinkFirst ? ' [Bebida antes]' : ''}`).join(' · ')}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
