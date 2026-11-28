import { describe, expect, it } from 'vitest';
import { D1Database, D1PreparedStmt } from '../functions/_types';
import { onRequestPost as createOrder } from '../functions/api/orders/index';
import { onRequestGet as getTableSession } from '../functions/api/tables/[num]';

function createTableD1Mock(): D1Database {
  const tables = new Map<number, { active_session_id: string | null; version: number; opened_at: string | null; updated_at: string }>();
  for (let n = 1; n <= 10; n++) {
    tables.set(n, { active_session_id: null, version: 0, opened_at: null, updated_at: '' });
  }
  const orders: Array<Record<string, unknown>> = [];
  const idemKeys = new Map<string, { request_hash: string; response_status: number; response_body: string }>();

  return {
    prepare(query: string): D1PreparedStmt {
      let args: unknown[] = [];
      const stmt: D1PreparedStmt = {
        bind(...values: unknown[]) { args = values; return stmt; },
        async first<T = Record<string, unknown>>() {
          if (query.includes('INSERT INTO idempotency_keys')) {
            const k = `${args[0]}::${args[1]}`;
            if (idemKeys.has(k)) return null;
            idemKeys.set(k, { request_hash: String(args[2]), response_status: 0, response_body: '' });
            return { idem_key: args[1] } as unknown as T;
          }
          if (query.includes('SELECT request_hash, response_status, response_body FROM idempotency_keys')) {
            return (idemKeys.get(`${args[0]}::${args[1]}`) || null) as T | null;
          }
          if (query.includes('UPDATE restaurant_tables') && query.includes('COALESCE(active_session_id')) {
            const num = Number(args[3]);
            const cur = tables.get(num)!;
            if (!cur.active_session_id) {
              cur.active_session_id = String(args[0]);
              cur.opened_at = String(args[1]);
            }
            cur.version += 1;
            cur.updated_at = String(args[2]);
            return { active_session_id: cur.active_session_id } as unknown as T;
          }
          if (query.includes('SELECT active_session_id FROM restaurant_tables')) {
            const row = tables.get(Number(args[0]));
            return (row ? { active_session_id: row.active_session_id } : null) as T | null;
          }
          return null;
        },
        async run() {
          if (query.includes('INSERT INTO table_orders')) {
            orders.push({
              id: args[0], order_code: args[1], table_number: args[2], session_id: args[3],
              customer_name: args[4], items_json: args[5], total_cents: args[6],
              has_drink_first: args[7], status: 'AGUARDANDO_COZINHA', created_at: args[8],
              kitchen_accepted_at: null, ready_at: null, delivered_at: null, paid_at: null
            });
          } else if (query.includes('UPDATE idempotency_keys SET response_status')) {
            const entry = idemKeys.get(`${args[1]}::${args[2]}`);
            if (entry) { entry.response_status = 201; entry.response_body = String(args[0]); }
          } else if (query.includes('DELETE FROM idempotency_keys')) {
            idemKeys.delete(`${args[0]}::${args[1]}`);
          }
          return { success: true };
        },
        async all<T = Record<string, unknown>>() {
          const tableNum = Number(args[0]);
          const sessId = String(args[1]);
          const rows = orders.filter(o => o.table_number === tableNum && o.session_id === sessId && o.status !== 'CANCELADO');
          return { results: rows as unknown as T[] };
        }
      };
      return stmt;
    }
  };
}

describe('API de Pedidos por Mesa & Testes Concorrentes (Promise.all)', () => {
  it('garante replay idempotente com mesma chave e bloqueia reutilização com payload diferente (422)', async () => {
    const db = createTableD1Mock();
    const payload = {
      tableNumber: 5,
      customerName: 'Lucas',
      items: [{ productId: 'beb-refri-lata', quantity: 1, selectedOption: 'Coca', serveDrinkFirst: true }]
    };

    const [r1, r2] = await Promise.all([
      createOrder({
        request: new Request('https://x/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'mesa5-idem-001' },
          body: JSON.stringify(payload)
        }),
        env: { DB: db },
        params: {}
      }),
      createOrder({
        request: new Request('https://x/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'mesa5-idem-001' },
          body: JSON.stringify(payload)
        }),
        env: { DB: db },
        params: {}
      })
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses[1]).toBe(201);
    expect([200, 409]).toContain(statuses[0]);

    const replay = await createOrder({
      request: new Request('https://x/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'mesa5-idem-001' },
        body: JSON.stringify(payload)
      }),
      env: { DB: db },
      params: {}
    });
    expect(replay.status).toBe(200);

    const table5 = await getTableSession({ request: new Request('https://x/api/tables/5'), env: { DB: db }, params: { num: '5' } });
    const table5Json = await table5.json() as { orders: unknown[] };
    expect(table5Json.orders).toHaveLength(1);

    const mismatch = await createOrder({
      request: new Request('https://x/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'mesa5-idem-001' },
        body: JSON.stringify({ ...payload, items: [{ productId: 'l-misto', quantity: 1 }] })
      }),
      env: { DB: db },
      params: {}
    });
    expect(mismatch.status).toBe(422);
  });

  it('une pedidos simultâneos na mesma mesa na mesma sessão ativa via COALESCE', async () => {
    const db = createTableD1Mock();
    const [a, b] = await Promise.all([
      createOrder({
        request: new Request('https://x/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'mesa7-req-a' },
          body: JSON.stringify({ tableNumber: 7, items: [{ productId: 'l-bacon', quantity: 1 }] })
        }),
        env: { DB: db },
        params: {}
      }),
      createOrder({
        request: new Request('https://x/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'mesa7-req-b' },
          body: JSON.stringify({ tableNumber: 7, items: [{ productId: 'suc-abacaxi', quantity: 1, serveDrinkFirst: true }] })
        }),
        env: { DB: db },
        params: {}
      })
    ]);

    expect(a.status).toBe(201);
    expect(b.status).toBe(201);
    const bodyA = await a.json() as { sessionId: string };
    const bodyB = await b.json() as { sessionId: string };
    expect(bodyA.sessionId).toBe(bodyB.sessionId);

    const tableRes = await getTableSession({ request: new Request('https://x/api/tables/7'), env: { DB: db }, params: { num: '7' } });
    expect(tableRes.status).toBe(200);
    const tableJson = await tableRes.json() as { orders: unknown[]; totalCents: number; sessionOpen: boolean };
    expect(tableJson.sessionOpen).toBe(true);
    expect(tableJson.orders).toHaveLength(2);
    expect(tableJson.totalCents).toBe(3150);
  });
});
