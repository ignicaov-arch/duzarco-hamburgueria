import { buildStaffClearCookie, PRIVATE_JSON_HEADERS } from '../../_auth';
import { PagesHandler } from '../../_types';

export const onRequestPost: PagesHandler = async ({ request }) => {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      ...PRIVATE_JSON_HEADERS,
      'Set-Cookie': buildStaffClearCookie(request.url)
    }
  });
};
