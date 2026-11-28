import { OrderStatus, TableOrderRecord } from '../../../shared/catalog/catalog.types';
import { PREP_DURATION_MINUTES } from '../../../shared/catalog/store.config';

export interface OrderProgressView {
  stepIndex: number;
  percent: number;
  headline: string;
  detail: string;
  elapsedMinutes: number;
  remainingMinutes: number;
}

export const ORDER_STEPS = [
  'Enviado à cozinha',
  'Em preparo na chapa',
  'Pronto',
  'Entregue na mesa'
] as const;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  AGUARDANDO_COZINHA: 'Enviado à cozinha',
  EM_PREPARO: 'Em preparo na chapa',
  PRONTO: 'Pronto na boqueta',
  ENTREGUE: 'Entregue na mesa',
  PAGO: 'Pago no balcão',
  CANCELADO: 'Cancelado'
};

export function computeOrderProgress(order: TableOrderRecord, nowMs: number = Date.now()): OrderProgressView {
  if (order.status === 'CANCELADO') {
    return {
      stepIndex: 0,
      percent: 0,
      headline: 'Pedido cancelado',
      detail: 'Consulte o balcão em caso de dúvida.',
      elapsedMinutes: 0,
      remainingMinutes: 0
    };
  }

  if (order.status === 'AGUARDANDO_COZINHA') {
    return {
      stepIndex: 0,
      percent: 10,
      headline: 'Enviado para a cozinha',
      detail: 'A contagem de 30 min inicia assim que a cozinha aceitar.',
      elapsedMinutes: 0,
      remainingMinutes: PREP_DURATION_MINUTES
    };
  }

  const startIso = order.kitchenAcceptedAt || order.createdAt;
  const startMs = Date.parse(startIso) || nowMs;
  const elapsedMs = Math.max(0, nowMs - startMs);
  const totalWindowMs = PREP_DURATION_MINUTES * 60_000;
  const elapsedMinutes = Math.floor(elapsedMs / 60_000);
  const remainingMinutes = Math.max(0, PREP_DURATION_MINUTES - elapsedMinutes);

  if (order.status === 'EM_PREPARO') {
    const ratio = Math.min(1, elapsedMs / totalWindowMs);
    const percent = Math.min(95, Math.round(18 + ratio * 77));
    return {
      stepIndex: 1,
      percent,
      headline: remainingMinutes > 0
        ? `Em preparo · previsão ${remainingMinutes} min`
        : 'Em preparo · finalizando na chapa',
      detail: `${elapsedMinutes} min de ${PREP_DURATION_MINUTES} min estimados`,
      elapsedMinutes,
      remainingMinutes
    };
  }

  if (order.status === 'PRONTO') {
    return {
      stepIndex: 2,
      percent: 97,
      headline: 'Pedido pronto na cozinha',
      detail: 'Levando para a sua mesa agora.',
      elapsedMinutes,
      remainingMinutes: 0
    };
  }

  return {
    stepIndex: 3,
    percent: 100,
    headline: order.status === 'PAGO' ? 'Pago no balcão' : 'Entregue na mesa',
    detail: 'Bom apetite! Pagamento exclusivo no balcão ao final.',
    elapsedMinutes,
    remainingMinutes: 0
  };
}
