import { OperatorOverviewResponse, OrderStatus, TableOrderRecord } from '../../../shared/catalog/catalog.types';

export async function checkStaffSession(): Promise<boolean> {
  const res = await fetch('/api/staff/login', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8_000)
  });
  return res.ok;
}

export async function loginStaff(pin: string): Promise<void> {
  const res = await fetch('/api/staff/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
    signal: AbortSignal.timeout(8_000)
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Falha ao autenticar operador.');
  }
}

export async function logoutStaff(): Promise<void> {
  await fetch('/api/staff/logout', { method: 'POST', signal: AbortSignal.timeout(8_000) });
}

export async function fetchOperatorOverview(): Promise<OperatorOverviewResponse> {
  const res = await fetch('/api/operator/overview', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000)
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Sessão expirada ou sem autorização.');
  }
  return data as unknown as OperatorOverviewResponse;
}

export async function updateOrderStatus(
  orderId: string,
  status: Extract<OrderStatus, 'EM_PREPARO' | 'PRONTO' | 'ENTREGUE' | 'CANCELADO'>
): Promise<TableOrderRecord> {
  const res = await fetch(`/api/operator/orders/${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
    signal: AbortSignal.timeout(10_000)
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Erro ao atualizar pedido.');
  }
  return data.order as TableOrderRecord;
}

export async function closeTableSession(tableNumber: number, sessionId: string): Promise<void> {
  const res = await fetch(`/api/operator/tables/${tableNumber}/close`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
    signal: AbortSignal.timeout(10_000)
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Não foi possível encerrar a mesa.');
  }
}
