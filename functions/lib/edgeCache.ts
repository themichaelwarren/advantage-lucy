/**
 * Short edge cache for the public /api/sheets/* data, so most visits don't
 * wait on Google Sheets. Admin saves clear it (see api/admin/_middleware.ts),
 * so edits still show up straight away.
 */
export const SHEET_TABS = [
  'events', 'albums', 'tracklists', 'songs', 'people', 'setlists', 'news',
  'blog', 'photos', 'venues', 'areas', 'prefectures', 'countries', 'links', 'site',
];

// Served from the edge for this long; after that the next visit refetches
export const EDGE_TTL_SECONDS = 300;

export function sheetCacheKey(origin: string, tab: string): Request {
  return new Request(`${origin}/api/sheets/${tab}`, { method: 'GET' });
}

/**
 * The last good copy of each tab, kept for a week and never cleared by
 * saves: served when Google won't answer (too many reads in a minute, or
 * down), so the site shows slightly old data instead of an error.
 */
export const STALE_TTL_SECONDS = 7 * 24 * 3600;
export function staleCacheKey(origin: string, tab: string): Request {
  return new Request(`${origin}/api/sheets/${tab}?last-good`, { method: 'GET' });
}

/** Save a fresh answer twice: the short-lived copy and the last good one. */
export function cacheBoth(cache: Cache, origin: string, tab: string, body: string, waitUntil: (p: Promise<unknown>) => void) {
  waitUntil(cache.put(sheetCacheKey(origin, tab), new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=0, s-maxage=${EDGE_TTL_SECONDS}` } })));
  waitUntil(cache.put(staleCacheKey(origin, tab), new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=0, s-maxage=${STALE_TTL_SECONDS}` } })));
}

/** Clear every cached tab: one save can affect several (events join venues and areas). */
export async function purgeSheetCache(origin: string): Promise<void> {
  const cache = (caches as unknown as { default: Cache }).default;
  await Promise.all(SHEET_TABS.map(tab => cache.delete(sheetCacheKey(origin, tab))));
}
