import React from 'react';
import { TablePanelSummary } from '../../../shared/catalog/catalog.types';
import { formatBRL, formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { OperatorTablePanel } from './OperatorTablePanel';

interface OperatorTablesViewProps {
  tables: TablePanelSummary[];
  selectedTable: number;
  onSelectTable: (n: number) => void;
  onRefresh: () => Promise<void>;
}

export const OperatorTablesView: React.FC<OperatorTablesViewProps> = ({
  tables,
  selectedTable,
  onSelectTable,
  onRefresh
}) => {
  const activePanel = tables.find(t => t.tableNumber === selectedTable) || tables[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tables.map(t => {
          const isSelected = t.tableNumber === selectedTable;
          const isOccupied = Boolean(t.sessionId);
          return (
            <button
              key={t.tableNumber}
              type="button"
              onClick={() => onSelectTable(t.tableNumber)}
              className={`tap-press flex min-h-[96px] flex-col justify-between rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-amber-400/15'
                  : isOccupied
                    ? 'border-amber-400/40 bg-[#191B20] hover:border-amber-400'
                    : 'border-white/10 bg-[#191B20] hover:border-white/30'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-extrabold text-white">{formatTableLabel(t.tableNumber)}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${isOccupied ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              </div>
              <div>
                <p className="text-base font-extrabold text-amber-400">{formatBRL(t.totalCents)}</p>
                <p className="text-[11px] font-semibold text-slate-300">
                  {t.orders.length > 0 ? `${t.orders.length} pedido(s)` : 'Livre'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {activePanel && <OperatorTablePanel table={activePanel} onRefresh={onRefresh} />}
    </div>
  );
};
