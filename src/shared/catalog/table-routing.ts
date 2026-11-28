import { TOTAL_TABLES } from './store.config';

export type AppRoute = '/' | '/sacola' | '/pedidos' | '/sobre' | '/operador' | '/cozinha';

export interface ParsedAppLocation {
  tableNumber: number | null;
  route: AppRoute;
  operatorTable: number;
}

const CUSTOMER_SUBROUTES: Record<string, AppRoute> = {
  sacola: '/sacola',
  pedidos: '/pedidos',
  sobre: '/sobre'
};

export function parseValidTableNumber(raw: unknown): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > TOTAL_TABLES) return null;
  return num;
}

export function parseAppLocation(pathname: string, search = ''): ParsedAppLocation {
  const normalized = pathname.replace(/\/+$/, '') || '/';

  if (normalized === '/operador' || normalized.startsWith('/operador/')) {
    const opMatch = normalized.match(/^\/operador\/mesa\/?(\d{1,2})$/i);
    const opNum = opMatch ? parseValidTableNumber(opMatch[1]) : null;
    return { tableNumber: null, route: '/operador', operatorTable: opNum ?? 1 };
  }

  if (normalized === '/cozinha' || normalized.startsWith('/cozinha/')) {
    return { tableNumber: null, route: '/cozinha', operatorTable: 1 };
  }

  const tableMatch = normalized.match(/^\/mesa\/?(\d{1,2})(?:\/(sacola|pedidos|sobre))?$/i);
  if (tableMatch) {
    const tableNum = parseValidTableNumber(tableMatch[1]);
    const sub = tableMatch[2] ? CUSTOMER_SUBROUTES[tableMatch[2].toLowerCase()] : '/';
    return {
      tableNumber: tableNum,
      route: sub || '/',
      operatorTable: 1
    };
  }

  const standalone = CUSTOMER_SUBROUTES[normalized.slice(1).toLowerCase()];
  if (standalone) {
    return { tableNumber: null, route: standalone, operatorTable: 1 };
  }

  const queryMesa = parseValidTableNumber(new URLSearchParams(search).get('mesa') || '0');
  return {
    tableNumber: queryMesa,
    route: '/',
    operatorTable: 1
  };
}

export function buildCustomerUrl(route: AppRoute, tableNumber: number | null): string {
  if (route === '/operador' || route === '/cozinha') return route;
  const validTable = tableNumber ? parseValidTableNumber(tableNumber) : null;
  if (validTable) {
    return route === '/' ? `/mesa${validTable}` : `/mesa${validTable}${route}`;
  }
  return route;
}
