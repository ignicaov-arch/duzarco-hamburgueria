import React from 'react';
import { Plus } from 'lucide-react';
import { MenuItem } from '../../../shared/catalog/catalog.types';
import { formatBRL } from '../../../shared/catalog/pricing.rules';

interface ProductCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ item, onSelect }) => {
  const priceText = item.isCustomBuilder ? `Base ${formatBRL(item.priceInCents)}` : formatBRL(item.priceInCents);

  return (
    <article
      onClick={() => onSelect(item)}
      className="tap-press group flex items-stretch gap-2.5 sm:gap-3 rounded-3xl border border-white/10 bg-[#191B20] p-3 transition-colors hover:border-amber-400/50 hover:bg-[#1E2128] cursor-pointer"
    >
      <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl bg-[#111215]">
        <img
          src={item.image}
          alt={item.name}
          width={112}
          height={112}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold leading-snug text-white break-words">
              {item.name}
            </h3>
            {item.badge && (
              <span className="inline-block rounded-full border border-orange-400/35 bg-[#291D18] px-2.5 py-0.5 text-xs font-semibold text-orange-200">
                {item.badge}
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-300">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-base sm:text-lg font-extrabold text-amber-400 shrink-0">
            {priceText}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            aria-label={`Personalizar e adicionar ${item.name}`}
            className="tap-press inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 sm:px-4 py-2 text-sm font-bold text-gray-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap"
          >
            <Plus width={18} height={18} strokeWidth={2.5} aria-hidden="true" />
            <span>Adicionar</span>
          </button>
        </div>
      </div>
    </article>
  );
};
