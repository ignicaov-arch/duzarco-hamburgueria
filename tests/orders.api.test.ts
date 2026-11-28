import { describe, expect, it } from 'vitest';
import { D1Database, D1PreparedStmt } from '../functions/_types';
import { onRequestGet as getHealth, onRequestHead as headHealth } from '../functions/api/health';
import { onRequestGet as getMenu, onRequestHead as headMenu } from '../functions/api/menu';
import { onRequestGet as lookupOrder } from '../functions/api/orders/[code]';
import { onRequestPost as createOrder } from '../functions/api/orders/index';

function createMemoryD1(options: { failHealth?: boolean; corruptItems?: boolean } = {}): D1Database {
  const rows: Array<Record<string, unknown>> = [];
  return {
    prepare(query: string): D1PreparedStmt {
      let args: unknown[] = [];
      const stmt: D1PreparedStmt = {
        bind(...values: unknown[]) {
          args = values;
          return stmt;
        },
        async first<T = Record<string, unknown>>() {
          if (query.includes('SELECT 1 AS ok')) {
            if (options.failHealth) throw new Error('DB_DOWN');
            return { ok: 1 } as unknown as T;
          }
          if (query.includes('WHERE idempotency_key = ?')) {
            return (rows.find(r => r.idempotency_key === args[0]) || null) as T | null;
          }
          if (query.includes('WHERE order_code = ? AND phone_last4 = ?')) {
            const found = rows.find(r => r.order_code === args[0] && r.phone_last4 === args[1]) || null;
            if (found && options.corruptItems) return { ...found, items_json: '{bad' } as unknown as T;
            return found as T | null;
          }
          return null;
        },
        async run() {
          if (query.startsWith('INSERT INTO orders')) {
            rows.push({
              id: args[0], order_code: args[1], idempotency_key: args[2], customer_name: args[3],
              customer_phone: args[4], phone_last4: args[5], order_type: args[6], street: args[7],
              address_number: args[8], neighborhood: args[9], complement: args[10], reference_point: args[11],
              payment_method: args[12], change_for_cents: args[13], subtotal_cents: args[14],
              delivery_fee_cents: args[15], total_cents: args[16], items_json: args[17],
              status: 'RECEBIDO', consent_version: args[18], created_at: args[19]
            });
          }
          return { success: true };
        },
        async all<T = Record<string, unknown>>() {
          return { results: rows as unknown as T[] };
        }
      };
      return stmt;
    }
  };
}

describe('Cloudflare Pages Functions API & Idempotência', () => {
  it('responde /api/health (OK, degradado 503 e sem DB) e /api/menu', async () => {
    const db = createMemoryD1();
    const hGet = await getHealth({ request: new Request('https://x/api/health'), env: { DB: db }, params: {} });
    const hHead = await headHealth({ request: new Request('https://x/api/health', { method: 'HEAD' }), env: { DB: db }, params: {} });
    expect(hGet.status).toBe(200);
    expect(hHead.status).toBe(200);

    const hNoDb = await getHealth({ request: new Request('https://x/api/health'), env: {}, params: {} });
    expect(hNoDb.status).toBe(200);

    const hFail = await getHealth({ request: new Request('https://x/api/health'), env: { DB: createMemoryD1({ failHealth: true }) }, params: {} });
    expect(hFail.status).toBe(503);

    const mGet = await getMenu({ request: new Request('https://x/api/menu'), env: { DB: db }, params: {} });
    const mHead = await headMenu({ request: new Request('https://x/api/menu', { method: 'HEAD' }), env: { DB: db }, params: {} });
    expect(mGet.status).toBe(200);
    expect(mHead.status).toBe(200);
    expect((await mGet.json() as { items: unknown[] }).items.length).toBe(40);
  });

  it('garante idempotência no POST /api/orders e bloqueia IDOR na consulta GET', async () => {
    const db = createMemoryD1();
    const payload = {
      items: [{
        productId: 'l-bacon',
        quantity: 1,
        condimentChoice: 'Sim, aceito maionese e ketchup',
        removedIngredients: [],
        additions: [],
        notes: ''
      }],
      customer: {
        name: 'Lucas',
        phone: '(37) 99863-4091',
        orderType: 'delivery',
        address: { street: 'Rua Centro', number: '100', neighborhood: 'Centro' },
        paymentMethod: 'pix',
        consentAccepted: true
      }
    };

    const req1 = new Request('https://x/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-key-123456' },
      body: JSON.stringify(payload)
    });
    const res1 = await createOrder({ request: req1, env: { DB: db }, params: {} });
    expect(res1.status).toBe(201);
    const body1 = await res1.json() as { orderCode: string; totalCents: number };
    expect(body1.totalCents).toBe(2550);

    const req2 = new Request('https://x/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-key-123456' },
      body: JSON.stringify(payload)
    });
    const res2 = await createOrder({ request: req2, env: { DB: db }, params: {} });
    expect(res2.status).toBe(200);
    expect((await res2.json() as { orderCode: string }).orderCode).toBe(body1.orderCode);

    const badLookup = await lookupOrder({
      request: new Request(`https://x/api/orders/${body1.orderCode}?last4=0000`),
      env: { DB: db },
      params: { code: body1.orderCode }
    });
    expect(badLookup.status).toBe(404);

    const goodLookup = await lookupOrder({
      request: new Request(`https://x/api/orders/${body1.orderCode}?last4=4091`),
      env: { DB: db },
      params: { code: body1.orderCode }
    });
    expect(goodLookup.status).toBe(200);
  });

  it('mapeia erros de validação e negócio no POST /api/orders e GET /api/orders/[code]', async () => {
    const db = createMemoryD1();
    const mkReq = (body: string, key = 'idem-12345678') => new Request('https://x/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body
    });

    expect((await createOrder({ request: new Request('https://x/api/orders', { method: 'POST', body: '{}' }), env: { DB: db }, params: {} })).status).toBe(400);
    expect((await createOrder({ request: mkReq('not-json'), env: { DB: db }, params: {} })).status).toBe(400);
    expect((await createOrder({ request: mkReq('{}'), env: { DB: db }, params: {} })).status).toBe(400);

    const lowOrder = JSON.stringify({
      items: [{ productId: 'l-misto', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: { name: 'Ana', phone: '37999990000', orderType: 'delivery', address: { street: 'Rua A', number: '1', neighborhood: 'Centro' }, paymentMethod: 'pix', consentAccepted: true }
    });
    expect((await createOrder({ request: mkReq(lowOrder), env: { DB: db }, params: {} })).status).toBe(422);

    const badBairro = JSON.stringify({
      items: [{ productId: 'l-tudo', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: { name: 'Ana', phone: '37999990000', orderType: 'delivery', address: { street: 'Rua A', number: '1', neighborhood: 'Outro' }, paymentMethod: 'pix', consentAccepted: true }
    });
    expect((await createOrder({ request: mkReq(badBairro), env: { DB: db }, params: {} })).status).toBe(422);

    const badTroco = JSON.stringify({
      items: [{ productId: 'l-tudo', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: { name: 'Ana', phone: '37999990000', orderType: 'retirada', paymentMethod: 'dinheiro', changeForInCents: 100, consentAccepted: true }
    });
    expect((await createOrder({ request: mkReq(badTroco), env: { DB: db }, params: {} })).status).toBe(422);

    const emptyMonte = JSON.stringify({
      items: [{ productId: 'l-monte-seu', quantity: 1, condimentChoice: 'Somente ketchup', additions: [] }],
      customer: { name: 'Ana', phone: '37999990000', orderType: 'retirada', paymentMethod: 'pix', consentAccepted: true }
    });
    expect((await createOrder({ request: mkReq(emptyMonte), env: { DB: db }, params: {} })).status).toBe(422);

    const badProd = JSON.stringify({
      items: [{ productId: 'inexistente', quantity: 1 }],
      customer: { name: 'Ana', phone: '37999990000', orderType: 'retirada', paymentMethod: 'pix', consentAccepted: true }
    });
    expect((await createOrder({ request: mkReq(badProd), env: { DB: db }, params: {} })).status).toBe(400);

    const validPickup = JSON.stringify({
      items: [{ productId: 'l-tudo', quantity: 1, condimentChoice: 'Somente ketchup' }],
      customer: { name: 'Ana', phone: '37999990000', orderType: 'retirada', paymentMethod: 'pix', consentAccepted: true }
    });
    expect((await createOrder({ request: mkReq(validPickup), env: {}, params: {} })).status).toBe(201);

    expect((await lookupOrder({ request: new Request('https://x/api/orders/BAD?last4=12'), env: { DB: db }, params: { code: 'BAD' } })).status).toBe(400);
    expect((await lookupOrder({ request: new Request('https://x/api/orders/DZ-1234?last4=1234'), env: {}, params: { code: 'DZ-1234' } })).status).toBe(503);
  });
});
