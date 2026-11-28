import { mapOrderRow, PRIVATE_JSON_HEADERS, requireStaffAuth, TableOrderRow } from '../../_auth';
import { PagesHandler } from '../../_types';
import { TableOrderRecord, TablePanelSummary } from '../../../src/shared/catalog/catalog.types';
import { TOTAL_TABLES } from '../../../src/shared/catalog/store.config';

interface TableRow {
  table_number: number;
  active_session_id: string | null;
  opened_at: string | null;
}

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const denied = await requireStaffAuth(request, env);
  if (denied) return denied;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const tablesRes = await env.DB.prepare(
    'SELECT table_number, active_session_id, opened_at FROM restaurant_tables ORDER BY table_number ASC'
  ).all<TableRow>();

  const ordersRes = await env.DB.prepare(
    `SELECT id, order_code, table_number, session_id, customer_name, items_json,
            total_cents, has_drink_first, status, created_at, kitchen_accepted_at,
            ready_at, delivered_at, paid_at
     FROM table_orders
     ORDER BY created_at DESC
     LIMIT 250`
  ).all<TableOrderRow>();

  const allOrders: TableOrderRecord[] = (ordersRes.results || []).map(mapOrderRow);
  const tableRows = new Map((tablesRes.results || []).map(t => [t.table_number, t]));

  const tables: TablePanelSummary[] = [];
  for (let n = 1; n <= TOTAL_TABLES; n++) {
    const meta = tableRows.get(n);
    const activeSessionId = meta?.active_session_id || null;
    const sessionOrders = activeSessionId
      ? allOrders.filter(o => o.tableNumber === n && o.sessionId === activeSessionId && o.status !== 'CANCELADO')
      : [];
    const totalCents = sessionOrders.reduce((acc, o) => acc + o.totalCents, 0);
    tables.push({
      tableNumber: n,
      sessionId: activeSessionId,
      openedAt: meta?.opened_at || null,
      totalCents,
      orders: sessionOrders
    });
  }

  const kitchenQueue = allOrders
    .filter(o => o.status === 'AGUARDANDO_COZINHA' || o.status === 'EM_PREPARO' || o.status === 'PRONTO')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return new Response(JSON.stringify({
    tables,
    kitchenQueue,
    allOrders,
    serverNow: new Date().toISOString()
  }), { status: 200, headers: PRIVATE_JSON_HEADERS });
};
