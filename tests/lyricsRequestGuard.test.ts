import { describe, expect, it } from 'vitest';
import { canApplyLyricsResponse } from '../src/utils/lyricsRequestGuard';

describe('canApplyLyricsResponse', () => {
  const sameTrackRequest = {
    requestedTrackSeq: 8,
    currentTrackSeq: 8,
    requestedSong: { id: 'song-b', hash: 'BEEF' },
    currentSong: { id: 'song-b', hash: 'beef' },
  };

  it('rejects an older lyric request even when both requests share the native track sequence', () => {
    expect(canApplyLyricsResponse({
      ...sameTrackRequest,
      requestSeq: 4,
      latestRequestSeq: 5,
    })).toBe(false);
  });

  it('rejects a response after the active song changes before the request finishes', () => {
    expect(canApplyLyricsResponse({
      requestSeq: 5,
      latestRequestSeq: 5,
      requestedTrackSeq: 8,
      currentTrackSeq: 8,
      requestedSong: { id: 'song-a', hash: 'AAAA' },
      currentSong: { id: 'song-b', hash: 'BBBB' },
    })).toBe(false);
  });

  it('accepts only the latest response that still matches the active track identity', () => {
    expect(canApplyLyricsResponse({
      ...sameTrackRequest,
      requestSeq: 5,
      latestRequestSeq: 5,
    })).toBe(true);
  });
});
