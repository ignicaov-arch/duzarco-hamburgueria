import React from 'react';
import { smoothScrollToElement } from '../../../shared/motion/lenis';

export interface CategoryTab {
  id: string;
  label: string;
}

export const MENU_TABS: CategoryTab[] = [
  { id: 'sec-destaques', label: 'Mais Pedidos' },
  { id: 'sec-lanches', label: 'Lanches' },
  { id: 'sec-monte', label: 'Monte seu Lanche' },
  { id: 'sec-sucos', label: 'Sucos Naturais' },
  { id: 'sec-bebidas', label: 'Bebidas' }
];

interface CategoryStickyBarProps {
  activeTab: string;
  onSelectTab: (id: string) => void;
}

export const CategoryStickyBar: React.FC<CategoryStickyBarProps> = ({ activeTab, onSelectTab }) => {
  const handleTabClick = (id: string) => {
    onSelectTab(id);
    const el = document.getElementById(id);
    smoothScrollToElement(el, -88);
  };

  return (
    <div className="sticky top-0 z-30 border-b border-white/10 nav-glass">
      <div className="mx-auto max-w-5xl px-4 py-2.5 sm:px-6">
        <div
          className="horizontal-chips flex items-center gap-2 overflow-x-auto"
          role="tablist"
          aria-label="Categorias do cardápio"
        >
          {MENU_TABS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabClick(tab.id)}
                className={`tap-press min-h-[48px] shrink-0 rounded-full px-5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-400 text-gray-950 shadow-sm'
                    : 'bg-[#191B20] text-slate-200 border border-white/10 hover:bg-[#22252D]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
