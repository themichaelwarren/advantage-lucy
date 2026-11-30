/**
 * Site-wide settings the band picks in the admin (サイト設定), in a "Site"
 * tab of the sheet: one row per setting, `key` and `value`. The public
 * /api/sheets/site serves only the keys listed here; /api/admin/site
 * (behind the admin sign-in) reads and writes them. The tab is created on
 * the first save.
 *
 * logo: which header logo (an id from src/utils/logos.ts)
 */
import { listPrivate, replacePrivate, json, type SheetContext } from './privateTab';

export const SITE_TAB = 'Site';
export const SITE_COLUMNS = ['key', 'value'] as const;
export const SITE_KEYS = ['logo'] as const;
export type SiteKey = typeof SITE_KEYS[number];
export type SiteSettings = Partial<Record<SiteKey, string>>;

const isKey = (k: string): k is SiteKey => (SITE_KEYS as readonly string[]).includes(k);

/** The known settings as { key: value }. {} before the tab exists. */
export async function fetchSite(sheetId: string, email: string, key: string): Promise<SiteSettings> {
  const rows = await listPrivate({ sheetId, saEmail: email, saKey: key }, SITE_TAB, SITE_COLUMNS);
  const out: SiteSettings = {};
  for (const r of rows) if (isKey(r.key)) out[r.key] = r.value;
  return out;
}

/**
 * /api/admin/site
 *   GET                  every setting
 *   PUT {key, value}     set one ('' clears it back to the default)
 */
export async function handleAdminSite(request: Request, ctx: SheetContext): Promise<Response> {
  try {
    if (request.method === 'GET') return json({ settings: await fetchSite(ctx.sheetId, ctx.saEmail, ctx.saKey) });
    if (request.method === 'PUT') {
      const body = await request.json() as { key?: string; value?: string };
      if (!body.key || !isKey(body.key)) return json({ error: 'Unknown setting' }, 400);
      const value = String(body.value ?? '').trim().slice(0, 200);
      if (body.key === 'logo' && value && !/^[a-z0-9-]+$/.test(value)) return json({ error: 'Bad logo id' }, 400);
      await replacePrivate(ctx, SITE_TAB, SITE_COLUMNS, body.key, value ? [{ value }] : []);
      return json({ ok: true, settings: await fetchSite(ctx.sheetId, ctx.saEmail, ctx.saKey) });
    }
    return json({ error: 'Method not allowed' }, 405);
  } catch (err) {
    return json({ error: String(err) }, 500);
  }
}
