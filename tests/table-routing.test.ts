import { describe, expect, it } from 'vitest';
import { buildCustomerUrl, parseAppLocation } from '../src/shared/catalog/table-routing';

describe('Roteamento Individual Travado (/mesa1 a /mesa10)', () => {
  it('resolve /mesa1 até /mesa10 e subrotas sem seletor manual', () => {
    for (let n = 1; n <= 10; n++) {
      expect(parseAppLocation(`/mesa${n}`)).toEqual({
        tableNumber: n,
        route: '/',
        operatorTable: 1
      });
    }
    expect(parseAppLocation('/mesa1/sacola')).toEqual({ tableNumber: 1, route: '/sacola', operatorTable: 1 });
    expect(parseAppLocation('/mesa2/pedidos')).toEqual({ tableNumber: 2, route: '/pedidos', operatorTable: 1 });
    expect(parseAppLocation('/mesa10/sobre/')).toEqual({ tableNumber: 10, route: '/sobre', operatorTable: 1 });
    expect(parseAppLocation('/mesa/4')).toEqual({ tableNumber: 4, route: '/', operatorTable: 1 });
  });

  it('rejeita mesas fora de 1..10, preserva raiz sem mesa e trata painel operador/cozinha', () => {
    expect(parseAppLocation('/')).toEqual({ tableNumber: null, route: '/', operatorTable: 1 });
    expect(parseAppLocation('/mesa0').tableNumber).toBeNull();
    expect(parseAppLocation('/mesa11').tableNumber).toBeNull();
    expect(parseAppLocation('/mesa99').tableNumber).toBeNull();
    expect(parseAppLocation('/operador/mesa/5')).toEqual({ tableNumber: null, route: '/operador', operatorTable: 5 });
    expect(parseAppLocation('/cozinha')).toEqual({ tableNumber: null, route: '/cozinha', operatorTable: 1 });

    expect(buildCustomerUrl('/', 1)).toBe('/mesa1');
    expect(buildCustomerUrl('/sacola', 3)).toBe('/mesa3/sacola');
    expect(buildCustomerUrl('/pedidos', 10)).toBe('/mesa10/pedidos');
    expect(buildCustomerUrl('/', null)).toBe('/');
    expect(buildCustomerUrl('/operador', 3)).toBe('/operador');
  });
});
