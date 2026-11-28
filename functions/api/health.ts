import { PagesHandler } from '../_types';

export const onRequestGet: PagesHandler = async ({ env }) => {
  let dbOk = false;
  if (env.DB) {
    try {
      const row = await env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
      dbOk = row?.ok === 1;
    } catch {
      dbOk = false;
    }
  }

  return new Response(
    JSON.stringify({
      status: dbOk || !env.DB ? 'ok' : 'degraded',
      dbBound: Boolean(env.DB),
      dbOk,
      service: "Du'Zarco Hamburgueria",
      timestamp: new Date().toISOString()
    }),
    {
      status: !env.DB || dbOk ? 200 : 503,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
};

export const onRequestHead: PagesHandler = async () => {
  return new Response(null, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' }
  });
};
