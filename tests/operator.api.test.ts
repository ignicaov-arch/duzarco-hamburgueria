import { describe, expect, it } from 'vitest';
import { D1Database, D1PreparedStmt } from '../functions/_types';
import { onRequestPatch as patchOrderStatus } from '../functions/api/operator/orders/[id]';
import { onRequestGet as getOverview } from '../functions/api/operator/overview';
import { onRequestPost as closeTable } from '../functions/api/operator/tables/[num]/close';
import { onRequestGet as checkLogin, onRequestPost as staffLogin } from '../functions/api/staff/login';
import { onRequestPost as staffLogout } from '../functions/api/staff/logout';
import { onRequestGet as getTableSession } from '../functions/api/tables/[num]';

function createOperatorD1Mock(): D1Database {
  const tables = new Map<number, { table_number: number; active_session_id: string | null; version: number; opened_at: string | null }>();
  for (let n = 1; n <= 10; n++) {
    tables.set(n, {
      table_number: n,
      active_session_id: n === 4 ? 'sess-mesa-4' : null,
      version: 1,
      opened_at: n === 4 ? '2026-11-28T20:00:00.000Z' : null
    });
  }
  const orders = [{
    id: 'ord-4',
    order_code: 'DZ-4444',
    table_number: 4,
    session_id: 'sess-mesa-4',
    customer_name: 'Ana',
    items_json: '[]',
    total_cents: 3600,
    has_drink_first: 0,
    status: 'AGUARDANDO_COZINHA',
    created_at: '2026-11-28T20:00:00.000Z',
    kitchen_accepted_at: null as string | null,
    ready_at: null as string | null,
    delivered_at: null as string | null,
    paid_at: null as string | null
  }];
  const attempts = new Map<string, { attempts: number; window_reset_at: number }>();

  return {
    prepare(query: string): D1PreparedStmt {
      let args: unknown[] = [];
      const stmt: D1PreparedStmt = {
        bind(...values: unknown[]) { args = values; return stmt; },
        async first<T = Record<string, unknown>>() {
          if (query.includes('UPDATE staff_login_attempts SET attempts = attempts + 1')) {
            const row = attempts.get(String(args[0]));
            if (!row || row.attempts >= 5) return null;
            row.attempts += 1;
            return { attempts: row.attempts } as unknown as T;
          }
          if (query.includes('UPDATE table_orders') && query.includes('RETURNING')) {
            const order = orders.find(o => o.id === args[7] && o.status !== 'PAGO');
            if (!order) return null;
            order.status = String(args[0]);
            if (args[0] === 'EM_PREPARO' && !order.kitchen_accepted_at) order.kitchen_accepted_at = String(args[2]);
            return order as unknown as T;
          }
          if (query.includes('UPDATE restaurant_tables') && query.includes('active_session_id = NULL')) {
            const tbl = tables.get(Number(args[1]));
            if (!tbl || tbl.active_session_id !== String(args[2])) return null;
            tbl.active_session_id = null;
            tbl.opened_at = null;
            tbl.version += 1;
            return { version: tbl.version } as unknown as T;
          }
          if (query.includes('SELECT active_session_id FROM restaurant_tables')) {
            return { active_session_id: tables.get(Number(args[0]))?.active_session_id || null } as unknown as T;
          }
          return null;
        },
        async run() {
          if (query.includes('DELETE FROM staff_login_attempts') && query.includes('window_reset_at <')) {
            const cur = attempts.get(String(args[0]));
            if (cur && cur.window_reset_at < Number(args[1])) attempts.delete(String(args[0]));
          } else if (query.includes('DELETE FROM staff_login_attempts')) {
            attempts.delete(String(args[0]));
          } else if (query.includes('INSERT OR IGNORE INTO staff_login_attempts')) {
            if (!attempts.has(String(args[0]))) attempts.set(String(args[0]), { attempts: 0, window_reset_at: Number(args[1]) });
          } else if (query.includes("SET status = 'PAGO'")) {
            orders.filter(o => o.table_number === Number(args[1]) && o.session_id === String(args[2])).forEach(o => {
              o.status = 'PAGO';
              o.paid_at = String(args[0]);
            });
          }
          return { success: true };
        },
        async all<T = Record<string, unknown>>() {
          if (query.includes('FROM restaurant_tables')) return { results: Array.from(tables.values()) as unknown as T[] };
          return { results: orders as unknown as T[] };
        }
      };
      return stmt;
    }
  };
}

describe('Painel Operador/Admin, Cozinha, Brute Force & Fechamento Atômico', () => {
  const envBase = { OPERATOR_PIN: '4242', SESSION_SECRET: 'super-secret-signing-key-2026-test' };

  it('bloqueia acesso sem autenticação (401/503) e trava força bruta após 5 erros (429)', async () => {
    const db = createOperatorD1Mock();
    expect((await getOverview({ request: new Request('https://x/api/operator/overview'), env: { DB: db }, params: {} })).status).toBe(503);
    expect((await getOverview({ request: new Request('https://x/api/operator/overview'), env: { ...envBase, DB: db }, params: {} })).status).toBe(401);

    for (let i = 0; i < 5; i++) {
      const bad = await staffLogin({
        request: new Request('https://x/api/staff/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
          body: JSON.stringify({ pin: '0000' })
        }),
        env: { ...envBase, DB: db },
        params: {}
      });
      expect(bad.status).toBe(401);
    }

    const locked = await staffLogin({
      request: new Request('https://x/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
        body: JSON.stringify({ pin: '4242' })
      }),
      env: { ...envBase, DB: db },
      params: {}
    });
    expect(locked.status).toBe(429);
  });

  it('aceita pedido na cozinha e fecha mesa concorrentemente (Promise.all 200+409) limpando visão da mesa', async () => {
    const db = createOperatorD1Mock();
    const loginRes = await staffLogin({
      request: new Request('https://x/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '9.9.9.9' },
        body: JSON.stringify({ pin: '4242' })
      }),
      env: { ...envBase, DB: db },
      params: {}
    });
    expect(loginRes.status).toBe(200);
    const cookie = (loginRes.headers.get('Set-Cookie') || '').split(';')[0];

    const acceptRes = await patchOrderStatus({
      request: new Request('https://x/api/operator/orders/ord-4', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ status: 'EM_PREPARO' })
      }),
      env: { ...envBase, DB: db },
      params: { id: 'ord-4' }
    });
    expect(acceptRes.status).toBe(200);
    expect((await acceptRes.json() as { order: { kitchenAcceptedAt: string } }).order.kitchenAcceptedAt).toBeTruthy();

    const [c1, c2] = await Promise.all([
      closeTable({
        request: new Request('https://x/api/operator/tables/4/close', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: JSON.stringify({ sessionId: 'sess-mesa-4' })
        }),
        env: { ...envBase, DB: db },
        params: { num: '4' }
      }),
      closeTable({
        request: new Request('https://x/api/operator/tables/4/close', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: JSON.stringify({ sessionId: 'sess-mesa-4' })
        }),
        env: { ...envBase, DB: db },
        params: { num: '4' }
      })
    ]);
    expect([c1.status, c2.status].sort()).toEqual([200, 409]);

    const tableAfter = await getTableSession({ request: new Request('https://x/api/tables/4'), env: { DB: db }, params: { num: '4' } });
    const tableAfterJson = await tableAfter.json() as { sessionOpen: boolean; orders: unknown[] };
    expect(tableAfterJson.sessionOpen).toBe(false);
    expect(tableAfterJson.orders).toHaveLength(0);

    const ovRes = await getOverview({ request: new Request('https://x/api/operator/overview', { headers: { Cookie: cookie } }), env: { ...envBase, DB: db }, params: {} });
    const ovJson = await ovRes.json() as { allOrders: Array<{ status: string }> };
    expect(ovJson.allOrders[0].status).toBe('PAGO');

    expect((await checkLogin({ request: new Request('https://x/api/staff/login', { headers: { Cookie: cookie } }), env: { ...envBase, DB: db }, params: {} })).status).toBe(200);
    expect((await staffLogout({ request: new Request('https://x/api/staff/logout', { method: 'POST' }), env: { ...envBase, DB: db }, params: {} })).status).toBe(200);
    expect((await patchOrderStatus({
      request: new Request('https://x/api/operator/orders/ord-4', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: 'bad-json' }),
      env: { ...envBase, DB: db },
      params: { id: 'ord-4' }
    })).status).toBe(400);
    expect((await patchOrderStatus({
      request: new Request('https://x/api/operator/orders/ord-4', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ status: 'PRONTO' }) }),
      env: { ...envBase, DB: db },
      params: { id: 'ord-4' }
    })).status).toBe(404);
    expect((await closeTable({
      request: new Request('https://x/api/operator/tables/99/close', { method: 'POST', headers: { Cookie: cookie }, body: '{}' }),
      env: { ...envBase, DB: db },
      params: { num: '99' }
    })).status).toBe(400);
  });
});
