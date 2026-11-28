import React, { useEffect, useMemo, useState } from 'react';
import { BURGERS_DATA } from '../../../shared/catalog/burgers.data';
import { DRINKS_DATA, JUICES_DATA } from '../../../shared/catalog/drinks.data';
import { ALL_MENU_ITEMS } from '../../../shared/catalog/pricing.rules';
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

  const popularBurgers = useMemo(() => BURGERS_DATA.filter(i => i.isPopular), []);
  const houseBurgers = useMemo(() => BURGERS_DATA.filter(i => i.category === 'lanches'), []);
  const customBuilder = useMemo(() => BURGERS_DATA.filter(i => i.category === 'monte'), []);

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
            <section id="sec-destaques" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Mais Pedidos na Chapa</h2>
                <p className="text-sm text-slate-300">Os campeões de Arcos preparados na hora</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {popularBurgers.map(item => (
                  <ProductCard key={`pop-${item.id}`} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>

            <section id="sec-lanches" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Cardápio de Lanches</h2>
                <p className="text-sm text-slate-300">Todos os 19 lanches tradicionais com maionese da casa e batata</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {houseBurgers.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>

            <section id="sec-monte" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Monte do Seu Jeito</h2>
                <p className="text-sm text-slate-300">Escolha o pão e combine carnes, queijos e acréscimos</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {customBuilder.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>

            <section id="sec-sucos" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Sucos Naturais (Copo 300ml)</h2>
                <p className="text-sm text-slate-300">Batidos na hora com fruta fresca ou com leite</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {JUICES_DATA.map(item => (
                  <ProductCard key={item.id} item={item} onSelect={openCustomize} />
                ))}
              </div>
            </section>

            <section id="sec-bebidas" className="space-y-4 scroll-mt-24">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">Bebidas e Cervejas</h2>
                <p className="text-sm text-slate-300">Refrigerantes, águas, sucos e cervejas trincando</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {DRINKS_DATA.map(item => (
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
