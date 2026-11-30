/**
 * /api/admin/site (admin only). Behind the admin sign-in (api/admin/_middleware.ts).
 * See functions/lib/site.ts.
 */
import { type Env, getCredentials } from '../../lib/sheets';
import { handleAdminSite } from '../../lib/site';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  const { sheetId, email, privateKey } = getCredentials(env);
  return handleAdminSite(request, { sheetId, saEmail: email, saKey: privateKey });
};
