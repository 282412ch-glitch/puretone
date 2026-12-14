import type { PlaylistSortMode, PlaylistSummary, Song } from '@/types/music';
import { kugouApi } from '@/services/kugou/kugouEngine';
import {
  getPlaylistCacheKey,
  recordPlaylistCoversFromSongs,
} from '@/services/playback/playlistCoverResolver';
import {
  readPlaylistSnapshot,
  readPlaylistSortPref,
  shouldSyncPlaylistSnapshot,
  sortPlaylistSongs,
  writePlaylistSnapshot,
} from '@/services/playback/playlistSnapshotCache';

export interface PlaylistLoadUpdate {
  songs: Song[];
  total: number;
  loadedCount: number;
  syncing: boolean;
  fromCache: boolean;
  done: boolean;
}

export interface LoadFullPlaylistDeps {
  readSortPref: typeof readPlaylistSortPref;
  readSnapshot: typeof readPlaylistSnapshot;
  writeSnapshot: typeof writePlaylistSnapshot;
  shouldSync: typeof shouldSyncPlaylistSnapshot;
  recordCovers: typeof recordPlaylistCoversFromSongs;
  fetchAllTracks: typeof kugouApi.fetchAllPlaylistTracks;
}

const defaultDeps: LoadFullPlaylistDeps = {
  readSortPref: readPlaylistSortPref,
  readSnapshot: readPlaylistSnapshot,
  writeSnapshot: writePlaylistSnapshot,
  shouldSync: shouldSyncPlaylistSnapshot,
  recordCovers: recordPlaylistCoversFromSongs,
  fetchAllTracks: (opts) => kugouApi.fetchAllPlaylistTracks(opts),
};

export interface LoadFullPlaylistOptions {
  forceRefresh?: boolean;
  defaultSort?: PlaylistSortMode;
  maxPages?: number;
  signal?: { aborted: boolean };
  onUpdate?: (update: PlaylistLoadUpdate) => void;
  onFavoritesSynced?: (listId: string, songs: Song[], globalCollectionId: string) => void;
  deps?: Partial<LoadFullPlaylistDeps>;
}

/**
 * Unified 0ms SQLite snapshot + full multi-page streaming loader shared by Android Car & TV.
 * Mirrors Phone PlaylistDetailView & PC DesktopPlaylistView so opening any playlist (even 1,500+
 * tracks) renders cached tracks immediately and streams 100% of remaining pages safely.
 */
export async function loadFullPlaylistWithSnapshot(
  playlist: PlaylistSummary,
  options: LoadFullPlaylistOptions = {},
): Promise<{ songs: Song[]; total: number; fromCache: boolean }> {
  const deps: LoadFullPlaylistDeps = { ...defaultDeps, ...(options.deps || {}) };
  const sig = options.signal ?? { aborted: false };
  const isFav = Boolean(playlist.isFavorite);
  const cacheKey = getPlaylistCacheKey({
    id: playlist.id,
    globalCollectionId: playlist.globalCollectionId,
    listId: playlist.listId,
  });

  const sortMode = await deps.readSortPref(cacheKey, isFav, options.defaultSort ?? 'default').catch(
    () => (isFav ? 'newest' : options.defaultSort ?? 'default') as PlaylistSortMode,
  );
  if (sig.aborted) return { songs: [], total: playlist.trackCount || 0, fromCache: false };

  const snap = await deps.readSnapshot(cacheKey).catch(() => null);
  if (sig.aborted) return { songs: [], total: playlist.trackCount || 0, fromCache: false };

  const cachedSongs = snap?.songs?.length ? sortPlaylistSongs(snap.songs, sortMode) : [];
  const hadLocal = cachedSongs.length > 0;
  const expectedTotal = Math.max(playlist.trackCount || 0, snap?.totalCount || 0, cachedSongs.length);
  const needsSync =
    Boolean(options.forceRefresh) ||
    deps.shouldSync(snap, {
      totalVer: playlist.totalVer,
      trackCount: playlist.trackCount,
    });

  if (hadLocal) {
    options.onUpdate?.({
      songs: cachedSongs,
      total: expectedTotal,
      loadedCount: cachedSongs.length,
      syncing: needsSync,
      fromCache: true,
      done: !needsSync,
    });
    if (!needsSync) {
      return { songs: cachedSongs, total: expectedTotal, fromCache: true };
    }
  }

  let latestSongs = cachedSongs;
  let latestTotal = expectedTotal;

  try {
    const result = await deps.fetchAllTracks({
      globalCollectionId: playlist.globalCollectionId || undefined,
      listId: playlist.listId || undefined,
      expectedCount: expectedTotal,
      maxPages: options.maxPages ?? 40,
      signal: sig,
      onProgress(batch, total, done) {
        if (sig.aborted) return;
        const nextTotal = Math.max(total, playlist.trackCount || 0, batch.length, latestTotal);
        latestTotal = nextTotal;
        const shouldEmitStreamedList = !hadLocal || done || batch.length >= cachedSongs.length;
        if (shouldEmitStreamedList) {
          latestSongs = sortPlaylistSongs(batch, sortMode);
        }
        options.onUpdate?.({
          songs: latestSongs,
          total: nextTotal,
          loadedCount: batch.length,
          syncing: !done,
          fromCache: hadLocal && !shouldEmitStreamedList,
          done,
        });
        if (batch.length >= 4 || done) {
          deps.recordCovers(cacheKey, batch);
        }
      },
    });

    if (sig.aborted) {
      return { songs: latestSongs, total: latestTotal, fromCache: hadLocal };
    }

    if (result.songs.length > 0) {
      const sortedFinal = sortPlaylistSongs(result.songs, sortMode);
      const finalTotal = Math.max(result.total, sortedFinal.length);
      latestSongs = sortedFinal;
      latestTotal = finalTotal;
      deps.recordCovers(cacheKey, result.songs);
      void deps.writeSnapshot(cacheKey, result.songs, finalTotal, playlist.totalVer);
      if (isFav && playlist.listId) {
        options.onFavoritesSynced?.(playlist.listId, result.songs, playlist.globalCollectionId);
      }
      options.onUpdate?.({
        songs: sortedFinal,
        total: finalTotal,
        loadedCount: sortedFinal.length,
        syncing: false,
        fromCache: false,
        done: true,
      });
      return { songs: sortedFinal, total: finalTotal, fromCache: false };
    }
  } catch {
    // Graceful degradation: preserve cached snapshot if available, always finish syncing state.
  }

  if (!sig.aborted) {
    options.onUpdate?.({
      songs: latestSongs,
      total: Math.max(latestTotal, latestSongs.length),
      loadedCount: latestSongs.length,
      syncing: false,
      fromCache: hadLocal,
      done: true,
    });
  }
  return { songs: latestSongs, total: Math.max(latestTotal, latestSongs.length), fromCache: hadLocal };
}
