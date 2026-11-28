export type CategoryId = 'lanches' | 'bebidas' | 'sucos';

export interface AdditionItem {
  id: string;
  name: string;
  priceInCents: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  priceInCents: number;
  description: string;
  image: string;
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
