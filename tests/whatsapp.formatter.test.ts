import { describe, expect, it } from 'vitest';
import { buildOrderWhatsAppLink, buildOrderWhatsAppText } from '../src/features/cart/domain/whatsapp.formatter';
import { CartItem, OrderCustomerInfo } from '../src/shared/catalog/catalog.types';

describe('Formatador de Pedido WhatsApp', () => {
  it('formata mensagem completa com delivery, bairro, complemento, referência, troco e acréscimos', () => {
    const items: CartItem[] = [{
      cartItemId: '1',
      productId: 'l-duzarco',
      productName: "X Du'zarco",
      category: 'lanches',
      image: '/images/menu/x-duzarco.jpg',
      quantity: 1,
      condimentChoice: 'Somente maionese',
      removedIngredients: ['Milho'],
      additions: [{ additionId: 'add-bacon', name: 'Bacon', priceInCents: 700, quantity: 1 }],
      notes: 'Caprichar na batata',
      unitPriceInCents: 4300,
      totalPriceInCents: 4300
    }];

    const customer: OrderCustomerInfo = {
      name: 'Pedro Henrique',
      phone: '(37) 99999-1111',
      orderType: 'delivery',
      address: {
        street: 'Av. Brasil',
        number: '120',
        neighborhood: 'Centro',
        complement: 'Casa B',
        reference: 'Perto da praça'
      },
      paymentMethod: 'dinheiro',
      changeForInCents: 5000,
      consentAccepted: true
    };

    const text = buildOrderWhatsAppText('DZ-4242', items, customer, 4300);
    expect(text).toContain('DZ-4242');
    expect(text).toContain("X Du'zarco");
    expect(text).toContain('Casa B');
    expect(text).toContain('Perto da praça');
    expect(text).toContain('Somente maionese');
    expect(text).toContain('Sem: Milho');
    expect(text).toContain('1x Bacon');
    expect(text).toContain('7,00');

    const url = buildOrderWhatsAppLink('DZ-4242', items, customer, 4300);
    expect(url.startsWith('https://wa.me/5537998634091?text=')).toBe(true);
  });

  it('formata retirada no balcão com bebida e PIX sem complementos opcionais', () => {
    const items: CartItem[] = [{
      cartItemId: '2',
      productId: 'beb-refri-lata',
      productName: 'Refrigerante Lata 350ml',
      category: 'bebidas',
      image: '/images/menu/refri-lata.jpg',
      quantity: 2,
      selectedOption: 'Coca-Cola Zero',
      removedIngredients: [],
      additions: [],
      notes: '',
      unitPriceInCents: 650,
      totalPriceInCents: 1300
    }];
    const customer: OrderCustomerInfo = {
      name: 'Mariana',
      phone: '(37) 98888-7777',
      orderType: 'retirada',
      paymentMethod: 'pix',
      consentAccepted: true
    };
    const text = buildOrderWhatsAppText('DZ-1001', items, customer, 1300);
    expect(text).toContain('Retirada no Balcão');
    expect(text).toContain('Coca-Cola Zero');
    expect(text).toContain('PIX');
  });
});
