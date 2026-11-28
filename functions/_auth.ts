import { Env } from './_types';
import { TableOrderRecord } from '../src/shared/catalog/catalog.types';

export const PRIVATE_JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'private, no-store'
};

export interface TableOrderRow {
  id: string;
  order_code: string;
  table_number: number;
  session_id: string;
  customer_name: string;
  items_json: string;
  total_cents: number;
  has_drink_first: number;
  status: TableOrderRecord['status'];
  created_at: string;
  kitchen_accepted_at: string | null;
  ready_at: string | null;
  delivered_at: string | null;
  paid_at: string | null;
}

export function mapOrderRow(row: TableOrderRow): TableOrderRecord {
  let items: TableOrderRecord['items'] = [];
  try {
    items = JSON.parse(row.items_json);
  } catch {
    items = [];
  }
  return {
    id: row.id,
    orderCode: row.order_code,
    tableNumber: row.table_number,
    sessionId: row.session_id,
    customerName: row.customer_name || '',
    items,
    totalCents: row.total_cents,
    hasDrinkFirst: Boolean(row.has_drink_first),
    status: row.status,
    createdAt: row.created_at,
    kitchenAcceptedAt: row.kitchen_accepted_at,
    readyAt: row.ready_at,
    deliveredAt: row.delivered_at,
    paidAt: row.paid_at
  };
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bytesA = new TextEncoder().encode(a);
  const bytesB = new TextEncoder().encode(b);
  if (bytesA.length !== bytesB.length) return false;
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function signHmacHex(payload: string, secret: string): Promise<string> {
  const keyData = new TextEncoder().encode(secret);
  const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}

export async function createStaffToken(secret: string, ttlSeconds = 43_200): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `staff.${exp}`;
  const sig = await signHmacHex(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyStaffToken(token: string, secret: string): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'staff') return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expectedSig = await signHmacHex(`${parts[0]}.${parts[1]}`, secret);
  return timingSafeEqualStr(parts[2], expectedSig);
}

function readCookie(request: Request, name: string): string {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return '';
}

export function buildStaffSetCookie(token: string, requestUrl: string): string {
  const isHttps = requestUrl.startsWith('https://');
  return `dz_staff=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=43200${isHttps ? '; Secure' : ''}`;
}

export function buildStaffClearCookie(requestUrl: string): string {
  const isHttps = requestUrl.startsWith('https://');
  return `dz_staff=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${isHttps ? '; Secure' : ''}`;
}

export async function requireStaffAuth(request: Request, env: Env): Promise<Response | null> {
  if (!env.OPERATOR_PIN || !env.SESSION_SECRET) {
    return new Response(JSON.stringify({ error: 'Autenticação do operador não configurada no servidor.' }), {
      status: 503,
      headers: PRIVATE_JSON_HEADERS
    });
  }
  const token = readCookie(request, 'dz_staff');
  if (!token || !(await verifyStaffToken(token, env.SESSION_SECRET))) {
    return new Response(JSON.stringify({ error: 'Acesso restrito ao Operador/Cozinha. Faça login com PIN.' }), {
      status: 401,
      headers: PRIVATE_JSON_HEADERS
    });
  }
  return null;
}
