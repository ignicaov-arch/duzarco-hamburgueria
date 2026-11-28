import { CartItem, CreatedOrderReceipt, OrderCustomerInfo } from '../../../shared/catalog/catalog.types';

export interface OrderLookupResponse {
  orderCode: string;
  orderType: string;
  neighborhood: string | null;
  paymentMethod: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  items: CartItem[];
  status: string;
  createdAt: string;
}

export async function submitOrderToServer(
  items: CartItem[],
  customer: OrderCustomerInfo,
  idempotencyKey: string
): Promise<CreatedOrderReceipt> {
  const payload = {
    items: items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      selectedOption: item.selectedOption,
      condimentChoice: item.condimentChoice,
      removedIngredients: item.removedIngredients,
      additions: item.additions.map(a => ({ additionId: a.additionId, quantity: a.quantity })),
      notes: item.notes
    })),
    customer
  };

  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000)
  });

  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Não foi possível enviar o pedido.');
  }

  return {
    orderCode: String(data.orderCode),
    status: String(data.status || 'RECEBIDO'),
    totalCents: Number(data.totalCents),
    subtotalCents: Number(data.subtotalCents),
    deliveryFeeCents: Number(data.deliveryFeeCents || 0),
    createdAt: String(data.createdAt || new Date().toISOString()),
    items: (Array.isArray(data.items) ? data.items : items) as CartItem[],
    customer
  };
}

export async function lookupOrderByCode(code: string, last4: string): Promise<OrderLookupResponse> {
  const cleanCode = encodeURIComponent(code.trim().toUpperCase());
  const cleanLast4 = encodeURIComponent(last4.replace(/\D/g, ''));
  const res = await fetch(`/api/orders/${cleanCode}?last4=${cleanLast4}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000)
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Pedido não encontrado.');
  }
  return data as unknown as OrderLookupResponse;
}
