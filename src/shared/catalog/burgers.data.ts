import { BURGERS_SPECIALS_DATA } from './burgers.specials.data';
import { MenuItem } from './catalog.types';

const BURGERS_TRADITIONAL_DATA: MenuItem[] = [
  {
    id: 'l-misto',
    name: 'Misto',
    category: 'lanches',
    priceInCents: 1450,
    description: 'Pão, duas fatias de presunto, duas fatias de mussarela, maionese e batata.',
    image: '/images/menu/misto.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Presunto (2 fatias)', 'Mussarela (2 fatias)', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-bauru',
    name: 'X Bauru',
    category: 'lanches',
    priceInCents: 1500,
    description: 'Pão, tomate, ovo, presunto, maionese e batata.',
    image: '/images/menu/x-bauru.jpg',
    badge: 'Novo no App',
    requiresCondiments: true,
    defaultIngredients: ['Tomate', 'Ovo', 'Presunto', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-hamburguer',
    name: 'Hamburguer',
    category: 'lanches',
    priceInCents: 1850,
    description: 'Pão, bife, tomate, maionese e batata.',
    image: '/images/menu/hamburguer.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Tomate', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-xburguer',
    name: 'X Burguer',
    category: 'lanches',
    priceInCents: 1950,
    description: 'Pão, bife, mussarela, tomate, maionese e batata.',
    image: '/images/menu/x-burguer.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Mussarela', 'Tomate', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-americano',
    name: 'X Americano',
    category: 'lanches',
    priceInCents: 1950,
    description: 'Pão, tomate, milho, dois ovos, presunto, mussarela, maionese e batata.',
    image: '/images/menu/x-americano.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Tomate', 'Milho', 'Dois ovos', 'Presunto', 'Mussarela', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-egg',
    name: 'X Egg',
    category: 'lanches',
    priceInCents: 2200,
    description: 'Pão, bife, tomate, ovo, mussarela, maionese e batata.',
    image: '/images/menu/x-egg.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Tomate', 'Ovo', 'Mussarela', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-burguer-esp',
    name: 'X Burguer Especial',
    category: 'lanches',
    priceInCents: 2200,
    description: 'Pão, bife, tomate, milho, presunto, ovo, maionese e batata.',
    image: '/images/menu/x-burguer-especial.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Tomate', 'Milho', 'Presunto', 'Ovo', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-especial',
    name: 'X Especial',
    category: 'lanches',
    priceInCents: 2200,
    description: 'Pão, bife, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-especial.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  },
  {
    id: 'l-especial-egg',
    name: 'X Especial Egg',
    category: 'lanches',
    priceInCents: 2300,
    description: 'Pão, bife, presunto, mussarela, ovo, tomate, milho, maionese e batata.',
    image: '/images/menu/x-especial-egg.jpg',
    requiresCondiments: true,
    defaultIngredients: ['Bife', 'Presunto', 'Mussarela', 'Ovo', 'Tomate', 'Milho', 'Maionese', 'Batata palha']
  }
];

export const BURGERS_DATA: MenuItem[] = [...BURGERS_SPECIALS_DATA, ...BURGERS_TRADITIONAL_DATA];
