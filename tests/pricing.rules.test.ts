import { describe, expect, it } from 'vitest';
import { ADDITIONS_DATA } from '../src/shared/catalog/additions.data';
import { BURGERS_DATA } from '../src/shared/catalog/burgers.data';
import { DRINKS_DATA, JUICES_DATA } from '../src/shared/catalog/drinks.data';
import {
  ALL_MENU_ITEMS,
  calculateSubtotalCents,
  canonicalJson,
  CreateTableOrderSchema,
  formatBRL,
  formatTableLabel,
  recalcServerPrice
} from '../src/shared/catalog/pricing.rules';
import { getStoreLiveStatus } from '../src/shared/catalog/store.config';

describe('Catálogo Oficial & Zero-Trust de Mesa em Centavos', () => {
  it('mantém exatamente 19 lanches, 12 acréscimos, 12 bebidas e 8 sucos naturais', () => {
    expect(BURGERS_DATA).toHaveLength(19);
    expect(ADDITIONS_DATA).toHaveLength(12);
    expect(DRINKS_DATA).toHaveLength(12);
    expect(JUICES_DATA).toHaveLength(8);
    expect(ALL_MENU_ITEMS).toHaveLength(39);
  });

  it('recalcula preços e valida serveDrinkFirst apenas para bebidas/sucos', () => {
    const valid = CreateTableOrderSchema.parse({
      tableNumber: 3,
      customerName: 'João',
      items: [
        {
          productId: 'l-duzarco',
          quantity: 2,
          serveDrinkFirst: false,
          removedIngredients: ['Milho'],
          additions: [{ additionId: 'add-bacon', quantity: 1 }],
          notes: ''
        },
        {
          productId: 'beb-refri-lata',
          quantity: 1,
          selectedOption: 'Coca',
          serveDrinkFirst: true
        }
      ]
    });
    const calc = recalcServerPrice(valid);
    expect(calc.totalCents).toBe(9250);
    expect(calc.hasDrinkFirst).toBe(true);
    expect(calculateSubtotalCents(calc.items)).toBe(9250);

    const burgerDrinkFirst = CreateTableOrderSchema.parse({
      tableNumber: 1,
      items: [{ productId: 'l-bacon', quantity: 1, serveDrinkFirst: true }]
    });
    expect(() => recalcServerPrice(burgerDrinkFirst)).toThrow('BEBIDA_ANTES_INVALIDO');

    const drinkAddition = CreateTableOrderSchema.parse({
      tableNumber: 1,
      items: [{ productId: 'beb-agua-sem', quantity: 1, additions: [{ additionId: 'add-bacon', quantity: 1 }] }]
    });
    expect(() => recalcServerPrice(drinkAddition)).toThrow('ACRESCIMO_INVALIDO:CATEGORIA');
  });

  it('gera JSON canônico estável independente da ordem das chaves e valida limites de mesa', () => {
    expect(canonicalJson({ b: 2, a: 1 })).toBe(canonicalJson({ a: 1, b: 2 }));
    expect(CreateTableOrderSchema.safeParse({ tableNumber: 11, items: [{ productId: 'l-misto', quantity: 1 }] }).success).toBe(false);
    expect(CreateTableOrderSchema.safeParse({ tableNumber: 0, items: [{ productId: 'l-misto', quantity: 1 }] }).success).toBe(false);
    expect(formatTableLabel(3)).toBe('Mesa 03');
    expect(formatBRL(1450)).toContain('14,50');
    expect(getStoreLiveStatus(new Date('2026-11-27T23:00:00Z')).isOpen).toBe(true);
    expect(getStoreLiveStatus(new Date('2026-11-27T15:00:00Z')).badgeText).toContain('Abre hoje');
    expect(getStoreLiveStatus(new Date('2026-11-28T03:05:00Z')).isOpen).toBe(false);
    expect(getStoreLiveStatus(new Date('2026-11-30T23:00:00Z')).isOpen).toBe(false);

    const badIng = CreateTableOrderSchema.parse({
      tableNumber: 1,
      items: [{ productId: 'l-bacon', quantity: 1, removedIngredients: ['Picanha'] }]
    });
    expect(() => recalcServerPrice(badIng)).toThrow('INGREDIENTE_INVALIDO');

    const badOpt = CreateTableOrderSchema.parse({
      tableNumber: 1,
      items: [{ productId: 'beb-refri-lata', quantity: 1, selectedOption: 'Sabor Falso' }]
    });
    expect(() => recalcServerPrice(badOpt)).toThrow('OPCAO_OBRIGATORIA');
  });
});
