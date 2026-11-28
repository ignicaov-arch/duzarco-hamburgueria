import { z } from 'zod';
import {
  buildStaffSetCookie,
  createStaffToken,
  PRIVATE_JSON_HEADERS,
  requireStaffAuth,
  timingSafeEqualStr
} from '../../_auth';
import { PagesHandler } from '../../_types';

const LoginSchema = z.object({
  pin: z.string().trim().min(4).max(32)
}).strict();

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const denied = await requireStaffAuth(request, env);
  if (denied) return denied;
  return new Response(JSON.stringify({ authenticated: true }), { status: 200, headers: PRIVATE_JSON_HEADERS });
};

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  if (!env.OPERATOR_PIN || !env.SESSION_SECRET) {
    return new Response(JSON.stringify({ error: 'Credenciais do operador não configuradas no servidor.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }
  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'Banco D1 indisponível.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400, headers: PRIVATE_JSON_HEADERS });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'Informe um PIN válido.' }), {
      status: 400,
      headers: PRIVATE_JSON_HEADERS
    });
  }

  const ipKey = request.headers.get('CF-Connecting-IP') || 'local';
  const nowSec = Math.floor(Date.now() / 1000);
  const windowEnd = nowSec + 900;

  await env.DB.prepare(
    'DELETE FROM staff_login_attempts WHERE ip_key = ? AND window_reset_at < ?'
  ).bind(ipKey, nowSec).run();

  await env.DB.prepare(
    'INSERT OR IGNORE INTO staff_login_attempts (ip_key, attempts, window_reset_at) VALUES (?, 0, ?)'
  ).bind(ipKey, windowEnd).run();

  const bumped = await env.DB.prepare(
    'UPDATE staff_login_attempts SET attempts = attempts + 1 WHERE ip_key = ? AND attempts < 5 RETURNING attempts'
  ).bind(ipKey).first<{ attempts: number }>();

  if (!bumped) {
    return new Response(JSON.stringify({ error: 'Muitas tentativas. Aguarde 15 minutos.' }), {
      status: 429,
      headers: { ...PRIVATE_JSON_HEADERS, 'Retry-After': '900' }
    });
  }

  if (!timingSafeEqualStr(parsed.data.pin, env.OPERATOR_PIN)) {
    return new Response(JSON.stringify({ error: 'PIN incorreto.' }), { status: 401, headers: PRIVATE_JSON_HEADERS });
  }

  await env.DB.prepare('DELETE FROM staff_login_attempts WHERE ip_key = ?').bind(ipKey).run();
  const token = await createStaffToken(env.SESSION_SECRET);

  return new Response(JSON.stringify({ authenticated: true }), {
    status: 200,
    headers: {
      ...PRIVATE_JSON_HEADERS,
      'Set-Cookie': buildStaffSetCookie(token, request.url)
    }
  });
};
