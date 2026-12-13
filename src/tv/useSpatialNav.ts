import { onMounted, onUnmounted, type Ref } from 'vue';
import { echoSystem } from '@/native/echoSystem';

export type SpatialDirection = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

export interface SpatialRect {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
}

export interface SpatialCandidate<T = unknown> {
  item: T;
  rect: SpatialRect;
}

export function toSpatialRect(r: { left: number; top: number; width: number; height: number }): SpatialRect {
  const right = r.left + r.width;
  const bottom = r.top + r.height;
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
    right,
    bottom,
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
  };
}

/**
 * Pure geometric 4-way D-Pad spatial navigator (zero external dependencies).
 * Picks the closest candidate in the directional half-plane, heavily favoring elements
 * that share an overlapping alignment band on the orthogonal axis.
 */
export function findNextSpatialCandidate<T>(
  current: SpatialRect,
  candidates: Array<SpatialCandidate<T>>,
  direction: SpatialDirection,
): SpatialCandidate<T> | null {
  let best: SpatialCandidate<T> | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const cand of candidates) {
    const r = cand.rect;
    if (r.width <= 0 || r.height <= 0) continue;

    let primary = 0;
    let secondary = 0;
    let aligned = false;

    if (direction === 'ArrowRight') {
      primary = r.cx - current.cx;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cy - current.cy);
      aligned = r.bottom > current.top + 2 && r.top < current.bottom - 2;
    } else if (direction === 'ArrowLeft') {
      primary = current.cx - r.cx;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cy - current.cy);
      aligned = r.bottom > current.top + 2 && r.top < current.bottom - 2;
    } else if (direction === 'ArrowDown') {
      primary = r.cy - current.cy;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cx - current.cx);
      aligned = r.right > current.left + 2 && r.left < current.right - 2;
    } else {
      primary = current.cy - r.cy;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cx - current.cx);
      aligned = r.right > current.left + 2 && r.left < current.right - 2;
    }

    // Strongly reward elements overlapping along the perpendicular axis (natural grid row/col)
    const orthogonalWeight = aligned ? 0.65 : 2.6;
    const score = primary + secondary * orthogonalWeight;
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  return best;
}

export interface UseSpatialNavOptions {
  rootRef: Ref<HTMLElement | null>;
  isOverlayOpen?: () => boolean;
  onBack?: () => void;
  onMediaKey?: (key: 'MediaPlayPause' | 'MediaTrackNext' | 'MediaTrackPrevious') => void;
}

function isEditableInput(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || (el as HTMLElement).isContentEditable;
}

export function useSpatialNav(options: UseSpatialNavOptions) {
  const zoneMemory = new Map<string, HTMLElement>();
  let removeNativeListener: (() => void) | null = null;
  let lastHandledKey = '';
  let lastHandledAt = 0;

  function getActiveScope(): HTMLElement | null {
    const root = options.rootRef.value;
    if (!root) return null;
    if (options.isOverlayOpen?.()) {
      const overlay = root.querySelector<HTMLElement>('[data-tv-scope="overlay"]');
      if (overlay) return overlay;
    }
    return root;
  }

  function listFocusables(): HTMLElement[] {
    const scope = getActiveScope();
    if (!scope) return [];
    const nodes = Array.from(scope.querySelectorAll<HTMLElement>('[data-tv-focusable]'));
    return nodes.filter((el) => {
      if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const style = window.getComputedStyle(el);
      return style.visibility !== 'hidden' && style.display !== 'none';
    });
  }

  function focusElement(el: HTMLElement | null) {
    if (!el) return;
    el.focus({ preventScroll: true });
    const zone = el.closest<HTMLElement>('[data-tv-zone]')?.dataset.tvZone;
    if (zone) zoneMemory.set(zone, el);
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    } catch {
      el.scrollIntoView();
    }
  }

  function focusFirstInScope(preferredSelector?: string) {
    const scope = getActiveScope();
    if (!scope) return;
    if (preferredSelector) {
      const target = scope.querySelector<HTMLElement>(preferredSelector);
      if (target) {
        focusElement(target);
        return;
      }
    }
    const list = listFocusables();
    if (list.length > 0) focusElement(list[0]);
  }

  function moveFocus(direction: SpatialDirection): boolean {
    const focusables = listFocusables();
    if (!focusables.length) return false;

    const active = document.activeElement as HTMLElement | null;
    if (!active || !focusables.includes(active)) {
      focusElement(focusables[0]);
      return true;
    }

    const currentZone = active.closest<HTMLElement>('[data-tv-zone]')?.dataset.tvZone;
    if (currentZone) zoneMemory.set(currentZone, active);

    const currentRect = toSpatialRect(active.getBoundingClientRect());
    const candidates: Array<SpatialCandidate<HTMLElement>> = [];
    for (const el of focusables) {
      if (el === active) continue;
      candidates.push({ item: el, rect: toSpatialRect(el.getBoundingClientRect()) });
    }

    const next = findNextSpatialCandidate(currentRect, candidates, direction);
    if (!next) return false;

    // Restore zone memory when jumping back into the left navigation rail
    const nextZone = next.item.closest<HTMLElement>('[data-tv-zone]')?.dataset.tvZone;
    if (nextZone === 'rail' && currentZone !== 'rail') {
      const remembered = zoneMemory.get('rail');
      if (remembered && focusables.includes(remembered)) {
        focusElement(remembered);
        return true;
      }
    }

    focusElement(next.item);
    return true;
  }

  function handleKeyName(rawKey: string, originalEvent?: KeyboardEvent): boolean {
    const now = Date.now();
    // Deduplicate native dispatchKeyEvent + WebView synthetic keydown within 45ms
    if (!originalEvent) {
      lastHandledKey = rawKey;
      lastHandledAt = now;
    } else if (rawKey === lastHandledKey && now - lastHandledAt < 45) {
      originalEvent.preventDefault();
      return true;
    }

    if (
      rawKey === 'MediaPlayPause' ||
      rawKey === 'MediaTrackNext' ||
      rawKey === 'MediaTrackPrevious'
    ) {
      originalEvent?.preventDefault();
      options.onMediaKey?.(rawKey);
      return true;
    }

    const active = document.activeElement as HTMLElement | null;
    const typing = isEditableInput(active);

    if (rawKey === 'ArrowUp' || rawKey === 'ArrowDown' || rawKey === 'ArrowLeft' || rawKey === 'ArrowRight') {
      // Allow Left/Right cursor movement inside search input; Up/Down exits cleanly
      if (typing && (rawKey === 'ArrowLeft' || rawKey === 'ArrowRight')) {
        return false;
      }
      originalEvent?.preventDefault();
      return moveFocus(rawKey);
    }

    if (rawKey === 'Enter' || rawKey === ' ') {
      if (typing) return false;
      if (active && active.hasAttribute('data-tv-focusable')) {
        originalEvent?.preventDefault();
        active.click();
        return true;
      }
      return false;
    }

    if (rawKey === 'Escape' || rawKey === 'Backspace') {
      if (typing && rawKey === 'Backspace') return false;
      originalEvent?.preventDefault();
      options.onBack?.();
      return true;
    }

    return false;
  }

  function onWindowKeyDown(ev: KeyboardEvent) {
    handleKeyName(ev.key, ev);
  }

  onMounted(async () => {
    window.addEventListener('keydown', onWindowKeyDown, { passive: false });
    removeNativeListener = await echoSystem.onTvKey((key) => {
      handleKeyName(key);
    });
    setTimeout(() => {
      focusFirstInScope('[data-tv-autofocus]');
    }, 80);
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', onWindowKeyDown);
    removeNativeListener?.();
    removeNativeListener = null;
  });

  return {
    focusFirstInScope,
    focusElement,
    moveFocus,
  };
}
