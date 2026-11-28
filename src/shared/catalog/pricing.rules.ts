import { z } from 'zod';
import { ALL_ADDITIONS_MAP } from './additions.data';
import { BURGERS_DATA } from './burgers.data';
import { CartItem, MenuItem, SelectedAddition } from './catalog.types';
import { DRINKS_DATA, JUICES_DATA } from './drinks.data';
import { TOTAL_TABLES } from './store.config';

export const ALL_MENU_ITEMS: MenuItem[] = [...BURGERS_DATA, ...DRINKS_DATA, ...JUICES_DATA];
export const MENU_BY_ID = new Map<string, MenuItem>(ALL_MENU_ITEMS.map(item => [item.id, item]));

export function formatBRL(amountInCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amountInCents / 100);
}

export function formatTableLabel(tableNumber: number): string {
  return `Mesa ${String(tableNumber).padStart(2, '0')}`;
}

export function calculateItemUnitCents(product: MenuItem, additions: SelectedAddition[]): number {
  const adds = additions.reduce((sum, a) => sum + a.priceInCents * a.quantity, 0);
  return product.priceInCents + adds;
}

export function calculateSubtotalCents(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.totalPriceInCents, 0);
}

export function canonicalJson(val: unknown): string {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return '[' + val.map(canonicalJson).join(',') + ']';
  const obj = val as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return '{' + keys.map(k => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',') + '}';
}

const OrderItemInputSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  quantity: z.number().int().min(1).max(30),
  selectedOption: z.string().trim().max(80).optional(),
  serveDrinkFirst: z.boolean().default(false),
  removedIngredients: z.array(z.string().trim().max(60)).max(20).default([]),
  additions: z.array(z.object({
    additionId: z.string().trim().min(1).max(64),
    quantity: z.number().int().min(1).max(10)
  }).strict()).max(20).default([]),
  notes: z.string().trim().max(240).default('')
}).strict();

export const CreateTableOrderSchema = z.object({
  tableNumber: z.number().int().min(1).max(TOTAL_TABLES),
  customerName: z.string().trim().max(60).default(''),
  items: z.array(OrderItemInputSchema).min(1).max(50)
}).strict();

export type CreateTableOrderInput = z.infer<typeof CreateTableOrderSchema>;

export function recalcServerPrice(input: CreateTableOrderInput): {
  items: CartItem[];
  totalCents: number;
  hasDrinkFirst: boolean;
} {
  let hasDrinkFirst = false;

  const items: CartItem[] = input.items.map((raw, idx) => {
    const product = MENU_BY_ID.get(raw.productId);
    if (!product) throw new Error(`PRODUTO_INEXISTENTE:${raw.productId}`);
    if (product.options?.length && (!raw.selectedOption || !product.options.includes(raw.selectedOption))) {
      throw new Error(`OPCAO_OBRIGATORIA:${product.name}`);
    }
    if (raw.additions.length > 0 && product.category !== 'lanches') {
      throw new Error('ACRESCIMO_INVALIDO:CATEGORIA');
    }
    if (raw.serveDrinkFirst && product.category === 'lanches') {
      throw new Error('BEBIDA_ANTES_INVALIDO');
    }
    const validDefaults = new Set(product.defaultIngredients ?? []);
    for (const ing of raw.removedIngredients) {
      if (!validDefaults.has(ing)) throw new Error(`INGREDIENTE_INVALIDO:${ing}`);
    }
    const resolvedAdds: SelectedAddition[] = raw.additions.map(a => {
      const found = ALL_ADDITIONS_MAP.get(a.additionId);
      if (!found) throw new Error(`ACRESCIMO_INVALIDO:${a.additionId}`);
      return { additionId: found.id, name: found.name, priceInCents: found.priceInCents, quantity: a.quantity };
    });
    if (raw.serveDrinkFirst) hasDrinkFirst = true;

    const unitPriceInCents = calculateItemUnitCents(product, resolvedAdds);
    const totalPriceInCents = unitPriceInCents * raw.quantity;
    return {
      cartItemId: `${product.id}-${idx}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      image: product.image,
      quantity: raw.quantity,
      selectedOption: raw.selectedOption,
      serveDrinkFirst: raw.serveDrinkFirst,
      removedIngredients: raw.removedIngredients,
      additions: resolvedAdds,
      notes: raw.notes,
      unitPriceInCents,
      totalPriceInCents
    };
  });

  const totalCents = calculateSubtotalCents(items);
  return { items, totalCents, hasDrinkFirst };
}
