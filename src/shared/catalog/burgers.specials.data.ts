import { MenuItem } from './catalog.types';

export const BURGERS_SPECIALS_DATA: MenuItem[] = [
  {
    id: 'l-duzarco',
    name: "X Du'zarco",
    category: 'lanches',
    priceInCents: 3600,
    description: 'Pão, dois bifes, bacon, frango, dois ovos, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-duzarco.jpg',
    badge: 'Campeão da Casa',
    isPopular: true,
    requiresCondiments: true,
    defaultIngredients: ['Dois bifes', 'Bacon', 'Frango', 'Dois ovos', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-tudo',
    name: 'X Tudo',
    category: 'lanches',
    priceInCents: 3200,
    description: 'Pão, bife, bacon, frango, ovo, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-tudo.jpg',
    badge: 'Favorito',
    isPopular: true,
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Bacon', 'Frango', 'Ovo', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-franbacon',
    name: 'X Franbacon',
    category: 'lanches',
    priceInCents: 3000,
    description: 'Pão, frango, bacon, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-franbacon.jpg',
    badge: 'Frango + Bacon',
    isPopular: true,
    requiresCondiments: true,
    defaultIngredients: ['Frango', 'Bacon', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-bacon',
    name: 'X Bacon',
    category: 'lanches',
    priceInCents: 2550,
    description: 'Pão, bife, bacon, mussarela, tomate, maionese e batata.',
    image: '/images/menu/x-bacon.jpg',
    badge: 'Mais Pedido',
    isPopular: true,
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Bacon', 'Mussarela', 'Tomate', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-kanguru',
    name: 'X Kanguru',
    category: 'lanches',
    priceInCents: 2550,
    description: 'Pão, dois bifes, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-kanguru.jpg',
    badge: '2 Bifes',
    isPopular: true,
    requiresCondiments: true,
    defaultIngredients: ['Dois bifes', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-salada',
    name: 'X Salada',
    category: 'lanches',
    priceInCents: 2050,
    description: 'Pão, bife, mussarela, tomate, milho, alface, maionese e batata.',
    image: '/images/menu/x-salada.jpg',
    badge: 'Clássico',
    isPopular: true,
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Mussarela', 'Tomate', 'Milho', 'Alface', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-frango',
    name: 'X Frango',
    category: 'lanches',
    priceInCents: 2550,
    description: 'Pão, frango, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-frango.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Frango', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-egg-bacon',
    name: 'X Egg Bacon',
    category: 'lanches',
    priceInCents: 2650,
    description: 'Pão, bife, bacon, ovo, mussarela, tomate, maionese e batata.',
    image: '/images/menu/x-egg-bacon.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Bacon', 'Ovo', 'Mussarela', 'Tomate', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-lacador',
    name: 'X Laçador',
    category: 'lanches',
    priceInCents: 2650,
    description: 'Pão, bife, bacon, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-lacador.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Bacon', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-lombo',
    name: 'X Lombo',
    category: 'lanches',
    priceInCents: 2650,
    description: 'Pão, lombo, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-lombo.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Lombo', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-monte-seu',
    name: 'Monte seu Lanche',
    category: 'monte',
    priceInCents: 200,
    description: 'Pão de Lanche Tradicional na chapa (R$ 2,00) + carnes, queijos e ingredientes à sua escolha.',
    image: '/images/menu/monte-seu-lanche.jpg',
    badge: 'Do Seu Jeito',
    isCustomBuilder: true,
    requiresCondiments: true
  }
];
