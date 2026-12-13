<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import iconArrowLeft from '@iconify/icons-tabler/arrow-left';
import iconBolt from '@iconify/icons-tabler/bolt';
import iconDevices from '@iconify/icons-tabler/devices';
import iconHeart from '@iconify/icons-tabler/heart';
import iconHeartFilled from '@iconify/icons-tabler/heart-filled';
import iconLanguage from '@iconify/icons-tabler/language';
import iconList from '@iconify/icons-tabler/list';
import iconMicrophone from '@iconify/icons-tabler/microphone-2';
import iconMusic from '@iconify/icons-tabler/music';
import iconPlayerPauseFilled from '@iconify/icons-tabler/player-pause-filled';
import iconPlayerPlayFilled from '@iconify/icons-tabler/player-play-filled';
import iconPlayerSkipBackFilled from '@iconify/icons-tabler/player-skip-back-filled';
import iconPlayerSkipForwardFilled from '@iconify/icons-tabler/player-skip-forward-filled';
import type { LyricWord } from '@/types/music';
import { usePlayerStore } from '@/stores/player';
import { useSettingsStore } from '@/stores/settings';
import { useUiStore } from '@/stores/ui';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'open-remote'): void;
}>();

const player = usePlayerStore();
const settings = useSettingsStore();
const ui = useUiStore();

const lyricsPaneRef = ref<HTMLElement | null>(null);
const rightPaneMode = ref<'lyrics' | 'queue'>('lyrics');
const nowMs = ref(0);
let tickTimer: ReturnType<typeof setInterval> | null = null;

const song = computed(() => player.currentSong);
const isAccompany = computed(() => settings.songEffectId === 'accompany');

const lyricLines = computed(() => player.lyrics.lines || []);
const durationMs = computed(() => Math.max(1, player.durationMs || (song.value?.duration || 0) * 1000));

const activeLineIndex = computed(() => {
  const lines = lyricLines.value;
  if (!lines.length) return -1;
  const t = nowMs.value + 70;
  let lo = 0;
  let hi = lines.length - 1;
  let ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].startMs <= t) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
});

const progressPct = computed(() => Math.max(0, Math.min(100, (nowMs.value / durationMs.value) * 100)));

const climaxBandStyle = computed(() => {
  const c = player.climaxRange;
  if (!c || durationMs.value <= 0) return null;
  const left = Math.max(0, Math.min(96, (c.startMs / durationMs.value) * 100));
  const width = Math.max(3, Math.min(100 - left, ((c.endMs - c.startMs) / durationMs.value) * 100));
  return { left: `${left}%`, width: `${width}%` };
});

function formatTime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function getWordSweepStyle(w: LyricWord): Record<string, string> {
  const elapsed = nowMs.value - w.startMs;
  const dur = Math.max(60, w.durationMs || 180);
  const pct = Math.max(0, Math.min(100, (elapsed / dur) * 100));
  return {
    backgroundImage: `linear-gradient(90deg, #ffffff ${pct.toFixed(1)}%, rgba(255, 255, 255, 0.36) ${pct.toFixed(1)}%)`,
  };
}

function jumpToClimax() {
  const c = player.climaxRange;
  if (!c) return;
  void player.seek(c.startMs);
  ui.showToast('已跳转至副歌高潮段');
}

async function toggleKtvAccompany() {
  const target = isAccompany.value ? 'off' : 'accompany';
  const ok = await player.applySongEffect(target);
  if (ok) {
    ui.showToast(target === 'accompany' ? '已切换至 KTV 纯伴奏模式' : '已恢复原唱人声');
  } else {
    ui.showToast('当前曲目暂不支持原唱/伴奏切换');
  }
}

function startTicker() {
  stopTicker();
  nowMs.value = player.getInterpolatedTimeMs();
  // Smooth 55ms tick strictly while KTV fullscreen stage is open (18fps word-by-word sweep)
  tickTimer = setInterval(() => {
    nowMs.value = player.getInterpolatedTimeMs();
  }, 55);
}

function stopTicker() {
  if (tickTimer) {
    clearInterval(tickTimer);
    tickTimer = null;
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      rightPaneMode.value = 'lyrics';
      startTicker();
    } else {
      stopTicker();
    }
  },
  { immediate: true },
);

watch(activeLineIndex, async (idx) => {
  if (!props.open || rightPaneMode.value !== 'lyrics' || idx < 0) return;
  await nextTick();
  const pane = lyricsPaneRef.value;
  if (!pane) return;
  const activeEl = pane.querySelector<HTMLElement>(`[data-tv-lyric-idx="${idx}"]`);
  if (activeEl) {
    const targetTop = Math.max(0, activeEl.offsetTop - pane.clientHeight * 0.36);
    pane.scrollTo({ top: targetTop, behavior: 'smooth' });
  }
});

onUnmounted(() => {
  stopTicker();
});
</script>

<template>
  <Transition name="tv-ktv-reveal" appear>
    <div v-if="open" class="tv-ktv-overlay" data-tv-scope="overlay" data-tv-ktv-stage>
    <div
      class="tv-ambient-bg"
      :style="song?.coverUrl ? { backgroundImage: `url(${JSON.stringify(song.coverUrl)})` } : undefined"
      aria-hidden="true"
    />
    <div class="tv-ambient-vignette" aria-hidden="true" />

    <!-- Left 38%: Giant Living-Room Artwork & KTV Controls -->
    <div class="tv-ktv-left">
      <div class="w-full flex items-center justify-between gap-2 mb-1">
        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          data-tv-autofocus
          @click="emit('close')"
        >
          <Icon :icon="iconArrowLeft" class="w-5 h-5" />
          <span>返回主页</span>
        </button>

        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          data-tv-ktv-remote
          @click="emit('open-remote')"
        >
          <Icon :icon="iconDevices" class="w-4.5 h-4.5" />
          <span>手机点歌</span>
        </button>
      </div>

      <img
        v-if="song?.coverUrl"
        :src="song.coverUrl"
        alt=""
        class="tv-ktv-cover"
      />
      <div
        v-else
        class="tv-ktv-cover flex items-center justify-center bg-white/10"
      >
        <Icon :icon="iconMusic" class="w-24 h-24 text-white/40" />
      </div>

      <div class="w-full max-w-[440px] space-y-1.5">
        <h2 class="text-[28px] font-bold text-white m-0 truncate">{{ song?.title || '等待点歌播放' }}</h2>
        <p class="text-[18px] text-white/72 m-0 truncate">{{ song?.artist || '弥音 MELUNE TV' }}</p>
        <div class="flex items-center justify-center gap-2 pt-1">
          <span class="px-3 py-1 rounded-full bg-white/12 text-[12.5px] font-semibold text-white/90">
            {{ player.sourceTag || player.activeStreamQuality?.toUpperCase() || 'FLAC' }}
          </span>
          <span
            v-if="isAccompany"
            class="px-3 py-1 rounded-full bg-emerald-500/25 text-[12.5px] font-semibold text-emerald-300"
          >
            KTV 伴奏中
          </span>
          <button
            v-if="player.climaxRange"
            type="button"
            class="px-3 py-1 rounded-full border-0 bg-amber-400/22 text-[12.5px] font-semibold text-amber-200 inline-flex items-center gap-1 cursor-pointer tv-focusable"
            data-tv-focusable
            @click="jumpToClimax"
          >
            <Icon :icon="iconBolt" class="w-3.5 h-3.5" />
            <span>跳副歌</span>
          </button>
        </div>
      </div>

      <!-- Wide 10-Foot Progress Bar with Climax Band -->
      <div class="w-full max-w-[440px] space-y-1.5">
        <div class="relative h-2 rounded-full bg-white/18 overflow-hidden">
          <div
            v-if="climaxBandStyle"
            class="absolute top-0 bottom-0 bg-amber-300/55"
            :style="climaxBandStyle"
          />
          <div
            class="relative h-full rounded-full bg-white transition-all duration-100"
            :style="{ width: `${progressPct}%` }"
          />
        </div>
        <div class="flex justify-between text-[13.5px] text-white/65 tabular-nums font-mono">
          <span>{{ formatTime(nowMs) }}</span>
          <span>{{ formatTime(durationMs) }}</span>
        </div>
      </div>

      <!-- Primary Remote Transport Controls -->
      <div class="flex items-center justify-center gap-4 pt-1">
        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          aria-label="上一首"
          @click="player.previous(true)"
        >
          <Icon :icon="iconPlayerSkipBackFilled" class="w-6 h-6" />
        </button>
        <button
          type="button"
          class="tv-dock-btn is-primary tv-focusable !h-16 !min-w-16 !px-6"
          data-tv-focusable
          aria-label="播放暂停"
          @click="player.togglePlay()"
        >
          <Icon :icon="player.isPlaying ? iconPlayerPauseFilled : iconPlayerPlayFilled" class="w-8 h-8" />
        </button>
        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          aria-label="下一首"
          @click="player.next()"
        >
          <Icon :icon="iconPlayerSkipForwardFilled" class="w-6 h-6" />
        </button>
      </div>

      <!-- KTV, Queue & Lyric Quick Pills -->
      <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          :class="{ '!bg-emerald-500/80': isAccompany }"
          data-tv-focusable
          data-tv-ktv-accompany
          @click="toggleKtvAccompany"
        >
          <Icon :icon="iconMicrophone" class="w-4.5 h-4.5" />
          <span>{{ isAccompany ? '切回原唱' : 'KTV 伴奏' }}</span>
        </button>

        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          :class="{ '!bg-white !text-[#090a0f]': rightPaneMode === 'queue' }"
          data-tv-focusable
          data-tv-ktv-queue-toggle
          @click="rightPaneMode = rightPaneMode === 'queue' ? 'lyrics' : 'queue'"
        >
          <Icon :icon="iconList" class="w-4.5 h-4.5" />
          <span>队列 ({{ player.queue.length }})</span>
        </button>

        <button
          v-if="song"
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          @click="player.toggleFavorite(song)"
        >
          <Icon
            :icon="player.isCurrentFavorite ? iconHeartFilled : iconHeart"
            class="w-4.5 h-4.5"
            :class="player.isCurrentFavorite ? 'text-[#fa2d48]' : ''"
          />
          <span>{{ player.isCurrentFavorite ? '已喜欢' : '喜欢' }}</span>
        </button>

        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          @click="settings.showTranslation = !settings.showTranslation"
        >
          <Icon :icon="iconLanguage" class="w-4.5 h-4.5" />
          <span>{{ settings.showTranslation ? '译文开' : '译文关' }}</span>
        </button>
      </div>
    </div>

    <!-- Right 62%: True Word-by-Word KRC Karaoke Sweep Lyrics OR In-Stage Up-Next Queue -->
    <Transition name="tv-pane-swap" mode="out-in">
      <div v-if="rightPaneMode === 'queue'" key="queue" class="tv-ktv-queue-pane" data-tv-ktv-queue-pane>
      <div class="flex items-center justify-between pb-3 mb-2 border-b border-white/12">
        <h3 class="text-[24px] font-extrabold text-white m-0">当前待播队列（{{ player.queue.length }}）</h3>
        <button
          type="button"
          class="tv-dock-btn tv-focusable"
          data-tv-focusable
          @click="rightPaneMode = 'lyrics'"
        >
          返回大屏歌词
        </button>
      </div>
      <div class="tv-ktv-queue-scroll">
        <button
          v-for="(item, idx) in player.queue"
          :key="`${item.hash || item.id}_${idx}`"
          type="button"
          class="tv-track-item tv-focusable shrink-0"
          :class="{ 'is-playing': idx === player.currentIndex }"
          data-tv-focusable
          @click="player.playQueue(player.queue, idx); rightPaneMode = 'lyrics'"
        >
          <span class="w-7 text-center text-[14px] font-mono tabular-nums text-white/50 shrink-0">{{ idx + 1 }}</span>
          <img v-if="item.coverUrl" :src="item.coverUrl" alt="" class="w-11 h-11 rounded-lg object-cover shrink-0" />
          <span v-else class="w-11 h-11 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
            <Icon :icon="iconMusic" class="w-5 h-5 text-white/45" />
          </span>
          <span class="flex-1 min-w-0">
            <span class="block text-[16px] font-bold text-white truncate">{{ item.title }}</span>
            <span class="block text-[13px] text-white/60 truncate mt-0.5">{{ item.artist }}</span>
          </span>
        </button>
      </div>
    </div>

      <div v-else key="lyrics" ref="lyricsPaneRef" class="tv-ktv-lyrics-pane">
      <div v-if="!lyricLines.length" class="h-full flex flex-col items-center justify-center text-white/55 gap-3">
        <Icon :icon="iconMusic" class="w-16 h-16 opacity-50" />
        <div class="text-[28px] font-semibold">纯音乐或正在获取逐字歌词…</div>
      </div>
      <div v-else>
        <div
          v-for="(line, idx) in lyricLines"
          :key="`${line.startMs}_${idx}`"
          :data-tv-lyric-idx="idx"
          class="tv-ktv-line"
          :class="{ 'is-active': idx === activeLineIndex }"
        >
          <div v-if="idx === activeLineIndex && line.words?.length" data-tv-ktv-word-sweep>
            <span
              v-for="(w, wi) in line.words"
              :key="`${w.startMs}_${wi}`"
              class="tv-ktv-word"
              :style="getWordSweepStyle(w)"
            >{{ w.text }}</span>
          </div>
          <div v-else>{{ line.text }}</div>
          <div v-if="settings.showTranslation && line.translation" class="tv-ktv-trans">
            {{ line.translation }}
          </div>
        </div>
      </div>
      </div>
    </Transition>
    </div>
  </Transition>
</template>
