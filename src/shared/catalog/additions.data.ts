import { AdditionItem } from './catalog.types';

export const ADDITIONS_DATA: AdditionItem[] = [
  { id: 'add-tomate', name: 'Tomate', priceInCents: 150 },
  { id: 'add-milho', name: 'Milho', priceInCents: 150 },
  { id: 'add-ovo', name: 'Ovo', priceInCents: 200 },
  { id: 'add-abacaxi', name: 'Abacaxi', priceInCents: 100 },
  { id: 'add-presunto', name: 'Presunto', priceInCents: 150 },
  { id: 'add-mussarela', name: 'Mussarela', priceInCents: 200 },
  { id: 'add-bacon', name: 'Bacon', priceInCents: 700 },
  { id: 'add-frango', name: 'Frango', priceInCents: 700 },
  { id: 'add-lombo', name: 'Lombo', priceInCents: 700 },
  { id: 'add-bife', name: 'Bife', priceInCents: 700 },
  { id: 'add-cebola', name: 'Cebola roxa/branca', priceInCents: 100 },
  { id: 'add-sache-maionese', name: 'Sachê de maionese', priceInCents: 100 }
];

export const ALL_ADDITIONS_MAP = new Map<string, AdditionItem>(
  ADDITIONS_DATA.map(item => [item.id, item])
);
