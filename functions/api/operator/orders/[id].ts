import { z } from 'zod';
import { mapOrderRow, PRIVATE_JSON_HEADERS, requireStaffAuth, TableOrderRow } from '../../../_auth';
import { PagesHandler } from '../../../_types';

const UpdateStatusSchema = z.object({
  status: z.enum(['EM_PREPARO', 'PRONTO', 'ENTREGUE', 'CANCELADO'])
}).strict();

export const onRequestPatch: PagesHandler = async ({ request, env, params }) => {
  const denied = await requireStaffAuth(request, env);
  if (denied) return denied;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const orderId = String(params.id || '').trim();
  if (!orderId || orderId.length > 64) {
    return new Response(JSON.stringify({ error: 'ID do pedido inválido.' }), {
      status: 400,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400, headers: PRIVATE_JSON_HEADERS });
  }

  const parsed = UpdateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'Status inválido.' }), {
      status: 400,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const nextStatus = parsed.data.status;
  const nowIso = new Date().toISOString();

  const updated = await env.DB.prepare(
    `UPDATE table_orders
     SET status = ?,
         kitchen_accepted_at = CASE WHEN ? = 'EM_PREPARO' AND kitchen_accepted_at IS NULL THEN ? ELSE kitchen_accepted_at END,
         ready_at = CASE WHEN ? = 'PRONTO' AND ready_at IS NULL THEN ? ELSE ready_at END,
         delivered_at = CASE WHEN ? = 'ENTREGUE' AND delivered_at IS NULL THEN ? ELSE delivered_at END
     WHERE id = ? AND status != 'PAGO'
     RETURNING id, order_code, table_number, session_id, customer_name, items_json,
               total_cents, has_drink_first, status, created_at, kitchen_accepted_at,
               ready_at, delivered_at, paid_at`
  ).bind(
    nextStatus,
    nextStatus, nowIso,
    nextStatus, nowIso,
    nextStatus, nowIso,
    orderId
  ).first<TableOrderRow>();

  if (!updated) {
    return new Response(JSON.stringify({ error: 'Pedido não encontrado ou já encerrado como pago.' }), {
      status: 404,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  return new Response(JSON.stringify({ order: mapOrderRow(updated) }), {
    status: 200,
    headers: PRIVATE_JSON_HEADERS
  });
};
