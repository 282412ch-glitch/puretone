import { computed, ref, type ComputedRef, type Ref } from 'vue';

export interface ProgressiveRenderOptions {
  /** Initial number of DOM rows rendered immediately (default 120). */
  initial?: number;
  /** Number of rows appended on each expansion (default 120). */
  batchSize?: number;
  /** When focus/index comes within this many items of the end, expand ahead (default 20). */
  lookahead?: number;
  /** Pixel distance from scroll container bottom that triggers auto-expansion (default 380). */
  thresholdPx?: number;
}

export interface ProgressiveRenderController {
  limit: Ref<number>;
  visibleCount: ComputedRef<number>;
  hasMore: ComputedRef<boolean>;
  remainingCount: ComputedRef<number>;
  reset: () => void;
  expandMore: (step?: number) => boolean;
  ensureIndexVisible: (index: number) => boolean;
  handleScroll: (ev: Event) => boolean;
}

/**
 * Progressive DOM slicing controller for large playlists (1,500–5,000 tracks) on low-RAM
 * Android TV boxes and Car head-units. Keeps 100% of tracks in the data array for Play All /
 * Shuffle All while bounding rendered DOM nodes and expanding seamlessly on scroll or D-pad focus.
 */
export function useProgressiveRenderLimit(
  getTotalLength: () => number,
  options: ProgressiveRenderOptions = {},
): ProgressiveRenderController {
  const initial = Math.max(20, options.initial ?? 120);
  const batchSize = Math.max(20, options.batchSize ?? 120);
  const lookahead = Math.max(4, options.lookahead ?? 20);
  const thresholdPx = Math.max(80, options.thresholdPx ?? 380);

  const limit = ref(initial);

  const visibleCount = computed(() => Math.min(Math.max(0, getTotalLength()), limit.value));
  const hasMore = computed(() => Math.max(0, getTotalLength()) > limit.value);
  const remainingCount = computed(() => Math.max(0, getTotalLength() - limit.value));

  function reset() {
    limit.value = initial;
  }

  function expandMore(step = batchSize): boolean {
    const total = Math.max(0, getTotalLength());
    if (limit.value >= total) return false;
    limit.value = Math.min(total, limit.value + Math.max(1, step));
    return true;
  }

  function ensureIndexVisible(index: number): boolean {
    const total = Math.max(0, getTotalLength());
    if (limit.value >= total) return false;
    if (index + lookahead < limit.value) return false;
    const needed = Math.min(total, Math.max(limit.value + batchSize, index + batchSize));
    if (needed <= limit.value) return false;
    limit.value = needed;
    return true;
  }

  function handleScroll(ev: Event): boolean {
    if (!hasMore.value) return false;
    const el = ev.target as HTMLElement | null;
    if (!el) return false;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distFromBottom <= thresholdPx) {
      return expandMore();
    }
    return false;
  }

  return {
    limit,
    visibleCount,
    hasMore,
    remainingCount,
    reset,
    expandMore,
    ensureIndexVisible,
    handleScroll,
  };
}
