import { ADDITIONS_DATA, CONDIMENT_OPTIONS, MONTE_BASE_ITEMS } from '../../src/shared/catalog/additions.data';
import { ALL_MENU_ITEMS } from '../../src/shared/catalog/pricing.rules';
import { ARCOS_NEIGHBORHOODS, getStoreLiveStatus, STORE_INFO } from '../../src/shared/catalog/store.config';
import { PagesHandler } from '../_types';

export const onRequestGet: PagesHandler = async () => {
  return new Response(
    JSON.stringify({
      store: STORE_INFO,
      liveStatus: getStoreLiveStatus(),
      neighborhoods: ARCOS_NEIGHBORHOODS,
      condiments: CONDIMENT_OPTIONS,
      monteBase: MONTE_BASE_ITEMS,
      additions: ADDITIONS_DATA,
      items: ALL_MENU_ITEMS
    }),
    {
      status: 200,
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
