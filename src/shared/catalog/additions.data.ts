import { AdditionItem, CondimentOption } from './catalog.types';

export const CONDIMENT_OPTIONS: CondimentOption[] = [
  { id: 'cond-ambos', label: 'Sim, aceito maionese e ketchup' },
  { id: 'cond-ketchup', label: 'Somente ketchup' },
  { id: 'cond-maionese', label: 'Somente maionese' },
  { id: 'cond-nenhum', label: 'Não, não quero maionese e ketchup' }
];

export const MONTE_BASE_ITEMS: AdditionItem[] = [
  { id: 'base-maionese', name: 'Maionese na chapa', priceInCents: 100, group: 'base_monte' },
  { id: 'base-batata', name: 'Batata Palha', priceInCents: 100, group: 'base_monte' }
];

export const ADDITIONS_DATA: AdditionItem[] = [
  { id: 'add-bacon', name: 'Bacon', priceInCents: 700, group: 'acrescimo' },
  { id: 'add-meio-bacon', name: 'Meio Acréscimo Bacon', priceInCents: 350, group: 'acrescimo' },
  { id: 'add-bife', name: 'Bife', priceInCents: 700, group: 'acrescimo' },
  { id: 'add-frango', name: 'Frango', priceInCents: 700, group: 'acrescimo' },
  { id: 'add-meio-frango', name: 'Meio Acréscimo Frango', priceInCents: 350, group: 'acrescimo' },
  { id: 'add-lombo', name: 'Lombo', priceInCents: 700, group: 'acrescimo' },
  { id: 'add-meio-lombo', name: 'Meio Acréscimo Lombo', priceInCents: 350, group: 'acrescimo' },
  { id: 'add-mussarela', name: 'Mussarela', priceInCents: 200, group: 'acrescimo' },
  { id: 'add-ovo', name: 'Ovo', priceInCents: 200, group: 'acrescimo' },
  { id: 'add-presunto', name: 'Presunto', priceInCents: 150, group: 'acrescimo' },
  { id: 'add-tomate', name: 'Tomate', priceInCents: 150, group: 'acrescimo' },
  { id: 'add-milho', name: 'Milho', priceInCents: 150, group: 'acrescimo' },
  { id: 'add-abacaxi', name: 'Abacaxi', priceInCents: 100, group: 'acrescimo' },
  { id: 'add-cebola-roxa', name: 'Cebola Roxa', priceInCents: 100, group: 'acrescimo' },
  { id: 'add-cebola-branca', name: 'Cebola Branca', priceInCents: 100, group: 'acrescimo' },
  { id: 'add-sache-maionese', name: 'Sachê de Maionese', priceInCents: 100, group: 'acrescimo' }
];

export const ALL_ADDITIONS_MAP = new Map<string, AdditionItem>(
  [...MONTE_BASE_ITEMS, ...ADDITIONS_DATA].map(item => [item.id, item])
);
