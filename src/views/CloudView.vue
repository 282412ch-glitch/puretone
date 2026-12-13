<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import iconChevronLeft from '@iconify/icons-tabler/chevron-left';
import iconCloud from '@iconify/icons-tabler/cloud';
import iconPlayerPlayFilled from '@iconify/icons-tabler/player-play-filled';
import iconRefresh from '@iconify/icons-tabler/refresh';
import iconSearch from '@iconify/icons-tabler/search';
import iconTrash from '@iconify/icons-tabler/trash';
import iconX from '@iconify/icons-tabler/x';
import type { CloudSongItem } from '@/types/music';
import { kugouApi } from '@/services/kugou/kugouEngine';
import { formatBytes } from '@/services/update/updateService';
import { hydrateCloudSongCovers } from '@/desktop/desktopCoverHydrator';
import { useAccountsStore } from '@/stores/accounts';
import { usePlayerStore } from '@/stores/player';
import { useUiStore } from '@/stores/ui';
import { useI18n } from '@/i18n';
import { useCollapsingTitle } from '@/composables/useCollapsingTitle';
import { echoSystem } from '@/native/echoSystem';
import SongRow from '@/components/SongRow.vue';

const router = useRouter();
const accounts = useAccountsStore();
const player = usePlayerStore();
const ui = useUiStore();
const { t } = useI18n();
const { largeTitleOpacity, compactTitleOpacity, headerGlassActive, onScroll } = useCollapsingTitle();

const songs = ref<CloudSongItem[]>([]);
const totalCount = ref(0);
const usedBytes = ref(0);
const maxBytes = ref(0);
const loading = ref(false);
const searchQuery = ref('');
const deletingId = ref('');

let coverAbort = { aborted: false };

const filteredSongs = computed(() => {
  const kw = searchQuery.value.trim().toLowerCase();
  if (!kw) return songs.value;
  return songs.value.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.artist.toLowerCase().includes(kw) ||
      s.album.toLowerCase().includes(kw),
  );
});

const storagePercent = computed(() => {
  if (!maxBytes.value || maxBytes.value <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((usedBytes.value / maxBytes.value) * 100)));
});

function patchCloudCover(songKey: string, coverUrl: string) {
  const idx = songs.value.findIndex((s) => (s.hash || s.kvId || s.id).toLowerCase() === songKey);
  if (idx >= 0) {
    songs.value[idx] = { ...songs.value[idx], coverUrl };
  }
}

async function loadCloudSongs() {
  coverAbort.aborted = true;
  if (!accounts.isLoggedIn) {
    songs.value = [];
    totalCount.value = 0;
    return;
  }
  loading.value = true;
  try {
    const res = await kugouApi.getCloudSongs(1, 100);
    songs.value = res.songs;
    totalCount.value = res.total;
    if (res.usedSizeBytes) usedBytes.value = res.usedSizeBytes;
    if (res.maxSizeBytes) maxBytes.value = res.maxSizeBytes;

    const sig = { aborted: false };
    coverAbort = sig;
    void hydrateCloudSongCovers(songs.value, patchCloudCover, sig);
  } catch (err: any) {
    ui.showToast(err?.message || '拉取音乐云盘失败，请稍后重试');
  } finally {
    loading.value = false;
  }
}

async function playCloudAt(idx: number) {
  const item = filteredSongs.value[idx];
  if (!item) return;
  echoSystem.haptic('light');
  if (item.hash) {
    try {
      const url = await kugouApi.getCloudSongUrl(item.hash, {
        albumAudioId: item.mixSongId,
        name: item.title,
      });
      if (url) {
        const list = filteredSongs.value.map((s, i) =>
          i === idx ? { ...s, resolvedUrl: url, sourceTag: '音乐云盘' } : s,
        );
        void player.playQueue(list, idx);
        return;
      }
    } catch {
      // fallback to standard resolver
    }
  }
  void player.playQueue(filteredSongs.value, idx);
}

async function removeCloudSong(item: CloudSongItem) {
  const fid = item.kvId || item.fileId;
  if (!fid || deletingId.value) return;
  echoSystem.haptic('medium');
  deletingId.value = String(fid);
  try {
    const ok = await kugouApi.deleteCloudSongs([fid], item.mixSongId ? [item.mixSongId] : []);
    if (ok) {
      songs.value = songs.value.filter((s) => (s.kvId || s.fileId) !== fid);
      totalCount.value = Math.max(0, totalCount.value - 1);
      ui.showToast('已从音乐云盘删除');
    } else {
      ui.showToast('删除云盘曲目失败');
    }
  } catch {
    ui.showToast('删除云盘曲目失败，请检查网络');
  } finally {
    deletingId.value = '';
  }
}

onMounted(() => void loadCloudSongs());
watch(() => accounts.activeAccount?.userid, () => void loadCloudSongs());
onUnmounted(() => {
  coverAbort.aborted = true;
});
</script>

<template>
  <div class="h-full flex flex-col relative bg-[var(--bg-canvas)]" data-mobile-cloud-view>
    <header class="sticky-bar" :class="{ 'sticky-glass': headerGlassActive }">
      <div class="h-11 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          class="flex items-center gap-0.5 text-[16px] font-medium am-accent-text bg-transparent border-0 p-1 am-tap shrink-0"
          @click="router.back()"
        >
          <Icon :icon="iconChevronLeft" class="w-6 h-6" />
          <span>{{ t('common.back') }}</span>
        </button>
        <span
          class="text-[16px] font-semibold truncate flex-1 text-center text-[var(--text-primary)] pointer-events-none"
          :style="{ opacity: compactTitleOpacity }"
        >
          音乐云盘
        </span>
        <button
          type="button"
          class="w-9 h-9 rounded-full flex items-center justify-center am-accent-text bg-transparent border-0 am-tap shrink-0"
          aria-label="刷新云盘"
          :disabled="loading"
          @click="loadCloudSongs"
        >
          <Icon :icon="iconRefresh" class="w-5 h-5" :class="{ 'animate-spin': loading }" />
        </button>
      </div>
    </header>

    <div class="flex-1 am-scroll pb-48" @scroll.passive="onScroll">
      <div class="px-5 pt-[calc(var(--safe-top)+48px)] pb-2">
        <h1
          class="text-[32px] font-bold tracking-[-0.025em] leading-none text-[var(--text-primary)]"
          :style="{ opacity: largeTitleOpacity }"
        >
          音乐云盘
        </h1>
        <p class="text-[13px] text-[var(--text-secondary)] mt-1.5 tabular-nums">
          {{
            accounts.isLoggedIn
              ? `${totalCount || songs.length} 首云盘曲目${maxBytes > 0 ? ` · 已用 ${formatBytes(usedBytes)} / ${formatBytes(maxBytes)}` : ''}`
              : '登录酷狗账号后同步你的私人云盘曲库'
          }}
        </p>

        <!-- Compact storage progress bar when quota info is available -->
        <div v-if="accounts.isLoggedIn && maxBytes > 0" class="mt-2.5">
          <div class="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              class="h-full rounded-full am-accent-bg transition-all duration-300"
              :style="{ width: `${storagePercent}%` }"
            />
          </div>
        </div>
      </div>

      <!-- Not Logged In State -->
      <div v-if="!accounts.isLoggedIn" class="px-5 mt-6">
        <div class="rounded-[22px] bg-[var(--bg-card)] border border-[var(--hairline)] p-6 text-center space-y-3">
          <div class="w-12 h-12 rounded-2xl bg-[var(--accent)]/12 am-accent-text mx-auto flex items-center justify-center">
            <Icon :icon="iconCloud" class="w-6 h-6" />
          </div>
          <div class="text-[16px] font-semibold text-[var(--text-primary)]">登录查看你的音乐云盘</div>
          <p class="text-[13px] text-[var(--text-secondary)] leading-relaxed m-0">
            同步酷狗账号内的私有上传音频，无视版权限制随时在手机与电脑端流式播放。
          </p>
          <button
            type="button"
            class="mt-1 h-10 px-6 rounded-full am-accent-bg text-[14px] font-semibold border-0 am-tap"
            @click="ui.loginModalOpen = true"
          >
            立即登录
          </button>
        </div>
      </div>

      <template v-else>
        <!-- Quick Actions & Search -->
        <div class="px-5 mt-3 space-y-3">
          <div class="flex items-center gap-2.5">
            <button
              type="button"
              class="flex-1 h-11 rounded-[14px] am-accent-bg text-[14.5px] font-semibold border-0 flex items-center justify-center gap-2 shadow-sm am-tap disabled:opacity-45"
              :disabled="!filteredSongs.length"
              @click="playCloudAt(0)"
            >
              <Icon :icon="iconPlayerPlayFilled" class="w-4.5 h-4.5" />
              <span>播放全部</span>
            </button>
          </div>

          <div
            v-if="songs.length > 0"
            class="h-9.5 rounded-[12px] bg-[var(--bg-subtle)] px-3 flex items-center gap-2"
          >
            <Icon :icon="iconSearch" class="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="在云盘中搜索歌名或歌手…"
              class="flex-1 bg-transparent border-0 outline-none text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] min-w-0"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="w-5 h-5 rounded-full bg-[var(--text-tertiary)]/30 text-[var(--bg-canvas)] border-0 flex items-center justify-center p-0 am-tap"
              @click="searchQuery = ''"
            >
              <Icon :icon="iconX" class="w-3 h-3" />
            </button>
          </div>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="loading && !songs.length" class="px-5 mt-4 space-y-3">
          <div v-for="i in 6" :key="i" class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-[8px] bg-[var(--bg-subtle)] animate-pulse shrink-0" />
            <div class="flex-1 space-y-1.5">
              <div class="h-3.5 w-3/5 rounded bg-[var(--bg-subtle)] animate-pulse" />
              <div class="h-3 w-2/5 rounded bg-[var(--bg-subtle)] animate-pulse" />
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="!filteredSongs.length" class="px-5 mt-8 text-center">
          <div class="rounded-[22px] bg-[var(--bg-card)] border border-[var(--hairline)] p-6 space-y-2">
            <Icon :icon="iconCloud" class="w-9 h-9 text-[var(--text-tertiary)] mx-auto" />
            <div class="text-[15px] font-semibold text-[var(--text-primary)]">
              {{ searchQuery ? '未找到匹配的云盘歌曲' : '音乐云盘暂时为空' }}
            </div>
            <p class="text-[12.5px] text-[var(--text-secondary)] m-0">
              {{ searchQuery ? '试试换个关键词检索' : '你在酷狗官方或桌面端上传的云盘曲目会自动同步到这里' }}
            </p>
          </div>
        </div>

        <!-- Cloud Song List -->
        <div v-else class="mt-3">
          <div
            v-for="(item, idx) in filteredSongs"
            :key="item.kvId || item.hash || item.id || idx"
            class="relative flex items-center"
          >
            <div class="flex-1 min-w-0">
              <SongRow
                :song="item"
                :show-cover="true"
                @play="playCloudAt(idx)"
              />
            </div>
            <button
              v-if="item.kvId || item.fileId"
              type="button"
              class="w-9 h-9 mr-2 rounded-full bg-transparent border-0 text-[var(--text-tertiary)] hover:text-[#ff3b30] flex items-center justify-center shrink-0 am-tap"
              :disabled="deletingId === String(item.kvId || item.fileId)"
              aria-label="从云盘删除"
              @click.stop="removeCloudSong(item)"
            >
              <Icon :icon="iconTrash" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
