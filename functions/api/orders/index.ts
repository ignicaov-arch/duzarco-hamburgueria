import { CreateOrderSchema, recalcServerPrice } from '../../../src/shared/catalog/pricing.rules';
import { STORE_INFO } from '../../../src/shared/catalog/store.config';
import { PagesHandler } from '../../_types';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

interface ExistingOrderRow {
  order_code: string;
  status: string;
  total_cents: number;
  subtotal_cents: number;
  delivery_fee_cents: number;
  created_at: string;
}

function generateOrderCode(): string {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const num = ((bytes[0] << 16) | (bytes[1] << 8) | bytes[2]) % 9000 + 1000;
  return `DZ-${num}`;
}

function mapBusinessError(msg: string): { status: number; message: string } {
  if (msg === 'PEDIDO_MINIMO_DELIVERY') {
    return { status: 422, message: 'Pedido mínimo para entrega grátis é de R$ 20,00.' };
  }
  if (msg === 'ENDERECO_BAIRRO_INVALIDO') {
    return { status: 422, message: 'Selecione um bairro atendido em Arcos - MG.' };
  }
  if (msg === 'TROCO_MENOR_QUE_TOTAL') {
    return { status: 422, message: 'O valor para troco deve ser maior ou igual ao total.' };
  }
  if (msg === 'MONTE_SEU_LANCHE_VAZIO') {
    return { status: 422, message: 'Escolha ao menos 1 ingrediente no Monte seu Lanche.' };
  }
  if (/^(?:PRODUTO_INEXISTENTE|OPCAO_OBRIGATORIA|CONDIMENTO_OBRIGATORIO|ACRESCIMO_INVALIDO)/.test(msg)) {
    return { status: 400, message: 'Item ou personalização inválida no carrinho.' };
  }
  return { status: 500, message: 'Não foi possível registrar o pedido no momento.' };
}

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  const idempotencyKey = (request.headers.get('Idempotency-Key') || '').trim().slice(0, 80);
  if (!idempotencyKey || idempotencyKey.length < 8) {
    return new Response(JSON.stringify({ error: 'Idempotency-Key obrigatório.' }), { status: 400, headers: JSON_HEADERS });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400, headers: JSON_HEADERS });
  }

  const parsed = CreateOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: parsed.error.issues[0]?.message || 'Dados do pedido inválidos.' }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  if (env.DB) {
    const existing = await env.DB.prepare(
      'SELECT order_code, status, total_cents, subtotal_cents, delivery_fee_cents, created_at FROM orders WHERE idempotency_key = ?'
    ).bind(idempotencyKey).first<ExistingOrderRow>();

    if (existing) {
      return new Response(JSON.stringify({
        orderCode: existing.order_code,
        status: existing.status,
        totalCents: existing.total_cents,
        subtotalCents: existing.subtotal_cents,
        deliveryFeeCents: existing.delivery_fee_cents,
        createdAt: existing.created_at,
        idempotentReplay: true
      }), { status: 200, headers: JSON_HEADERS });
    }
  }

  try {
    const serverCalc = recalcServerPrice(parsed.data);
    const { customer } = parsed.data;
    const digitsOnly = customer.phone.replace(/\D/g, '');
    const phoneLast4 = digitsOnly.slice(-4).padStart(4, '0');
    const orderId = crypto.randomUUID();
    const orderCode = generateOrderCode();
    const createdAt = new Date().toISOString();

    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO orders (
          id, order_code, idempotency_key, customer_name, customer_phone, phone_last4,
          order_type, street, address_number, neighborhood, complement, reference_point,
          payment_method, change_for_cents, subtotal_cents, delivery_fee_cents, total_cents,
          items_json, status, consent_version, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RECEBIDO', ?, ?)`
      ).bind(
        orderId,
        orderCode,
        idempotencyKey,
        customer.name,
        customer.phone,
        phoneLast4,
        customer.orderType,
        customer.address?.street ?? null,
        customer.address?.number ?? null,
        customer.address?.neighborhood ?? null,
        customer.address?.complement ?? null,
        customer.address?.reference ?? null,
        customer.paymentMethod,
        customer.changeForInCents ?? null,
        serverCalc.subtotalCents,
        serverCalc.deliveryFeeCents,
        serverCalc.totalCents,
        JSON.stringify(serverCalc.items),
        STORE_INFO.consentVersion,
        createdAt
      ).run();
    }

    return new Response(JSON.stringify({
      orderCode,
      status: 'RECEBIDO',
      subtotalCents: serverCalc.subtotalCents,
      deliveryFeeCents: serverCalc.deliveryFeeCents,
      totalCents: serverCalc.totalCents,
      items: serverCalc.items,
      createdAt
    }), { status: 201, headers: JSON_HEADERS });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'ERROR';
    const mapped = mapBusinessError(message);
    return new Response(JSON.stringify({ error: mapped.message }), { status: mapped.status, headers: JSON_HEADERS });
  }
};
