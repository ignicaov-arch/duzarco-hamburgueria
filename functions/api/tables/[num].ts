import { mapOrderRow, PRIVATE_JSON_HEADERS, TableOrderRow } from '../../_auth';
import { PagesHandler } from '../../_types';
import { TOTAL_TABLES } from '../../../src/shared/catalog/store.config';

export const onRequestGet: PagesHandler = async ({ env, params }) => {
  const tableNumber = Number(params.num);
  if (!Number.isInteger(tableNumber) || tableNumber < 1 || tableNumber > TOTAL_TABLES) {
    return new Response(JSON.stringify({ error: 'Mesa inválida. Informe de 1 a 10.' }), {
      status: 400,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const serverNow = new Date().toISOString();
  const tableRow = await env.DB.prepare(
    'SELECT active_session_id FROM restaurant_tables WHERE table_number = ?'
  ).bind(tableNumber).first<{ active_session_id: string | null }>();

  if (!tableRow?.active_session_id) {
    return new Response(JSON.stringify({
      tableNumber,
      sessionOpen: false,
      sessionId: null,
      totalCents: 0,
      orders: [],
      serverNow
    }), { status: 200, headers: PRIVATE_JSON_HEADERS });
  }

  const rowsRes = await env.DB.prepare(
    `SELECT id, order_code, table_number, session_id, customer_name, items_json,
            total_cents, has_drink_first, status, created_at, kitchen_accepted_at,
            ready_at, delivered_at, paid_at
     FROM table_orders
     WHERE table_number = ? AND session_id = ? AND status != 'CANCELADO'
     ORDER BY created_at DESC`
  ).bind(tableNumber, tableRow.active_session_id).all<TableOrderRow>();

  const orders = (rowsRes.results || []).map(mapOrderRow);
  const totalCents = orders.reduce((acc, o) => acc + o.totalCents, 0);

  return new Response(JSON.stringify({
    tableNumber,
    sessionOpen: true,
    sessionId: tableRow.active_session_id,
    totalCents,
    orders,
    serverNow
  }), { status: 200, headers: PRIVATE_JSON_HEADERS });
};
