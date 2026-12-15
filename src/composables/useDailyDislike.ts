import { ref } from 'vue';
import type { Song } from '@/types/music';
import { echoSystem } from '@/native/echoSystem';
import { kugouApi } from '@/services/kugou/kugouEngine';
import { useUiStore } from '@/stores/ui';

const DAILY_DISLIKED_KV_KEY = 'daily.disliked.v1';
const MAX_STORED_DISLIKES = 200;

export function getDailyDislikeKey(song: Pick<Song, 'id' | 'hash' | 'title' | 'artist'>): string {
  const hash = String(song.hash || '').trim().toUpperCase();
  if (hash) return `h:${hash}`;
  const id = String(song.id || '').trim();
  if (id) return `i:${id}`;
  return `t:${String(song.title || '').trim()}::${String(song.artist || '').trim()}`;
}

const dislikedKeySet = ref<Set<string>>(new Set());
let loadedOnce = false;

export function useDailyDislike() {
  async function ensureDislikedLoaded() {
    if (loadedOnce) return;
    loadedOnce = true;
    const saved = await echoSystem.kvGetJson<string[]>(DAILY_DISLIKED_KV_KEY, []).catch(() => []);
    if (Array.isArray(saved)) {
      dislikedKeySet.value = new Set(saved.filter((k) => typeof k === 'string' && k.length > 0));
    }
  }

  function filterDailySongs(list: Song[]): Song[] {
    if (!dislikedKeySet.value.size) return list;
    return list.filter((s) => !dislikedKeySet.value.has(getDailyDislikeKey(s)));
  }

  async function markNotInterested(song: Song): Promise<{ syncedOfficial: boolean }> {
    await ensureDislikedLoaded();
    const key = getDailyDislikeKey(song);
    const next = new Set(dislikedKeySet.value);
    next.add(key);
    const trimmed = Array.from(next).slice(-MAX_STORED_DISLIKES);
    dislikedKeySet.value = new Set(trimmed);
    void echoSystem.kvSetJson(DAILY_DISLIKED_KV_KEY, trimmed).catch(() => {});

    let syncedOfficial = false;
    try {
      const res = await kugouApi.dislikeDailyRecommendSong(song);
      syncedOfficial = Boolean(res?.ok);
    } catch {
      syncedOfficial = false;
    }

    const ui = useUiStore();
    ui.showToast(
      syncedOfficial
        ? `已移除「${song.title}」，并同步不感兴趣反馈至酷狗推荐`
        : `已移除「${song.title}」，将减少此类歌曲推荐`,
    );
    return { syncedOfficial };
  }

  function resetForTest() {
    loadedOnce = false;
    dislikedKeySet.value = new Set();
  }

  return {
    dislikedKeySet,
    ensureDislikedLoaded,
    filterDailySongs,
    markNotInterested,
    resetForTest,
  };
}
