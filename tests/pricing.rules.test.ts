import { describe, expect, it } from 'vitest';
import { BURGERS_DATA } from '../src/shared/catalog/burgers.data';
import { DRINKS_DATA, JUICES_DATA } from '../src/shared/catalog/drinks.data';
import {
  calculateSubtotalCents,
  CreateOrderSchema,
  formatBRL,
  recalcServerPrice
} from '../src/shared/catalog/pricing.rules';
import { getStoreLiveStatus } from '../src/shared/catalog/store.config';

const validCustomerPickup = {
  name: 'Carlos Eduardo',
  phone: '(37) 99999-0000',
  orderType: 'retirada' as const,
  paymentMethod: 'pix' as const,
  consentAccepted: true as const
};

describe('Catálogo Oficial & Motor Zero-Trust em Centavos', () => {
  it('contém os 19 lanches + Monte seu Lanche, 12 bebidas e 8 sucos naturais das fotos', () => {
    const lanches = BURGERS_DATA.filter(i => i.category === 'lanches');
    const monte = BURGERS_DATA.filter(i => i.category === 'monte');
    expect(lanches).toHaveLength(19);
    expect(monte).toHaveLength(1);
    expect(DRINKS_DATA).toHaveLength(12);
    expect(JUICES_DATA).toHaveLength(8);
    expect(lanches.find(i => i.id === 'l-bauru')?.priceInCents).toBe(1500);
    expect(lanches.find(i => i.id === 'l-duzarco')?.priceInCents).toBe(3600);
  });

  it('recalcula preço no servidor ignorando tentativas de fraude no payload', () => {
    const valid = CreateOrderSchema.parse({
      items: [{
        productId: 'l-duzarco',
        quantity: 2,
        condimentChoice: 'Sim, aceito maionese e ketchup',
        removedIngredients: ['Milho'],
        additions: [{ additionId: 'add-bacon', quantity: 1 }],
        notes: 'Sem cebola extra'
      }],
      customer: {
        ...validCustomerPickup,
        orderType: 'delivery',
        address: { street: 'Av. José Rodrigues', number: '427', neighborhood: 'Santo Antônio' }
      }
    });
    const calc = recalcServerPrice(valid);
    expect(calc.totalCents).toBe(8600);
    expect(calculateSubtotalCents(calc.items)).toBe(8600);

    const tampered = CreateOrderSchema.safeParse({
      items: [{ productId: 'l-duzarco', quantity: 1, priceInCents: 1 }],
      customer: validCustomerPickup
    });
    expect(tampered.success).toBe(false);
  });

  it('valida regras de delivery mínimo, bairro atendido, troco e Monte seu Lanche', () => {
    const lowDelivery = CreateOrderSchema.parse({
      items: [{ productId: 'l-misto', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: {
        ...validCustomerPickup,
        orderType: 'delivery',
        address: { street: 'Rua A', number: '10', neighborhood: 'Centro' }
      }
    });
    expect(() => recalcServerPrice(lowDelivery)).toThrow('PEDIDO_MINIMO_DELIVERY');

    const badNeighborhood = CreateOrderSchema.parse({
      items: [{ productId: 'l-tudo', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: {
        ...validCustomerPickup,
        orderType: 'delivery',
        address: { street: 'Rua A', number: '10', neighborhood: 'Bairro Inexistente' }
      }
    });
    expect(() => recalcServerPrice(badNeighborhood)).toThrow('ENDERECO_BAIRRO_INVALIDO');

    const badChange = CreateOrderSchema.parse({
      items: [{ productId: 'l-tudo', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: { ...validCustomerPickup, paymentMethod: 'dinheiro', changeForInCents: 1000 }
    });
    expect(() => recalcServerPrice(badChange)).toThrow('TROCO_MENOR_QUE_TOTAL');

    const emptyMonte = CreateOrderSchema.parse({
      items: [{ productId: 'l-monte-seu', quantity: 1, condimentChoice: 'Somente maionese', additions: [] }],
      customer: validCustomerPickup
    });
    expect(() => recalcServerPrice(emptyMonte)).toThrow('MONTE_SEU_LANCHE_VAZIO');

    const validMonte = CreateOrderSchema.parse({
      items: [{
        productId: 'l-monte-seu',
        quantity: 1,
        condimentChoice: 'Somente maionese',
        additions: [{ additionId: 'base-batata', quantity: 1 }, { additionId: 'add-bife', quantity: 1 }]
      }],
      customer: validCustomerPickup
    });
    expect(recalcServerPrice(validMonte).totalCents).toBe(1000);
  });

  it('rejeita produto inexistente, opção ausente, condimento inválido e acréscimo falso', () => {
    expect(() => recalcServerPrice(CreateOrderSchema.parse({
      items: [{ productId: 'nao-existe', quantity: 1 }],
      customer: validCustomerPickup
    }))).toThrow('PRODUTO_INEXISTENTE');

    expect(() => recalcServerPrice(CreateOrderSchema.parse({
      items: [{ productId: 'beb-refri-lata', quantity: 1, selectedOption: 'Sabor Inventado' }],
      customer: validCustomerPickup
    }))).toThrow('OPCAO_OBRIGATORIA');

    expect(() => recalcServerPrice(CreateOrderSchema.parse({
      items: [{ productId: 'l-bacon', quantity: 1, condimentChoice: 'Invalido' }],
      customer: validCustomerPickup
    }))).toThrow('CONDIMENTO_OBRIGATORIO');

    expect(() => recalcServerPrice(CreateOrderSchema.parse({
      items: [{ productId: 'l-bacon', quantity: 1, condimentChoice: 'Somente ketchup', additions: [{ additionId: 'fake', quantity: 1 }] }],
      customer: validCustomerPickup
    }))).toThrow('ACRESCIMO_INVALIDO');
  });

  it('formata valores em BRL e calcula status aberto/fechado corretamente em America/Sao_Paulo', () => {
    expect(formatBRL(3600)).toContain('36,00');
    expect(getStoreLiveStatus(new Date('2026-11-27T23:00:00Z')).isOpen).toBe(true);
    expect(getStoreLiveStatus(new Date('2026-11-27T15:00:00Z')).badgeText).toContain('Abre hoje');
    expect(getStoreLiveStatus(new Date('2026-11-28T03:05:00Z')).isOpen).toBe(false);
    expect(getStoreLiveStatus(new Date('2026-11-30T23:00:00Z')).isOpen).toBe(false);
  });
});
