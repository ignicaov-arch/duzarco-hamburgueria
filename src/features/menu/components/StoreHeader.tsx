import React from 'react';
import { Camera, ChefHat, MapPin, QrCode, Search, X } from 'lucide-react';
import { formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { getStoreLiveStatus, STORE_INFO } from '../../../shared/catalog/store.config';
import { useCart } from '../../cart/store/cart.context';

interface StoreHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({ searchQuery, onSearchChange }) => {
  const { tableNumber, setTableModalOpen } = useCart();
  const live = getStoreLiveStatus();

  return (
    <header className="relative w-full overflow-hidden border-b border-white/10 bg-[#111215]">
      <div className="relative h-52 sm:h-60 md:h-68 w-full">
        <img
          src="/images/menu/hero-duzarco.jpg"
          alt="Hambúrguer artesanal da Du'Zarco Hamburgueria na chapa"
          width={1280}
          height={720}
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
        <div className="hero-scrim absolute inset-0" aria-hidden="true" />
      </div>

      <div className="relative z-10 mx-auto -mt-24 max-w-5xl px-4 pb-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/images/menu/logo-duzarco.jpg"
              alt="Logo oficial Du'Zarco Lanches"
              width={80}
              height={80}
              loading="eager"
              className="h-20 w-20 shrink-0 rounded-2xl border-2 border-amber-400/70 bg-[#191B20] object-cover shadow-xl"
            />
            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    live.isOpen
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${live.isOpen ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    aria-hidden="true"
                  />
                  {live.badgeText}
                </span>
                <span className="text-xs font-medium text-slate-300">{live.detailText}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance">
                {STORE_INFO.brandName}
              </h1>
              <p className="mt-0.5 text-sm font-medium text-amber-300">{STORE_INFO.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTableModalOpen(true)}
            className="tap-press inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-amber-400/60 bg-amber-400 px-4 py-2 text-sm font-extrabold text-gray-950 hover:bg-amber-300 cursor-pointer"
          >
            <QrCode width={18} height={18} aria-hidden="true" />
            <span>{tableNumber ? `${formatTableLabel(tableNumber)} (Trocar)` : 'Selecionar Mesa (01 a 10)'}</span>
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-[#191B20] px-3 py-2 text-xs font-semibold text-amber-200">
            <ChefHat width={16} height={16} className="text-amber-400 shrink-0" aria-hidden="true" />
            <span>{STORE_INFO.kitchenNotice} · Pagamento 100% no balcão</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#191B20] px-3 py-2 text-xs font-semibold text-slate-200">
            <Camera width={16} height={16} className="text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{STORE_INFO.filmingNotice}</span>
          </div>
        </div>

        <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-300 sm:text-sm">
          <MapPin width={15} height={15} className="text-amber-400 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {STORE_INFO.addressLine} · {STORE_INFO.neighborhood} · {STORE_INFO.cityState}
          </span>
        </p>

        <div className="relative mt-3.5">
          <label htmlFor="menu-search" className="sr-only">Buscar lanche, bebida ou suco</label>
          <Search width={20} height={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="menu-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar X Bacon, X Du'zarco, suco..."
            className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-[#191B20] pl-12 pr-12 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X width={20} height={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
