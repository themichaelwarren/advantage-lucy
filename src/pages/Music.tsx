import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Locale } from '../i18n/translations';
import { t } from '../i18n/translations';
import { useAlbums, useSongs, useTracklists } from '../hooks/useSheetData';
import type { Album, Song } from '../types';
import PageLoader from '../components/PageLoader';
import { normalize } from '../utils/text';
import { useQueryParam } from '../hooks/useQueryParam';
import PageTitle from '../components/PageTitle';
import { songTitle, songAltTitle, compareSongs, songSearchText, songQuery, localTitle, altTitle } from '../utils/songTitles';

type ReleaseSort = 'new' | 'old' | 'title';
const RELEASE_SORTS: ReleaseSort[] = ['new', 'old', 'title'];

interface Props {
  locale: Locale;
}

/**
 * Discography. Releases (list or cards) or every song A–Z, plus one search
 * box that finds songs and releases, including releases by any track on
 * them. Tab, sort and search live in the URL (?tab=songs&sort=old&q=…), so
 * links can go straight to them. Releases: newest first unless asked.
 */
export default function Music({ locale }: Props) {
  const s = t(locale);
  const prefix = `/${locale}`;
  const { albums, loading } = useAlbums();
  const { songs, loading: songsLoading } = useSongs();
  const { tracklists } = useTracklists();
  const [view, setView] = useState<'list' | 'card'>('list');
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'songs' ? 'songs' : 'releases';
  const sortParam = params.get('sort') as ReleaseSort;
  const sort: ReleaseSort = RELEASE_SORTS.includes(sortParam) ? sortParam : 'new';
  const [query, setQuery] = useQueryParam('q');
  const q = normalize(query);

  const setParam = (key: string, value: string) => {
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      return next;
    }, { replace: true });
  };

  // For each song: the release it first appeared on
  const firstRelease = useMemo(() => {
    const albumByTitle = new Map(albums.map(a => [a.title, a]));
    const when = (a?: Album) => (a ? a.date || a.year || '9999' : '9999');
    const m = new Map<string, Album>();
    for (const tr of tracklists) {
      const a = albumByTitle.get(tr.release);
      const key = normalize(tr.title || '');
      if (!a || !key) continue;
      if (!m.has(key) || when(a) < when(m.get(key))) m.set(key, a);
    }
    return m;
  }, [albums, tracklists]);

  // Track titles per release, for searching releases by song
  const tracksOf = useMemo(() => {
    const m = new Map<string, string[]>();
    tracklists.forEach(tr => m.set(tr.release, [...(m.get(tr.release) || []), tr.title]));
    return m;
  }, [tracklists]);

  // 50音順 by 読み on Japanese pages, A–Z by the English title on English pages
  const sortedSongs = useMemo(
    () => [...songs].filter(x => x.title && x.id).sort(compareSongs(locale)),
    [songs, locale],
  );

  // Any of the titles finds a song: シトラス, しとらす, citrus
  const songMatches = useMemo(() => {
    const sq = songQuery(query);
    return sq ? sortedSongs.filter(x => songSearchText(x).includes(sq)) : sortedSongs;
  }, [query, sortedSongs]);
  // 新しい順 / 古い順 / title (A–Z on English pages, 50音順 by 読み on Japanese ones)
  const sortedAlbums = useMemo(() => {
    const when = (a: Album) => a.date || a.year || '';
    const byTitle = compareSongs(locale);
    return [...albums].sort((x, y) => sort === 'title' ? byTitle(x, y) || when(x).localeCompare(when(y))
      : (sort === 'old' ? 1 : -1) * (when(x).localeCompare(when(y)) || byTitle(x, y)));
  }, [albums, sort, locale]);

  const releaseMatches = useMemo(() => {
    if (!q) return sortedAlbums.map(a => ({ album: a, tracks: [] as string[] }));
    return sortedAlbums
      .map(a => {
        const own = songSearchText(a).includes(songQuery(query)) || [a.label, a.year, a.number].some(x => x && normalize(x).includes(q));
        const tracks = (tracksOf.get(a.title) || []).filter(x => normalize(x).includes(q));
        return own || tracks.length ? { album: a, tracks: own ? [] : tracks } : null;
      })
      .filter((x): x is { album: Album; tracks: string[] } => !!x);
  }, [q, sortedAlbums, tracksOf]);

  if (loading) return <PageLoader locale={locale} />;

  const typeLabel = (a: Album) => s.music.types[a.type?.toLowerCase()] || a.type;

  const songRow = (x: Song) => {
    const first = firstRelease.get(normalize(x.title));
    return (
      <li key={x.id || `title:${x.title}`}>
        <Link to={`${prefix}/songs/${x.id}`} className="tl-row song-row">
          <span className="tl-main">
            <strong>{songTitle(x, locale)}{songAltTitle(x, locale) && <span className="song-alt-title">{songAltTitle(x, locale)}</span>}</strong>
            <span>
              {x.original_artist
                ? s.songs.coverOf.replace('{artist}', x.original_artist)
                : first ? `${localTitle(first, locale)}${first.year ? ` · ${first.year}` : ''}` : s.music.unreleased}
            </span>
          </span>
          {x.lyrics_doc_id && <span className="song-lyrics-tag">{s.music.lyricsTag}</span>}
        </Link>
      </li>
    );
  };

  const releaseList = (list: { album: Album; tracks: string[] }[]) => (
    view === 'list' || q ? (
      <>
        {list.map(({ album, tracks }) => (
          <Link to={`${prefix}/releases/${album.id}`} className="disco-item" key={album.id}>
            <div className="disco-cover">
              {album.coverUrl ? <img src={album.coverUrl} alt={localTitle(album, locale)} /> : <span>{album.title.slice(0, 2)}</span>}
            </div>
            <div>
              <h3>{localTitle(album, locale)}{altTitle(album, locale) && <span className="song-alt-title">{altTitle(album, locale)}</span>}</h3>
              <span className="year-label">{album.year}</span>
              {' · '}
              <span className="format-label">{typeLabel(album)}</span>
              {album.label && <span className="year-label"> · {album.label}</span>}
              {tracks.length > 0 && <span className="disco-track-match">{s.music.trackMatch}: {tracks.join(', ')}</span>}
            </div>
          </Link>
        ))}
      </>
    ) : (
      <div className="disco-grid">
        {list.map(({ album }, i) => (
          <Link
            to={`${prefix}/releases/${album.id}`}
            className="disco-card"
            key={album.id}
            style={{ transform: `rotate(${[-1.5, 1, -0.5, 1.5, -1, 0.8][i % 6]}deg)` }}
          >
            <div className="disco-card-cover">
              {album.coverUrl ? <img src={album.coverUrl} alt={localTitle(album, locale)} /> : <span>{album.title.slice(0, 2)}</span>}
            </div>
            <div className="disco-card-info">
              <h3>{localTitle(album, locale)}</h3>
              <span>{album.year} · {typeLabel(album)}</span>
            </div>
          </Link>
        ))}
      </div>
    )
  );

  return (
    <>
      <PageTitle title={s.nav.music} />
      <header className="news-detail-header">
        <h1 className="news-detail-title">{s.music.subtitle}</h1>
      </header>

      <div className="tl-toolbar music-toolbar">
        <input
          type="search"
          className="show-search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={s.music.search}
          aria-label={s.music.search}
        />
      </div>

      {q ? (
        // Searching: songs first (the usual reason to search), then releases
        <>
          {songMatches.length === 0 && releaseMatches.length === 0 && (
            <p className="events-empty-note">{s.music.noMatch.replace('{q}', query.trim())}</p>
          )}
          {songMatches.length > 0 && (
            <section className="music-results">
              <h2 className="section-label">{s.music.tabSongs} <span className="music-count">{songMatches.length}</span></h2>
              <ul className="tl-list">{songMatches.map(songRow)}</ul>
            </section>
          )}
          {releaseMatches.length > 0 && (
            <section className="music-results">
              <h2 className="section-label">{s.music.tabReleases} <span className="music-count">{releaseMatches.length}</span></h2>
              {releaseList(releaseMatches)}
            </section>
          )}
        </>
      ) : (
        <>
          <div className="filters-bar music-tabs-bar">
            <div className="music-tabs" role="tablist">
              {(['releases', 'songs'] as const).map(key => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={tab === key}
                  className={tab === key ? 'active' : ''}
                  onClick={() => setParam('tab', key === 'songs' ? 'songs' : '')}
                >
                  {key === 'songs' ? s.music.tabSongs : s.music.tabReleases}
                  <span className="music-count">{key === 'songs' ? sortedSongs.length : albums.length}</span>
                </button>
              ))}
            </div>
            {tab === 'releases' && (
              <div className="music-tools">
              <select
                className="tl-jump music-sort"
                value={sort}
                onChange={e => setParam('sort', e.target.value === 'new' ? '' : e.target.value)}
                aria-label={s.music.sortLabel}
              >
                <option value="new">{s.music.sortNew}</option>
                <option value="old">{s.music.sortOld}</option>
                <option value="title">{s.music.sortTitle}</option>
              </select>
              <div className="view-toggle">
                <button className={view === 'card' ? 'active' : ''} onClick={() => setView('card')} aria-pressed={view === 'card'} aria-label={s.music.viewGrid}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3z"/></svg><span className="view-label">{s.music.viewGrid}</span>
                </button>
                <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-pressed={view === 'list'} aria-label={s.music.viewList}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path fillRule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"/></svg><span className="view-label">{s.music.viewList}</span>
                </button>
              </div>
              </div>
            )}
          </div>

          {tab === 'songs'
            ? (songsLoading ? <PageLoader locale={locale} /> : <ul className="tl-list song-list">{sortedSongs.map(songRow)}</ul>)
            : releaseList(releaseMatches)}
        </>
      )}
    </>
  );
}
