import { computed, nextTick, onActivated, onDeactivated, onMounted, ref } from 'vue';

export interface TitleCrossfadeState {
  largeTitleOpacity: number;
  compactTitleOpacity: number;
  headerGlassActive: boolean;
}

/**
 * Pure crossfade math guaranteeing a 12px zero-overlap dead zone:
 * - Large 34px title fades out completely across 0..24px (opacity = 0 at 24px).
 * - Compact 17px header title only begins fading in at 36px..54px.
 * Therefore largeTitleOpacity and compactTitleOpacity can NEVER both be > 0!
 */
export function computeTitleCrossfade(scrollTop: number): TitleCrossfadeState {
  const y = Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0);
  const largeTitleOpacity = Math.max(0, Math.min(1, 1 - y / 24));
  const compactTitleOpacity = Math.max(0, Math.min(1, (y - 36) / 18));
  const headerGlassActive = y > 26;
  return {
    largeTitleOpacity: Number(largeTitleOpacity.toFixed(3)),
    compactTitleOpacity: Number(compactTitleOpacity.toFixed(3)),
    headerGlassActive,
  };
}

export function useCollapsingTitle() {
  const scrollContainerRef = ref<HTMLElement | null>(null);
  const scrollTop = ref(0);
  let savedScrollTop = 0;

  const state = computed(() => computeTitleCrossfade(scrollTop.value));
  const largeTitleOpacity = computed(() => state.value.largeTitleOpacity);
  const compactTitleOpacity = computed(() => state.value.compactTitleOpacity);
  const headerGlassActive = computed(() => state.value.headerGlassActive);

  function syncFromElement(el?: HTMLElement | null) {
    const target = el ?? scrollContainerRef.value;
    const actual = target ? Math.max(0, target.scrollTop || 0) : 0;
    scrollTop.value = actual;
  }

  function onScroll(e: Event) {
    const el = e.target as HTMLElement | null;
    if (el && !scrollContainerRef.value) {
      scrollContainerRef.value = el;
    }
    const y = Math.max(0, el?.scrollTop ?? 0);
    scrollTop.value = y;
    savedScrollTop = y;
  }

  onMounted(() => {
    syncFromElement();
  });

  onDeactivated(() => {
    const el = scrollContainerRef.value;
    savedScrollTop = el ? Math.max(0, el.scrollTop || 0) : scrollTop.value;
  });

  // Guard against Chromium/Android WebView resetting KeepAlive container scrollTop to 0
  // without firing a scroll event (which previously left largeTitleOpacity stuck at 0 -> blank top gap).
  onActivated(() => {
    const restoreAndSync = () => {
      const el = scrollContainerRef.value;
      if (!el) {
        scrollTop.value = 0;
        return;
      }
      if (savedScrollTop > 0 && el.scrollTop === 0) {
        const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
        if (maxScroll > 0) {
          el.scrollTop = Math.min(savedScrollTop, maxScroll);
        }
      }
      syncFromElement(el);
    };
    void nextTick(() => {
      restoreAndSync();
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => syncFromElement());
      }
    });
  });

  return {
    scrollContainerRef,
    scrollTop,
    largeTitleOpacity,
    compactTitleOpacity,
    headerGlassActive,
    onScroll,
    syncFromElement,
  };
}
