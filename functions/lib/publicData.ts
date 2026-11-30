/**
 * The public view of a sheet tab, through the same edge cache as
 * /api/sheets/:tab (same cache key, so the two share entries and an admin
 * save clears both).
 */
import {
  type Env, getCredentials,
  fetchEvents, fetchAlbums, fetchTracklists, fetchSongs, fetchNews, fetchVenues, fetchPhotos,
} from './sheets';
import { sheetCacheKey, staleCacheKey, cacheBoth } from './edgeCache';
import { publicView } from './visibility';

const fetchers = {
  events: fetchEvents, albums: fetchAlbums, tracklists: fetchTracklists,
  songs: fetchSongs, news: fetchNews, venues: fetchVenues, photos: fetchPhotos,
} as const;
export type PublicTab = keyof typeof fetchers;

export async function readPublicTab(
  tab: PublicTab, origin: string, env: Env, waitUntil: (p: Promise<unknown>) => void,
): Promise<Record<string, any>[]> {
  const cache = (caches as unknown as { default: Cache }).default;
  const key = sheetCacheKey(origin, tab);
  const hit = await cache.match(key);
  if (hit) return hit.json();
  try {
    const { sheetId, email, privateKey } = getCredentials(env);
    const related = tab === 'tracklists' ? await fetchAlbums(sheetId, email, privateKey) : undefined;
    const data = publicView(tab, await fetchers[tab](sheetId, email, privateKey), related as never) as Record<string, any>[];
    cacheBoth(cache, origin, tab, JSON.stringify(data), waitUntil);
    return data;
  } catch (err) {
    // Google said no: the last good copy (see edgeCache.ts)
    const last = await cache.match(staleCacheKey(origin, tab));
    if (last) return last.json();
    throw err;
  }
}
