export interface LyricsRequestSongIdentity {
  id?: string | null;
  hash?: string | null;
}

/**
 * A lyric response is usable only while it is still the newest request and still belongs to
 * the active playback track. Native track events and service reconciliation can request lyrics
 * for different songs under the same playback sequence, so the sequence alone is insufficient.
 */
export function canApplyLyricsResponse(options: {
  requestSeq: number;
  latestRequestSeq: number;
  requestedTrackSeq: number;
  currentTrackSeq: number;
  requestedSong: LyricsRequestSongIdentity;
  currentSong?: LyricsRequestSongIdentity | null;
}): boolean {
  if (options.requestSeq !== options.latestRequestSeq) return false;
  if (options.requestedTrackSeq !== options.currentTrackSeq) return false;
  if (!options.currentSong || options.requestedSong.id !== options.currentSong.id) return false;
  return (options.requestedSong.hash || '').toLowerCase() === (options.currentSong.hash || '').toLowerCase();
}
