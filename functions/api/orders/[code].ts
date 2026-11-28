import { PagesHandler } from '../../_types';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

interface OrderLookupRow {
  order_code: string;
  order_type: string;
  neighborhood: string | null;
  payment_method: string;
  subtotal_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  items_json: string;
  status: string;
  created_at: string;
}

export const onRequestGet: PagesHandler = async ({ request, env, params }) => {
  const code = String(params.code || '').trim().toUpperCase();
  const url = new URL(request.url);
  const last4 = (url.searchParams.get('last4') || '').replace(/\D/g, '');

  if (!/^DZ-\d{4,6}$/.test(code) || last4.length !== 4) {
    return new Response(
      JSON.stringify({ error: 'Informe o código (ex: DZ-1234) e os 4 últimos dígitos do telefone.' }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível no modo estático.' }), { status: 503, headers: JSON_HEADERS });
  }

  const row = await env.DB.prepare(
    `SELECT order_code, order_type, neighborhood, payment_method, subtotal_cents,
            delivery_fee_cents, total_cents, items_json, status, created_at
     FROM orders WHERE order_code = ? AND phone_last4 = ?`
  ).bind(code, last4).first<OrderLookupRow>();

  if (!row) {
    return new Response(JSON.stringify({ error: 'Pedido não encontrado para esse telefone.' }), { status: 404, headers: JSON_HEADERS });
  }

  let items: unknown[] = [];
  try {
    items = JSON.parse(row.items_json);
  } catch {
    items = [];
  }

  return new Response(JSON.stringify({
    orderCode: row.order_code,
    orderType: row.order_type,
    neighborhood: row.neighborhood,
    paymentMethod: row.payment_method,
    subtotalCents: row.subtotal_cents,
    deliveryFeeCents: row.delivery_fee_cents,
    totalCents: row.total_cents,
    items,
    status: row.status,
    createdAt: row.created_at
  }), { status: 200, headers: JSON_HEADERS });
};
