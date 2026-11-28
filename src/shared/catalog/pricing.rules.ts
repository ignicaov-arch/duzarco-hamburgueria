import { z } from 'zod';
import { ALL_ADDITIONS_MAP, CONDIMENT_OPTIONS } from './additions.data';
import { BURGERS_DATA } from './burgers.data';
import { CartItem, MenuItem, SelectedAddition } from './catalog.types';
import { DRINKS_DATA, JUICES_DATA } from './drinks.data';
import { ARCOS_NEIGHBORHOODS, STORE_INFO } from './store.config';

export const ALL_MENU_ITEMS: MenuItem[] = [...BURGERS_DATA, ...DRINKS_DATA, ...JUICES_DATA];
export const MENU_BY_ID = new Map<string, MenuItem>(ALL_MENU_ITEMS.map(item => [item.id, item]));

export function formatBRL(amountInCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amountInCents / 100);
}

export function calculateItemUnitCents(product: MenuItem, additions: SelectedAddition[]): number {
  const adds = additions.reduce((sum, a) => sum + a.priceInCents * a.quantity, 0);
  return product.priceInCents + adds;
}

export function calculateSubtotalCents(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.totalPriceInCents, 0);
}

const OrderItemInputSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  quantity: z.number().int().min(1).max(30),
  selectedOption: z.string().trim().max(80).optional(),
  condimentChoice: z.string().trim().max(80).optional(),
  removedIngredients: z.array(z.string().trim().max(60)).max(20).default([]),
  additions: z.array(z.object({
    additionId: z.string().trim().min(1).max(64),
    quantity: z.number().int().min(1).max(10)
  }).strict()).max(20).default([]),
  notes: z.string().trim().max(240).default('')
}).strict();

export const CreateOrderSchema = z.object({
  items: z.array(OrderItemInputSchema).min(1).max(50),
  customer: z.object({
    name: z.string().trim().min(2, 'Informe seu nome completo').max(100),
    phone: z.string().trim().min(8, 'Informe um telefone válido').max(24),
    orderType: z.enum(['delivery', 'retirada']),
    address: z.object({
      street: z.string().trim().min(2).max(140),
      number: z.string().trim().min(1).max(24),
      neighborhood: z.string().trim().min(2).max(80),
      complement: z.string().trim().max(80).optional(),
      reference: z.string().trim().max(120).optional()
    }).strict().optional(),
    paymentMethod: z.enum(['pix', 'cartao', 'dinheiro']),
    changeForInCents: z.number().int().min(0).max(500000).optional(),
    consentAccepted: z.literal(true, {
      errorMap: () => ({ message: 'É necessário aceitar os termos de pedido para enviar.' })
    })
  }).strict()
}).strict();

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

export function recalcServerPrice(input: CreateOrderInput): {
  items: CartItem[];
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
} {
  const validCondiments = new Set(CONDIMENT_OPTIONS.map(c => c.label));
  const items: CartItem[] = input.items.map((raw, idx) => {
    const product = MENU_BY_ID.get(raw.productId);
    if (!product) throw new Error(`PRODUTO_INEXISTENTE:${raw.productId}`);
    if (product.options?.length && (!raw.selectedOption || !product.options.includes(raw.selectedOption))) {
      throw new Error(`OPCAO_OBRIGATORIA:${product.name}`);
    }
    if (product.requiresCondiments && (!raw.condimentChoice || !validCondiments.has(raw.condimentChoice))) {
      throw new Error(`CONDIMENTO_OBRIGATORIO:${product.name}`);
    }
    const resolvedAdds: SelectedAddition[] = raw.additions.map(a => {
      const found = ALL_ADDITIONS_MAP.get(a.additionId);
      if (!found) throw new Error(`ACRESCIMO_INVALIDO:${a.additionId}`);
      return { additionId: found.id, name: found.name, priceInCents: found.priceInCents, quantity: a.quantity };
    });
    if (product.isCustomBuilder && resolvedAdds.length === 0) {
      throw new Error('MONTE_SEU_LANCHE_VAZIO');
    }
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
      condimentChoice: raw.condimentChoice,
      removedIngredients: raw.removedIngredients,
      additions: resolvedAdds,
      notes: raw.notes,
      unitPriceInCents,
      totalPriceInCents
    };
  });

  const subtotalCents = calculateSubtotalCents(items);
  const deliveryFeeCents = STORE_INFO.deliveryFeeCents;
  const totalCents = subtotalCents + deliveryFeeCents;

  if (input.customer.orderType === 'delivery') {
    const addr = input.customer.address;
    if (!addr || !ARCOS_NEIGHBORHOODS.includes(addr.neighborhood)) {
      throw new Error('ENDERECO_BAIRRO_INVALIDO');
    }
    if (subtotalCents < STORE_INFO.deliveryMinCents) {
      throw new Error('PEDIDO_MINIMO_DELIVERY');
    }
  }
  if (input.customer.paymentMethod === 'dinheiro' && input.customer.changeForInCents !== undefined) {
    if (input.customer.changeForInCents > 0 && input.customer.changeForInCents < totalCents) {
      throw new Error('TROCO_MENOR_QUE_TOTAL');
    }
  }

  return { items, subtotalCents, deliveryFeeCents, totalCents };
}
