export type CategoryId = 'lanches' | 'bebidas' | 'sucos';

export type OrderStatus =
  | 'AGUARDANDO_COZINHA'
  | 'EM_PREPARO'
  | 'PRONTO'
  | 'ENTREGUE'
  | 'PAGO'
  | 'CANCELADO';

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
  serveDrinkFirst: boolean;
  removedIngredients: string[];
  additions: SelectedAddition[];
  notes: string;
  unitPriceInCents: number;
  totalPriceInCents: number;
}

export interface TableOrderRecord {
  id: string;
  orderCode: string;
  tableNumber: number;
  sessionId: string;
  customerName: string;
  items: CartItem[];
  totalCents: number;
  hasDrinkFirst: boolean;
  status: OrderStatus;
  createdAt: string;
  kitchenAcceptedAt: string | null;
  readyAt: string | null;
  deliveredAt: string | null;
  paidAt: string | null;
}

export interface TableSessionResponse {
  tableNumber: number;
  sessionOpen: boolean;
  sessionId: string | null;
  totalCents: number;
  orders: TableOrderRecord[];
  serverNow: string;
}

export interface TablePanelSummary {
  tableNumber: number;
  sessionId: string | null;
  openedAt: string | null;
  totalCents: number;
  orders: TableOrderRecord[];
}

export interface OperatorOverviewResponse {
  tables: TablePanelSummary[];
  kitchenQueue: TableOrderRecord[];
  allOrders: TableOrderRecord[];
  serverNow: string;
}
