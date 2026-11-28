import { BURGERS_COL2_DATA } from './burgers.specials.data';
import { MenuItem } from './catalog.types';

const BURGERS_COL1_DATA: MenuItem[] = [
  {
    id: 'l-misto',
    name: 'Misto',
    category: 'lanches',
    priceInCents: 1450,
    description: 'Pão, duas fatias de presunto, duas fatias de mussarela, maionese e batata.',
    image: '/images/menu/misto.jpg',
    defaultIngredients: ['Presunto (2 fatias)', 'Mussarela (2 fatias)', 'Maionese', 'Batata']
  },
  {
    id: 'l-hamburguer',
    name: 'Hamburguer',
    category: 'lanches',
    priceInCents: 1850,
    description: 'Pão, bife, tomate, maionese e batata.',
    image: '/images/menu/hamburguer.jpg',
    defaultIngredients: ['Bife', 'Tomate', 'Maionese', 'Batata']
  },
  {
    id: 'l-xburguer',
    name: 'X Burguer',
    category: 'lanches',
    priceInCents: 1950,
    description: 'Pão, bife, mussarela, tomate, maionese e batata.',
    image: '/images/menu/x-burguer.jpg',
    defaultIngredients: ['Bife', 'Mussarela', 'Tomate', 'Maionese', 'Batata']
  },
  {
    id: 'l-salada',
    name: 'X Salada',
    category: 'lanches',
    priceInCents: 2050,
    description: 'Pão, bife, mussarela, tomate, milho, alface, maionese e batata.',
    image: '/images/menu/x-salada.jpg',
    defaultIngredients: ['Bife', 'Mussarela', 'Tomate', 'Milho', 'Alface', 'Maionese', 'Batata']
  },
  {
    id: 'l-bauru',
    name: 'X Bauru',
    category: 'lanches',
    priceInCents: 1500,
    description: 'Pão, tomate, ovo, presunto, maionese e batata.',
    image: '/images/menu/x-bauru.jpg',
    defaultIngredients: ['Tomate', 'Ovo', 'Presunto', 'Maionese', 'Batata']
  },
  {
    id: 'l-americano',
    name: 'X Americano',
    category: 'lanches',
    priceInCents: 1950,
    description: 'Pão, tomate, milho, dois ovos, presunto, mussarela, maionese e batata.',
    image: '/images/menu/x-americano.jpg',
    defaultIngredients: ['Tomate', 'Milho', 'Dois ovos', 'Presunto', 'Mussarela', 'Maionese', 'Batata']
  },
  {
    id: 'l-egg',
    name: 'X Egg',
    category: 'lanches',
    priceInCents: 2200,
    description: 'Pão, bife, tomate, ovo, mussarela, maionese e batata.',
    image: '/images/menu/x-egg.jpg',
    defaultIngredients: ['Bife', 'Tomate', 'Ovo', 'Mussarela', 'Maionese', 'Batata']
  },
  {
    id: 'l-burguer-esp',
    name: 'X Burguer Especial',
    category: 'lanches',
    priceInCents: 2200,
    description: 'Pão, bife, tomate, milho, presunto, ovo, maionese e batata.',
    image: '/images/menu/x-burguer-especial.jpg',
    defaultIngredients: ['Bife', 'Tomate', 'Milho', 'Presunto', 'Ovo', 'Maionese', 'Batata']
  },
  {
    id: 'l-especial',
    name: 'X Especial',
    category: 'lanches',
    priceInCents: 2200,
    description: 'Pão, bife, presunto, mussarela, tomate, milho, maionese e batata.',
    image: '/images/menu/x-especial.jpg',
    defaultIngredients: ['Bife', 'Presunto', 'Mussarela', 'Tomate', 'Milho', 'Maionese', 'Batata']
  },
  {
    id: 'l-especial-egg',
    name: 'X Especial egg',
    category: 'lanches',
    priceInCents: 2300,
    description: 'Pão, bife, presunto, mussarela, ovo, tomate, milho, maionese e batata.',
    image: '/images/menu/x-especial-egg.jpg',
    defaultIngredients: ['Bife', 'Presunto', 'Mussarela', 'Ovo', 'Tomate', 'Milho', 'Maionese', 'Batata']
  }
];

export const BURGERS_DATA: MenuItem[] = [...BURGERS_COL1_DATA, ...BURGERS_COL2_DATA];
