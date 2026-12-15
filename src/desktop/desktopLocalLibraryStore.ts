import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { LocalAudioFolderInfo, LocalAudioTrackInfo } from '@/native/echoSystem';
import { echoSystem } from '@/native/echoSystem';
import { isDesktopRuntime } from '@/platform/runtime';
import { useConnectStore } from '@/services/sync/meluneConnectService';

const FOLDERS_KV_KEY = 'desktop.localFolders.v1';
const CACHE_KV_KEY = 'desktop.localLibraryCache.v1';

interface CachedLocalLibrarySnapshot {
  folders: string[];
  tracks: LocalAudioTrackInfo[];
  discoveredFolders: LocalAudioFolderInfo[];
  scannedAt: number;
}

/**
 * Persistent Desktop Local / SMB / NAS Music Library Store (Issue #29 fix).
 * Keeps scanned tracks in memory across route changes AND persists a compact
 * metadata snapshot to SQLite KV so navigating away and back to Local Music
 * renders SMB/NAS libraries (800+ songs) in 0ms without triggering repeated scans.
 */
export const useDesktopLocalLibraryStore = defineStore('desktopLocalLibrary', () => {
  const scanning = ref(false);
  const hasScanned = ref(false);
  const hydrated = ref(false);
  const lastScannedAt = ref(0);
  const customFolders = ref<string[]>([]);
  const tracks = ref<LocalAudioTrackInfo[]>([]);
  const discoveredFolders = ref<LocalAudioFolderInfo[]>([]);

  let activeScanPromise: Promise<void> | null = null;

  async function persistFolders() {
    await echoSystem.kvSetJson(FOLDERS_KV_KEY, customFolders.value).catch(() => {});
  }

  async function persistSnapshot() {
    const compactTracks: LocalAudioTrackInfo[] = tracks.value.slice(0, 4000).map((t) => ({
      ...t,
      // Omit large inline base64 data URLs from SQLite snapshot so KV stays compact & instant
      coverDataUrl: undefined,
    }));
    const payload: CachedLocalLibrarySnapshot = {
      folders: [...customFolders.value],
      tracks: compactTracks,
      discoveredFolders: [...discoveredFolders.value],
      scannedAt: lastScannedAt.value || Date.now(),
    };
    await echoSystem.kvSetJson(CACHE_KV_KEY, payload).catch(() => {});
  }

  async function hydrateOnce() {
    if (hydrated.value) return;
    hydrated.value = true;
    const [savedFolders, savedCache] = await Promise.all([
      echoSystem.kvGetJson<string[]>(FOLDERS_KV_KEY, []).catch(() => []),
      echoSystem.kvGetJson<CachedLocalLibrarySnapshot | null>(CACHE_KV_KEY, null).catch(() => null),
    ]);

    if (Array.isArray(savedFolders)) {
      customFolders.value = savedFolders.filter((s) => typeof s === 'string' && s.trim().length > 0);
    }

    if (savedCache && Array.isArray(savedCache.tracks) && savedCache.tracks.length > 0) {
      const sameFolders =
        Array.isArray(savedCache.folders) &&
        savedCache.folders.length === customFolders.value.length &&
        savedCache.folders.every((f, idx) => f === customFolders.value[idx]);
      if (sameFolders) {
        tracks.value = savedCache.tracks;
        discoveredFolders.value = Array.isArray(savedCache.discoveredFolders) ? savedCache.discoveredFolders : [];
        lastScannedAt.value = Number(savedCache.scannedAt || 0);
        hasScanned.value = true;
        const connect = useConnectStore();
        void connect.syncPcLocalLibraryToNas(tracks.value);
      }
    }
  }

  async function scanLibrary(force = false): Promise<void> {
    if (!isDesktopRuntime()) return;
    if (activeScanPromise) {
      return activeScanPromise;
    }
    if (!force && hasScanned.value) {
      return;
    }

    scanning.value = true;
    activeScanPromise = (async () => {
      try {
        const res = await echoSystem.scanLocalAudio({
          minDurationSec: 5,
          limit: 4000,
          excludeRecordings: true,
          safTreeUris: customFolders.value.length ? customFolders.value : undefined,
        });
        tracks.value = res.tracks || [];
        discoveredFolders.value = res.folders || [];
        lastScannedAt.value = Date.now();
        hasScanned.value = true;
        await persistSnapshot();
        const connect = useConnectStore();
        void connect.syncPcLocalLibraryToNas(tracks.value);
      } finally {
        scanning.value = false;
        activeScanPromise = null;
      }
    })();

    return activeScanPromise;
  }

  async function ensureLoaded(): Promise<void> {
    await hydrateOnce();
    if (isDesktopRuntime() && !hasScanned.value && !tracks.value.length) {
      await scanLibrary(false);
    }
  }

  async function addCustomFolder(folderPath: string): Promise<void> {
    const clean = String(folderPath || '').trim();
    if (!clean) return;
    if (!customFolders.value.includes(clean)) {
      customFolders.value = [...customFolders.value, clean];
      await persistFolders();
    }
    await scanLibrary(true);
  }

  async function removeCustomFolder(folderPath: string): Promise<void> {
    customFolders.value = customFolders.value.filter((p) => p !== folderPath);
    await persistFolders();
    await scanLibrary(true);
  }

  function mergeTracks(incoming: LocalAudioTrackInfo[]) {
    if (!incoming.length) return;
    const existingIds = new Set(tracks.value.map((x) => x.id));
    tracks.value = [...incoming.filter((x) => !existingIds.has(x.id)), ...tracks.value];
    hasScanned.value = true;
    lastScannedAt.value = Date.now();
    void persistSnapshot();
  }

  return {
    scanning,
    hasScanned,
    lastScannedAt,
    customFolders,
    tracks,
    discoveredFolders,
    hydrateOnce,
    ensureLoaded,
    scanLibrary,
    addCustomFolder,
    removeCustomFolder,
    mergeTracks,
    persistSnapshot,
  };
});
