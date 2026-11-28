import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ChefHat, ClipboardList, LayoutGrid, LogOut, QrCode, RefreshCw } from 'lucide-react';
import { OperatorOverviewResponse } from '../../../shared/catalog/catalog.types';
import { useCart } from '../../cart/store/cart.context';
import { checkStaffSession, fetchOperatorOverview, logoutStaff } from '../data/operator.api';
import { KitchenBoard } from './KitchenBoard';
import { OperatorOrdersTab } from './OperatorOrdersTab';
import { OperatorQrCodesTab } from './OperatorQrCodesTab';
import { OperatorTablesView } from './OperatorTablesView';
import { StaffLoginCard } from './StaffLoginCard';

type OpTab = 'mesas' | 'cozinha' | 'pedidos' | 'qrcodes';

export const OperatorPage: React.FC<{ initialTab: 'operador' | 'cozinha' }> = ({ initialTab }) => {
  const { navigate, selectedOperatorTable, setSelectedOperatorTable } = useCart();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<OpTab>(initialTab === 'cozinha' ? 'cozinha' : 'mesas');
  const [overview, setOverview] = useState<OperatorOverviewResponse | null>(null);
  const [errMsg, setErrMsg] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setActiveTab(initialTab === 'cozinha' ? 'cozinha' : 'mesas');
  }, [initialTab]);

  const loadData = useCallback(async () => {
    try {
      const data = await fetchOperatorOverview();
      setOverview(data);
      setErrMsg('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar painel.';
      if (/restrito|login|expirada/i.test(msg)) setAuthed(false);
      else setErrMsg(msg);
    }
  }, []);

  useEffect(() => {
    checkStaffSession().then(ok => {
      setAuthed(ok);
      if (ok) loadData();
    });
  }, [loadData]);

  useEffect(() => {
    if (!authed) return;
    const poll = setInterval(loadData, 5000);
    const clock = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [authed, loadData]);

  if (authed === null) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center text-slate-300">
        Verificando acesso do balcão...
      </main>
    );
  }

  if (!authed) {
    return (
      <StaffLoginCard
        title={initialTab === 'cozinha' ? 'Acesso Cozinha' : 'Painel Operador & Admin'}
        onSuccess={() => {
          setAuthed(true);
          loadData();
        }}
        onBack={() => navigate('/')}
      />
    );
  }

  const handleSelectTable = (n: number) => {
    setSelectedOperatorTable(n);
    navigate('/operador', `/operador/mesa/${n}`);
  };

  return (
    <div className="min-h-screen bg-[#111215]">
      <header className="sticky top-0 z-30 border-b border-white/10 nav-glass">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate('/')} aria-label="Voltar ao cardápio" className="tap-press flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#191B20] text-white cursor-pointer">
              <ArrowLeft width={18} height={18} aria-hidden="true" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-white">Du'Zarco · Operação</h1>
              <p className="text-xs text-slate-300">10 Mesas, Cozinha e Cobrança no Balcão</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={loadData} aria-label="Atualizar painel" className="tap-press flex h-12 items-center gap-1.5 rounded-xl border border-white/15 bg-[#191B20] px-3.5 text-sm font-bold text-white cursor-pointer">
              <RefreshCw width={16} height={16} aria-hidden="true" />
              <span className="hidden sm:inline">Atualizar</span>
            </button>
            <button type="button" onClick={async () => { await logoutStaff(); setAuthed(false); }} className="tap-press flex h-12 items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 text-sm font-bold text-red-200 cursor-pointer">
              <LogOut width={16} height={16} aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-16 sm:px-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([
            { id: 'mesas', label: 'Mesas (10)', Icon: LayoutGrid },
            { id: 'cozinha', label: `Cozinha (${overview?.kitchenQueue.length ?? 0})`, Icon: ChefHat },
            { id: 'pedidos', label: 'Pedidos', Icon: ClipboardList },
            { id: 'qrcodes', label: 'QR Codes', Icon: QrCode }
          ] as const).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`tap-press flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border px-3 text-sm font-extrabold cursor-pointer ${
                activeTab === id ? 'border-amber-400 bg-amber-400 text-gray-950' : 'border-white/15 bg-[#191B20] text-white'
              }`}
            >
              <Icon width={18} height={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {errMsg && <p className="rounded-xl border border-red-400/50 bg-red-500/15 p-3 text-sm font-semibold text-red-200">{errMsg}</p>}

        {overview && activeTab === 'mesas' && (
          <OperatorTablesView
            tables={overview.tables}
            selectedTable={selectedOperatorTable}
            onSelectTable={handleSelectTable}
            onRefresh={loadData}
          />
        )}
        {overview && activeTab === 'cozinha' && (
          <KitchenBoard queue={overview.kitchenQueue} nowMs={nowMs} onRefresh={loadData} />
        )}
        {overview && activeTab === 'pedidos' && (
          <OperatorOrdersTab orders={overview.allOrders} />
        )}
        {activeTab === 'qrcodes' && <OperatorQrCodesTab />}
      </main>
    </div>
  );
};
