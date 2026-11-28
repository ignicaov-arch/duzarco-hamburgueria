import { z } from 'zod';
import { PRIVATE_JSON_HEADERS, requireStaffAuth } from '../../../../_auth';
import { PagesHandler } from '../../../../_types';
import { TOTAL_TABLES } from '../../../../../src/shared/catalog/store.config';

const CloseTableSchema = z.object({
  sessionId: z.string().trim().min(8).max(80)
}).strict();

export const onRequestPost: PagesHandler = async ({ request, env, params }) => {
  const denied = await requireStaffAuth(request, env);
  if (denied) return denied;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const tableNumber = Number(params.num);
  if (!Number.isInteger(tableNumber) || tableNumber < 1 || tableNumber > TOTAL_TABLES) {
    return new Response(JSON.stringify({ error: 'Mesa inválida.' }), {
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

  const parsed = CloseTableSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'Sessão da mesa inválida.' }), {
      status: 400,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const nowIso = new Date().toISOString();
  const closed = await env.DB.prepare(
    `UPDATE restaurant_tables
     SET active_session_id = NULL, opened_at = NULL, version = version + 1, updated_at = ?
     WHERE table_number = ? AND active_session_id = ?
     RETURNING version`
  ).bind(nowIso, tableNumber, parsed.data.sessionId).first<{ version: number }>();

  if (!closed) {
    return new Response(JSON.stringify({ error: 'Esta mesa já foi fechada ou atualizada.' }), {
      status: 409,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  await env.DB.prepare(
    `UPDATE table_orders
     SET status = 'PAGO', paid_at = ?
     WHERE table_number = ? AND session_id = ? AND status != 'CANCELADO'`
  ).bind(nowIso, tableNumber, parsed.data.sessionId).run();

  return new Response(JSON.stringify({
    ok: true,
    tableNumber,
    closedSessionId: parsed.data.sessionId,
    paidAt: nowIso
  }), { status: 200, headers: PRIVATE_JSON_HEADERS });
};
