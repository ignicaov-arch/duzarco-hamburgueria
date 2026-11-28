import { MenuItem } from './catalog.types';

export const DRINKS_DATA: MenuItem[] = [
  {
    id: 'beb-refri-lata',
    name: 'Refrigerante Lata 350ml',
    category: 'bebidas',
    priceInCents: 650,
    description: 'Coca, Coca Zero, Guaraná Antarctica, Sprite ou Fanta gelada.',
    image: '/images/menu/refri-lata.jpg',
    options: ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná Antarctica', 'Sprite', 'Fanta Laranja']
  },
  {
    id: 'beb-refri-600',
    name: 'Refrigerante 600ml',
    category: 'bebidas',
    priceInCents: 850,
    description: 'Coca, Coca Zero, Sprite ou Fanta 600ml gelada.',
    image: '/images/menu/refri-600.jpg',
    options: ['Coca-Cola', 'Coca-Cola Zero', 'Sprite', 'Fanta Laranja']
  },
  {
    id: 'beb-refri-1l',
    name: 'Refrigerante 1 Litro',
    category: 'bebidas',
    priceInCents: 1000,
    description: 'Coca, Coca Zero ou Guaraná Antarctica 1 Litro.',
    image: '/images/menu/refri-1l.jpg',
    options: ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná Antarctica']
  },
  {
    id: 'beb-refri-2l',
    name: 'Refrigerante 2 Litros',
    category: 'bebidas',
    priceInCents: 1500,
    description: 'Coca, Coca Zero, Guaraná Antarctica, Sprite ou Fanta 2 Litros.',
    image: '/images/menu/refri-2l.jpg',
    options: ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná Antarctica', 'Sprite', 'Fanta Laranja']
  },
  {
    id: 'beb-agua-sem',
    name: 'Água sem Gás 500ml',
    category: 'bebidas',
    priceInCents: 300,
    description: 'Água mineral natural sem gás 500ml.',
    image: '/images/menu/agua-sem-gas.jpg'
  },
  {
    id: 'beb-agua-com',
    name: 'Água com Gás 500ml',
    category: 'bebidas',
    priceInCents: 350,
    description: 'Água mineral gaseificada 500ml.',
    image: '/images/menu/agua-com-gas.jpg'
  },
  {
    id: 'beb-delvalle-lata',
    name: 'Suco Del Valle Lata',
    category: 'bebidas',
    priceInCents: 750,
    description: 'Sabores Uva, Pêssego ou Maracujá em lata.',
    image: '/images/menu/delvalle-lata.jpg',
    options: ['Uva', 'Pêssego', 'Maracujá']
  },
  {
    id: 'beb-delvalle-1l',
    name: 'Suco Del Valle 1 Litro',
    category: 'bebidas',
    priceInCents: 1300,
    description: 'Sabores Uva, Pêssego ou Maracujá 1 Litro.',
    image: '/images/menu/delvalle-1l.jpg',
    options: ['Uva', 'Pêssego', 'Maracujá']
  },
  {
    id: 'beb-h2o',
    name: 'H2O 500ml',
    category: 'bebidas',
    priceInCents: 800,
    description: 'Bebida cítrica levemente gaseificada 500ml.',
    image: '/images/menu/h2o-500.jpg',
    options: ['Limão', 'Limoneto']
  },
  {
    id: 'beb-cerveja-latao',
    name: 'Cerveja Latão 473ml',
    category: 'bebidas',
    priceInCents: 800,
    description: 'Skol, Brahma ou Antarctica Boa bem gelada.',
    image: '/images/menu/cerveja-latao.jpg',
    options: ['Skol', 'Brahma', 'Antarctica Boa']
  },
  {
    id: 'beb-cerveja-trad',
    name: 'Cerveja Garrafa 600ml',
    category: 'bebidas',
    priceInCents: 1200,
    description: 'Skol, Brahma ou Antarctica Boa garrafa 600ml.',
    image: '/images/menu/cerveja-trad.jpg',
    options: ['Skol', 'Brahma', 'Antarctica Boa']
  },
  {
    id: 'beb-cerveja-prem',
    name: 'Cerveja Garrafa Premium 600ml',
    category: 'bebidas',
    priceInCents: 1600,
    description: 'Antarctica Original, Heineken ou Budweiser 600ml.',
    image: '/images/menu/cerveja-prem.jpg',
    options: ['Antarctica Original', 'Heineken', 'Budweiser']
  }
];

export const JUICES_DATA: MenuItem[] = [
  {
    id: 'suc-abacaxi',
    name: 'Suco de Abacaxi (300ml)',
    category: 'sucos',
    priceInCents: 600,
    description: 'Suco natural copo 300ml feito na hora.',
    image: '/images/menu/sucos-naturais.jpg'
  },
  {
    id: 'suc-abacaxi-hortela',
    name: 'Suco de Abacaxi com Hortelã (300ml)',
    category: 'sucos',
    priceInCents: 600,
    description: 'Copo 300ml refrescante com folhas frescas de hortelã.',
    image: '/images/menu/sucos-naturais.jpg',
    badge: 'Refrescante'
  },
  {
    id: 'suc-limao',
    name: 'Suco de Limão (300ml)',
    category: 'sucos',
    priceInCents: 600,
    description: 'Suco natural de limão batido na hora (copo 300ml).',
    image: '/images/menu/sucos-naturais.jpg'
  },
  {
    id: 'suc-limao-leite',
    name: 'Suco de Limão com Leite (300ml)',
    category: 'sucos',
    priceInCents: 800,
    description: 'Limonada cremosa com leite no copo de 300ml.',
    image: '/images/menu/sucos-naturais.jpg'
  },
  {
    id: 'suc-morango',
    name: 'Suco de Morango (300ml)',
    category: 'sucos',
    priceInCents: 600,
    description: 'Suco natural de morango gelado no copo de 300ml.',
    image: '/images/menu/sucos-naturais.jpg'
  },
  {
    id: 'suc-morango-leite',
    name: 'Suco de Morango com Leite (300ml)',
    category: 'sucos',
    priceInCents: 800,
    description: 'Batida cremosa de morango com leite (copo 300ml).',
    image: '/images/menu/sucos-naturais.jpg',
    badge: 'Cremoso'
  },
  {
    id: 'suc-maracuja',
    name: 'Suco de Maracujá (300ml)',
    category: 'sucos',
    priceInCents: 800,
    description: 'Suco natural de maracujá puro (copo 300ml).',
    image: '/images/menu/sucos-naturais.jpg'
  },
  {
    id: 'suc-maracuja-leite',
    name: 'Suco de Maracujá com Leite (300ml)',
    category: 'sucos',
    priceInCents: 1000,
    description: 'Suco cremoso especial de maracujá com leite (copo 300ml).',
    image: '/images/menu/sucos-naturais.jpg',
    badge: 'Especial'
  }
];
