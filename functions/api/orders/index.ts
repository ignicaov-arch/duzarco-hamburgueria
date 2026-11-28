import { canonicalJson, CreateTableOrderSchema, recalcServerPrice } from '../../../src/shared/catalog/pricing.rules';
import { PRIVATE_JSON_HEADERS, sha256Hex } from '../../_auth';
import { PagesHandler } from '../../_types';

interface IdemRow {
  request_hash: string;
  response_status: number;
  response_body: string;
}

function generateOrderCode(): string {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const num = ((bytes[0] << 16) | (bytes[1] << 8) | bytes[2]) % 9000 + 1000;
  return `DZ-${num}`;
}

function mapOrderError(msg: string): { status: number; message: string } {
  if (/^(?:PRODUTO_INEXISTENTE|OPCAO_OBRIGATORIA|ACRESCIMO_INVALIDO|INGREDIENTE_INVALIDO|BEBIDA_ANTES_INVALIDO)/.test(msg)) {
    return { status: 400, message: 'Item ou personalização inválida no carrinho.' };
  }
  return { status: 500, message: 'Não foi possível enviar o pedido para a cozinha.' };
}

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  const idempotencyKey = (request.headers.get('Idempotency-Key') || '').trim().slice(0, 80);
  if (!idempotencyKey || idempotencyKey.length < 8) {
    return new Response(JSON.stringify({ error: 'Idempotency-Key obrigatório.' }), {
      status: 400,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400, headers: PRIVATE_JSON_HEADERS });
  }

  const parsed = CreateTableOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: parsed.error.issues[0]?.message || 'Dados do pedido inválidos.' }),
      { status: 400, headers: PRIVATE_JSON_HEADERS }
    );
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const scopeKey = `mesa:${parsed.data.tableNumber}`;
  const requestHash = await sha256Hex(canonicalJson(parsed.data));
  const nowIso = new Date().toISOString();

  const claim = await env.DB.prepare(
    `INSERT INTO idempotency_keys (scope_key, idem_key, request_hash, response_status, response_body, created_at)
     VALUES (?, ?, ?, 0, '', ?)
     ON CONFLICT(scope_key, idem_key) DO NOTHING
     RETURNING idem_key`
  ).bind(scopeKey, idempotencyKey, requestHash, nowIso).first<{ idem_key: string }>();

  if (!claim) {
    const existing = await env.DB.prepare(
      'SELECT request_hash, response_status, response_body FROM idempotency_keys WHERE scope_key = ? AND idem_key = ?'
    ).bind(scopeKey, idempotencyKey).first<IdemRow>();

    if (!existing || existing.response_status === 0) {
      return new Response(JSON.stringify({ error: 'Pedido em processamento simultâneo. Aguarde.' }), {
        status: 409,
        headers: PRIVATE_JSON_HEADERS
      });
    }
    if (existing.request_hash !== requestHash) {
      return new Response(JSON.stringify({ error: 'Chave de idempotência já utilizada para outro pedido.' }), {
        status: 422,
        headers: PRIVATE_JSON_HEADERS
      });
    }
    const replayStatus = existing.response_status === 201 ? 200 : existing.response_status;
    return new Response(existing.response_body, { status: replayStatus, headers: PRIVATE_JSON_HEADERS });
  }

  try {
    const serverCalc = recalcServerPrice(parsed.data);
    const candidateSessionId = crypto.randomUUID();
    const tableRow = await env.DB.prepare(
      `UPDATE restaurant_tables
       SET active_session_id = COALESCE(active_session_id, ?),
           opened_at = COALESCE(opened_at, ?),
           version = version + 1,
           updated_at = ?
       WHERE table_number = ?
       RETURNING active_session_id`
    ).bind(candidateSessionId, nowIso, nowIso, parsed.data.tableNumber).first<{ active_session_id: string }>();

    const sessionId = tableRow?.active_session_id || candidateSessionId;
    const orderId = crypto.randomUUID();
    const orderCode = generateOrderCode();

    await env.DB.prepare(
      `INSERT INTO table_orders (
        id, order_code, table_number, session_id, customer_name,
        items_json, total_cents, has_drink_first, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'AGUARDANDO_COZINHA', ?)`
    ).bind(
      orderId,
      orderCode,
      parsed.data.tableNumber,
      sessionId,
      parsed.data.customerName,
      JSON.stringify(serverCalc.items),
      serverCalc.totalCents,
      serverCalc.hasDrinkFirst ? 1 : 0,
      nowIso
    ).run();

    const responsePayload = JSON.stringify({
      id: orderId,
      orderCode,
      tableNumber: parsed.data.tableNumber,
      sessionId,
      customerName: parsed.data.customerName,
      items: serverCalc.items,
      totalCents: serverCalc.totalCents,
      hasDrinkFirst: serverCalc.hasDrinkFirst,
      status: 'AGUARDANDO_COZINHA',
      createdAt: nowIso,
      kitchenAcceptedAt: null,
      readyAt: null,
      deliveredAt: null,
      paidAt: null
    });

    await env.DB.prepare(
      'UPDATE idempotency_keys SET response_status = 201, response_body = ? WHERE scope_key = ? AND idem_key = ?'
    ).bind(responsePayload, scopeKey, idempotencyKey).run();

    return new Response(responsePayload, { status: 201, headers: PRIVATE_JSON_HEADERS });
  } catch (err) {
    await env.DB.prepare(
      'DELETE FROM idempotency_keys WHERE scope_key = ? AND idem_key = ? AND response_status = 0'
    ).bind(scopeKey, idempotencyKey).run().catch(() => undefined);

    const mapped = mapOrderError(err instanceof Error ? err.message : 'ERROR');
    return new Response(JSON.stringify({ error: mapped.message }), {
      status: mapped.status,
      headers: PRIVATE_JSON_HEADERS
    });
  }
};
