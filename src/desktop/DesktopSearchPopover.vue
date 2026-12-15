<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import iconSearch from '@iconify/icons-tabler/search';
import iconX from '@iconify/icons-tabler/x';
import iconFlame from '@iconify/icons-tabler/flame';
import iconClock from '@iconify/icons-tabler/clock';
import iconPlaylist from '@iconify/icons-tabler/playlist';
import type { HotSearchItem, PlaylistSummary } from '@/types/music';
import { kugouApi } from '@/services/kugou/kugouEngine';
import { echoSystem } from '@/native/echoSystem';
import { usePlaylistsStore } from '@/stores/playlists';
import { useSettingsStore } from '@/stores/settings';
import { useI18n } from '@/i18n';
import { isMacDesktopRuntime } from '@/platform/runtime';
import { useDesktopStore } from './desktopState';

const SEARCH_HISTORY_KEY = 'search.history.v1';

const route = useRoute();
const router = useRouter();
const playlistsStore = usePlaylistsStore();
const settings = useSettingsStore();
const desktop = useDesktopStore();
const { t } = useI18n();
const isMac = computed(() => desktop.windowState.platform === 'macos' || isMacDesktopRuntime());

const inputRef = ref<HTMLInputElement | null>(null);
const containerRef = ref<HTMLElement | null>(null);
const query = ref('');
const open = ref(false);
const history = ref<string[]>([]);
const hotItems = ref<HotSearchItem[]>([]);
const loadedHot = ref(false);

const matchingPlaylists = computed<PlaylistSummary[]>(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return [];
  return playlistsStore.playlists
    .filter((pl) => pl.name.toLowerCase().includes(q))
    .slice(0, 4);
});

const filteredHistory = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return history.value.slice(0, 6);
  return history.value.filter((h) => h.toLowerCase().includes(q)).slice(0, 5);
});

async function loadDropdownData() {
  const saved = await echoSystem.kvGetJson<string[]>(SEARCH_HISTORY_KEY, []);
  history.value = Array.isArray(saved) ? saved.slice(0, 12) : [];
  if (!loadedHot.value) {
    loadedHot.value = true;
    const tabs = await kugouApi.getHotSearchTabs().catch(() => []);
    hotItems.value = (tabs[0]?.items || []).slice(0, 8);
  }
}

function saveHistoryKeyword(kw: string) {
  const clean = kw.trim();
  if (!clean) return;
  const next = [clean, ...history.value.filter((h) => h !== clean)].slice(0, 12);
  history.value = next;
  void echoSystem.kvSetJson(SEARCH_HISTORY_KEY, next);
}

function submitSearch(raw?: string) {
  const kw = String(raw ?? query.value).trim();
  open.value = false;
  inputRef.value?.blur();
  if (!kw) {
    void router.push({ path: '/search' });
    return;
  }
  query.value = kw;
  saveHistoryKeyword(kw);
  void router.push({ path: '/search', query: { q: kw } });
}

function jumpPlaylist(pl: PlaylistSummary) {
  open.value = false;
  inputRef.value?.blur();
  void router.push({
    path: `/playlist/${encodeURIComponent(pl.globalCollectionId || pl.id)}`,
    query: {
      name: pl.name,
      cover: pl.coverUrl,
      count: String(pl.trackCount),
      listId: pl.listId || '',
      favorite: pl.isFavorite ? '1' : '0',
      owner: pl.isOwner === false ? '0' : '1',
      intro: pl.description || '',
      createUserId: pl.createUserId || '',
      createListId: pl.createListId || '',
    },
  });
}

function onFocus() {
  open.value = true;
  void loadDropdownData();
}

function onDocumentClick(e: MouseEvent) {
  if (!open.value) return;
  const target = e.target as Node | null;
  if (containerRef.value && target && !containerRef.value.contains(target)) {
    open.value = false;
  }
}

function clearInput() {
  query.value = '';
  inputRef.value?.focus();
  if (route.name === 'search' && route.query.q) {
    void router.replace({ path: '/search' });
  }
}

function removeHistoryKeyword(kw: string) {
  const next = history.value.filter((h) => h !== kw);
  history.value = next;
  void echoSystem.kvSetJson(SEARCH_HISTORY_KEY, next);
}

function clearAllHistory() {
  history.value = [];
  void echoSystem.kvSetJson(SEARCH_HISTORY_KEY, []);
}

function closePopover() {
  open.value = false;
  inputRef.value?.blur();
}

watch(
  () => [route.name, String(route.query.q || '')] as const,
  ([name, q]) => {
    if (name === 'search') {
      query.value = q;
    }
  },
  { immediate: true },
);

watch(
  () => desktop.searchInputFocusedSeq,
  () => {
    open.value = true;
    void loadDropdownData();
    inputRef.value?.focus();
    inputRef.value?.select();
  },
);

onMounted(() => {
  document.addEventListener('mousedown', onDocumentClick);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', onDocumentClick);
});
</script>

<template>
  <div
    ref="containerRef"
    class="relative"
    style="width: clamp(190px, 28vw, 400px);"
    data-desktop-search
    data-desktop-inline-search
  >
    <div
      class="dt-glass-pill-control h-[30px] px-3 rounded-full flex items-center gap-2 transition-all"
      :class="
        open
          ? 'ring-2 ring-[var(--accent)]/30 bg-[var(--bg-card)]/95'
          : 'hover:bg-[var(--dt-hover-row)]'
      "
    >
      <Icon
        :icon="iconSearch"
        class="w-3.5 h-3.5 shrink-0 transition-colors"
        :class="open ? 'am-accent-text' : 'text-[var(--text-tertiary)]'"
      />
      <input
        ref="inputRef"
        v-model="query"
        type="text"
        :placeholder="t('desktop.search.placeholder')"
        class="flex-1 min-w-0 bg-transparent border-0 outline-none text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
        @focus="onFocus"
        @keydown.enter.prevent="submitSearch()"
        @keydown.esc.stop="closePopover"
      />
      <button
        v-if="query"
        type="button"
        class="w-4 h-4 rounded-full bg-[var(--bg-subtle)] border-0 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
        :aria-label="t('desktop.search.clear')"
        @click="clearInput"
      >
        <Icon :icon="iconX" class="w-3 h-3" />
      </button>
      <kbd
        v-else
        class="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-medium text-[var(--text-tertiary)] bg-[var(--dt-canvas-solid)]/65 border border-[var(--dt-hairline)] leading-none select-none shrink-0"
      >
        {{ isMac ? '⌘ K' : 'Ctrl K' }}
      </kbd>
    </div>

    <!-- Floating Tahoe Liquid Glass Instant Search Popover (no fullscreen backdrop blur) -->
    <Transition name="dt-popover">
      <div
        v-if="open"
        class="dt-popover dt-popover-origin-top absolute left-0 right-0 top-[38px] rounded-[18px] p-3 z-[90] max-h-[420px] dt-scroll"
      >
        <button
          v-if="query.trim()"
          type="button"
          class="w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 border-0 bg-transparent hover:bg-[var(--dt-hover-row)] text-left text-[13px] font-medium text-[var(--text-primary)] cursor-pointer mb-1.5"
          @click="submitSearch()"
        >
          <Icon :icon="iconSearch" class="w-4 h-4 am-accent-text shrink-0" />
          <span class="truncate">{{ t('desktop.search.searchAll', { query: query.trim() }) }}</span>
        </button>

        <!-- Instant local playlist jump -->
        <div v-if="matchingPlaylists.length > 0" class="mb-2.5">
          <div class="px-2 pb-1 text-[11px] font-semibold text-[var(--text-tertiary)]">{{ t('desktop.search.playlistJump') }}</div>
          <button
            v-for="pl in matchingPlaylists"
            :key="pl.id"
            type="button"
            class="w-full px-2.5 py-1.5 rounded-xl flex items-center gap-2.5 border-0 bg-transparent hover:bg-[var(--dt-hover-row)] text-left cursor-pointer"
            @click="jumpPlaylist(pl)"
          >
            <Icon :icon="iconPlaylist" class="w-4 h-4 am-accent-text shrink-0" />
            <span class="text-[12.5px] font-medium text-[var(--text-primary)] truncate flex-1">{{ pl.name }}</span>
            <span class="text-[11px] text-[var(--text-tertiary)] shrink-0">{{ t('common.totalSongs', { count: pl.trackCount }) }}</span>
          </button>
        </div>

        <!-- Recent search history -->
        <div v-if="filteredHistory.length > 0" class="mb-2.5">
          <div class="px-2 pb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--text-tertiary)]">
            <span class="inline-flex items-center gap-1.5">
              <Icon :icon="iconClock" class="w-3.5 h-3.5" />
              <span>{{ t('desktop.search.recent') }}</span>
            </span>
            <button
              type="button"
              class="border-0 bg-transparent text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer px-1"
              @click="clearAllHistory"
            >
              清空
            </button>
          </div>
          <div class="flex flex-wrap gap-1.5 px-1">
            <span
              v-for="item in filteredHistory"
              :key="item"
              class="inline-flex items-center rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--dt-selected-row)] transition-colors group"
            >
              <button
                type="button"
                class="pl-2.5 pr-1.5 py-1 border-0 bg-transparent text-[12px] font-medium text-[var(--text-primary)] cursor-pointer"
                @click="submitSearch(item)"
              >
                {{ item }}
              </button>
              <button
                type="button"
                class="pr-1.5 py-1 border-0 bg-transparent text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center opacity-70 group-hover:opacity-100"
                :aria-label="`移除 ${item}`"
                @click.stop="removeHistoryKeyword(item)"
              >
                <Icon :icon="iconX" class="w-3 h-3" />
              </button>
            </span>
          </div>
        </div>

        <!-- Trending / hot search (respects desktopShowSearchHotwords preference) -->
        <div v-if="settings.desktopShowSearchHotwords && hotItems.length > 0">
          <div class="px-2 pb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-tertiary)]">
            <Icon :icon="iconFlame" class="w-3.5 h-3.5 text-[#ff5e3a]" />
            <span>{{ t('desktop.search.trending') }}</span>
          </div>
          <div class="grid grid-cols-2 gap-1">
            <button
              v-for="(hot, idx) in hotItems"
              :key="hot.keyword"
              type="button"
              class="px-2.5 py-1.5 rounded-xl flex items-center gap-2 border-0 bg-transparent hover:bg-[var(--dt-hover-row)] text-left cursor-pointer min-w-0"
              @click="submitSearch(hot.keyword)"
            >
              <span
                class="w-4 text-[11px] font-bold shrink-0 text-center"
                :class="idx < 3 ? 'am-accent-text' : 'text-[var(--text-tertiary)]'"
              >
                {{ idx + 1 }}
              </span>
              <span class="text-[12.5px] font-medium text-[var(--text-primary)] truncate">{{ hot.keyword }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
