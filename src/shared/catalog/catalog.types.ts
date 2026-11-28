export type CategoryId = 'lanches' | 'monte' | 'bebidas' | 'sucos';

export interface AdditionItem {
  id: string;
  name: string;
  priceInCents: number;
  group: 'acrescimo' | 'base_monte';
}

export interface CondimentOption {
  id: string;
  label: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  priceInCents: number;
  description: string;
  image: string;
  badge?: string;
  isPopular?: boolean;
  isCustomBuilder?: boolean;
  requiresCondiments?: boolean;
  defaultIngredients?: string[];
  options?: string[];
}

export interface SelectedAddition {
  additionId: string;
  name: string;
  priceInCents: number;
  quantity: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  category: CategoryId;
  image: string;
  quantity: number;
  selectedOption?: string;
  condimentChoice?: string;
  removedIngredients: string[];
  additions: SelectedAddition[];
  notes: string;
  unitPriceInCents: number;
  totalPriceInCents: number;
}

export type OrderType = 'delivery' | 'retirada';
export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro';

export interface OrderAddress {
  street: string;
  number: string;
  neighborhood: string;
  complement?: string;
  reference?: string;
}

export interface OrderCustomerInfo {
  name: string;
  phone: string;
  orderType: OrderType;
  address?: OrderAddress;
  paymentMethod: PaymentMethod;
  changeForInCents?: number;
  consentAccepted: boolean;
}

export interface CreatedOrderReceipt {
  orderCode: string;
  status: string;
  totalCents: number;
  subtotalCents: number;
  deliveryFeeCents: number;
  createdAt: string;
  items: CartItem[];
  customer: OrderCustomerInfo;
}
