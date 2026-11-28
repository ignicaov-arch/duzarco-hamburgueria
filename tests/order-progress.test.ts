import { describe, expect, it } from 'vitest';
import { computeOrderProgress } from '../src/features/orders/domain/order-progress';
import { TableOrderRecord } from '../src/shared/catalog/catalog.types';

function makeOrder(overrides: Partial<TableOrderRecord> = {}): TableOrderRecord {
  return {
    id: 'ord-1',
    orderCode: 'DZ-1000',
    tableNumber: 2,
    sessionId: 'sess-1',
    customerName: 'Ana',
    items: [],
    totalCents: 2550,
    hasDrinkFirst: false,
    status: 'AGUARDANDO_COZINHA',
    createdAt: '2026-11-28T20:00:00.000Z',
    kitchenAcceptedAt: null,
    readyAt: null,
    deliveredAt: null,
    paidAt: null,
    ...overrides
  };
}

describe('Barra de Progresso Estilo Mercado Livre (30 min)', () => {
  it('calcula estágios e enchimento gradual ao longo de 30 minutos após aceite da cozinha', () => {
    const waiting = computeOrderProgress(makeOrder({ status: 'AGUARDANDO_COZINHA' }), Date.parse('2026-11-28T20:02:00.000Z'));
    expect(waiting.stepIndex).toBe(0);
    expect(waiting.percent).toBe(10);

    const acceptedAt = '2026-11-28T20:05:00.000Z';
    const startPrep = computeOrderProgress(
      makeOrder({ status: 'EM_PREPARO', kitchenAcceptedAt: acceptedAt }),
      Date.parse(acceptedAt)
    );
    expect(startPrep.stepIndex).toBe(1);
    expect(startPrep.percent).toBe(18);
    expect(startPrep.remainingMinutes).toBe(30);

    const halfWay = computeOrderProgress(
      makeOrder({ status: 'EM_PREPARO', kitchenAcceptedAt: acceptedAt }),
      Date.parse('2026-11-28T20:20:00.000Z')
    );
    expect(halfWay.percent).toBeGreaterThan(50);
    expect(halfWay.remainingMinutes).toBe(15);

    const at30m = computeOrderProgress(
      makeOrder({ status: 'EM_PREPARO', kitchenAcceptedAt: acceptedAt }),
      Date.parse('2026-11-28T20:35:00.000Z')
    );
    expect(at30m.percent).toBe(95);
    expect(at30m.remainingMinutes).toBe(0);

    expect(computeOrderProgress(makeOrder({ status: 'PRONTO' })).percent).toBe(97);
    expect(computeOrderProgress(makeOrder({ status: 'ENTREGUE' })).percent).toBe(100);
    expect(computeOrderProgress(makeOrder({ status: 'CANCELADO' })).percent).toBe(0);
  });
});
