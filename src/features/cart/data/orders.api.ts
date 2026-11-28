import { CartItem, TableOrderRecord, TableSessionResponse } from '../../../shared/catalog/catalog.types';

export async function submitTableOrder(
  tableNumber: number,
  customerName: string,
  items: CartItem[],
  idempotencyKey: string
): Promise<TableOrderRecord> {
  const payload = {
    tableNumber,
    customerName: customerName.trim(),
    items: items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      selectedOption: item.selectedOption,
      serveDrinkFirst: item.serveDrinkFirst,
      removedIngredients: item.removedIngredients,
      additions: item.additions.map(a => ({ additionId: a.additionId, quantity: a.quantity })),
      notes: item.notes
    }))
  };

  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12_000)
  });

  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Não foi possível enviar o pedido para a cozinha.');
  }
  return data as unknown as TableOrderRecord;
}

export async function fetchTableSession(tableNumber: number): Promise<TableSessionResponse> {
  const res = await fetch(`/api/tables/${tableNumber}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000)
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Erro ao consultar pedidos da mesa.');
  }
  return data as unknown as TableSessionResponse;
}
