import { describe, expect, it } from 'vitest';
import { D1Database, D1PreparedStmt } from '../functions/_types';
import { onRequestGet as getHealth, onRequestHead as headHealth } from '../functions/api/health';
import { onRequestGet as getMenu, onRequestHead as headMenu } from '../functions/api/menu';
import { onRequestPost as createOrder } from '../functions/api/orders/index';
import { onRequestGet as getTableSession } from '../functions/api/tables/[num]';

function createMinimalDb(failHealth = false): D1Database {
  return {
    prepare(query: string): D1PreparedStmt {
      const stmt: D1PreparedStmt = {
        bind() { return stmt; },
        async first<T = Record<string, unknown>>() {
          if (query.includes('SELECT 1 AS ok')) {
            if (failHealth) throw new Error('DB_DOWN');
            return { ok: 1 } as unknown as T;
          }
          return null;
        },
        async run() { return { success: true }; },
        async all<T = Record<string, unknown>>() { return { results: [] as T[] }; }
      };
      return stmt;
    }
  };
}

describe('API Health, Menu Oficial & Validações de Mesa', () => {
  it('responde /api/health e /api/menu com 10 mesas, 39 itens e 12 acréscimos', async () => {
    const db = createMinimalDb(false);
    expect((await getHealth({ request: new Request('https://x/api/health'), env: { DB: db }, params: {} })).status).toBe(200);
    expect((await headHealth({ request: new Request('https://x/api/health', { method: 'HEAD' }), env: { DB: db }, params: {} })).status).toBe(200);
    expect((await getHealth({ request: new Request('https://x/api/health'), env: {}, params: {} })).status).toBe(200);
    expect((await getHealth({ request: new Request('https://x/api/health'), env: { DB: createMinimalDb(true) }, params: {} })).status).toBe(503);

    const mGet = await getMenu({ request: new Request('https://x/api/menu'), env: { DB: db }, params: {} });
    const mHead = await headMenu({ request: new Request('https://x/api/menu', { method: 'HEAD' }), env: { DB: db }, params: {} });
    expect(mGet.status).toBe(200);
    expect(mHead.status).toBe(200);
    const body = await mGet.json() as { totalTables: number; items: unknown[]; additions: unknown[] };
    expect(body.totalTables).toBe(10);
    expect(body.items).toHaveLength(39);
    expect(body.additions).toHaveLength(12);
  });

  it('rejeita payloads inválidos, falta de Idempotency-Key, mesa fora de 1..10 e falta de DB', async () => {
    const db = createMinimalDb(false);
    const mkPost = (body: string, key = 'idem-12345678') => new Request('https://x/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body
    });

    expect((await createOrder({ request: new Request('https://x/api/orders', { method: 'POST', body: '{}' }), env: { DB: db }, params: {} })).status).toBe(400);
    expect((await createOrder({ request: mkPost('bad-json'), env: { DB: db }, params: {} })).status).toBe(400);
    expect((await createOrder({ request: mkPost('{}'), env: { DB: db }, params: {} })).status).toBe(400);
    expect((await createOrder({
      request: mkPost(JSON.stringify({ tableNumber: 1, items: [{ productId: 'l-misto', quantity: 1 }] })),
      env: {},
      params: {}
    })).status).toBe(503);

    expect((await getTableSession({ request: new Request('https://x/api/tables/99'), env: { DB: db }, params: { num: '99' } })).status).toBe(400);
    expect((await getTableSession({ request: new Request('https://x/api/tables/1'), env: {}, params: { num: '1' } })).status).toBe(503);
  });
});
