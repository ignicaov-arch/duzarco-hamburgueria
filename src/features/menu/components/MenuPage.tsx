import React, { useEffect, useMemo, useState } from 'react';
import { ADDITIONS_DATA } from '../../../shared/catalog/additions.data';
import { BURGERS_DATA } from '../../../shared/catalog/burgers.data';
import { DRINKS_DATA, JUICES_DATA } from '../../../shared/catalog/drinks.data';
import { ALL_MENU_ITEMS, formatBRL } from '../../../shared/catalog/pricing.rules';
import { useCart } from '../../cart/store/cart.context';
import { CategoryStickyBar, MENU_TABS } from './CategoryStickyBar';
import { ProductCard } from './ProductCard';
import { StoreHeader } from './StoreHeader';

export const MenuPage: React.FC = () => {
  const { openCustomize } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(MENU_TABS[0].id);

  const normalized = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!normalized) return [];
    return ALL_MENU_ITEMS.filter(item =>
      item.name.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  useEffect(() => {
    if (normalized) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-110px 0px -65% 0px', threshold: 0.05 }
    );
    MENU_TABS.forEach(tab => {
      const el = document.getElementById(tab.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [normalized]);

  return (
    <div className="min-h-screen bg-[#111215]">
      <StoreHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      {!normalized && <CategoryStickyBar activeTab={activeTab} onSelectTab={setActiveTab} />}

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-6 pb-36 sm:px-6">
        {normalized ? (
          <section aria-label="Resultados da busca" className="space-y-4">
            <h2 className="text-xl font-bold text-white">
              Resultados para &ldquo;{searchQuery.trim()}&rdquo; ({filteredItems.length})
            </h2>
            {filteredItems.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#191B20] p-8 text-center">
                <p className="text-base font-semibold text-white">Nenhum item encontrado.</p>
                <p className="mt-1 text-sm text-slate-300">Tente buscar por Bacon, Salada, Frango ou Morango.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredItems.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            <section id="sec-lanches" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Cardápio de Lanches</h2>
                <p className="text-sm text-slate-300">Todos os 19 lanches preparados na chapa</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {BURGERS_DATA.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>

            <section id="sec-acrescimos" className="space-y-4 scroll-mt-24">
              <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-4 sm:p-5 space-y-4">
                <div className="rounded-xl bg-amber-400 px-4 py-2.5 text-center">
                  <h2 className="text-base font-extrabold uppercase tracking-wide text-gray-950">Acréscimos</h2>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ADDITIONS_DATA.map(add => (
                    <div
                      key={add.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111215] px-4 py-3"
                    >
                      <span className="text-sm font-semibold text-white">{add.name}</span>
                      <span className="text-sm font-extrabold text-amber-400">{formatBRL(add.priceInCents)}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-300 text-center">
                  Toque em qualquer lanche acima para selecionar os acréscimos desejados no pedido.
                </p>
              </div>
            </section>

            <section id="sec-bebidas" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Bebidas</h2>
                <p className="text-sm text-slate-300">Refrigerantes, águas, sucos e cervejas</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {DRINKS_DATA.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>

            <section id="sec-sucos" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Sucos naturais</h2>
                <p className="text-sm font-semibold uppercase tracking-wide text-amber-300">Copo 300ml</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {JUICES_DATA.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
