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
      aligned = r.bottom > current.top - 10 && r.top < current.bottom + 10;
    } else if (direction === 'ArrowLeft') {
      primary = current.cx - r.cx;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cy - current.cy);
      aligned = r.bottom > current.top - 10 && r.top < current.bottom + 10;
    } else if (direction === 'ArrowDown') {
      primary = r.cy - current.cy;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cx - current.cx);
      aligned = r.right > current.left - 8 && r.left < current.right + 8;
    } else {
      primary = current.cy - r.cy;
      if (primary <= 4) continue;
      secondary = Math.abs(r.cx - current.cx);
      aligned = r.right > current.left - 8 && r.left < current.right + 8;
    }

    // Strongly reward elements overlapping along the perpendicular axis (natural grid row/col)
    const orthogonalWeight = aligned ? 0.55 : 2.3;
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
  isBlockedByGlobalModal?: () => boolean;
  onBack?: () => void;
  onMediaKey?: (key: 'MediaPlayPause' | 'MediaTrackNext' | 'MediaTrackPrevious') => void;
}

function isEditableInput(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || (el as HTMLElement).isContentEditable;
}

export function isConfirmRemoteKey(rawKey: string, keyCode?: number): boolean {
  if (rawKey === 'Enter' || rawKey === ' ' || rawKey === 'Select' || rawKey === 'Accept' || rawKey === 'Execute') {
    return true;
  }
  return keyCode === 13 || keyCode === 23 || keyCode === 66 || keyCode === 160;
}

export function useSpatialNav(options: UseSpatialNavOptions) {
  const zoneMemory = new Map<string, HTMLElement>();
  let currentFocusedEl: HTMLElement | null = null;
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

  function isElementFocusableInScope(el: HTMLElement | null, scope: HTMLElement | null): el is HTMLElement {
    if (!el || !scope || !el.isConnected || !scope.contains(el)) return false;
    if (!el.hasAttribute('data-tv-focusable')) return false;
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none';
  }

  function listFocusables(): HTMLElement[] {
    const scope = getActiveScope();
    if (!scope) return [];
    const nodes = Array.from(scope.querySelectorAll<HTMLElement>('[data-tv-focusable]'));
    return nodes.filter((el) => isElementFocusableInScope(el, scope));
  }

  function applyVirtualFocusClass(nextEl: HTMLElement | null) {
    if (currentFocusedEl && currentFocusedEl !== nextEl) {
      currentFocusedEl.classList.remove('is-tv-focused');
    }
    currentFocusedEl = nextEl;
    if (nextEl) {
      nextEl.classList.add('is-tv-focused');
    }
  }

  function focusElement(el: HTMLElement | null) {
    if (!el) return;
    applyVirtualFocusClass(el);
    try {
      el.focus({ preventScroll: true });
    } catch {
      try {
        el.focus();
      } catch {
        // Virtual focus class still keeps OK-key dispatch 100% functional on legacy TV WebViews
      }
    }
    const zone = el.closest<HTMLElement>('[data-tv-zone]')?.dataset.tvZone;
    if (zone) zoneMemory.set(zone, el);
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    } catch {
      try {
        el.scrollIntoView();
      } catch {
        // ignore legacy scrollIntoView errors
      }
    }
  }

  function resolveCurrentFocusable(focusables: HTMLElement[]): HTMLElement | null {
    const scope = getActiveScope();
    const rawActive = document.activeElement as HTMLElement | null;
    const activeClosest = rawActive?.closest?.<HTMLElement>('[data-tv-focusable]') ?? null;
    if (activeClosest && focusables.includes(activeClosest)) {
      if (currentFocusedEl !== activeClosest) applyVirtualFocusClass(activeClosest);
      return activeClosest;
    }
    if (currentFocusedEl && isElementFocusableInScope(currentFocusedEl, scope) && focusables.includes(currentFocusedEl)) {
      return currentFocusedEl;
    }
    return null;
  }

  function focusFirstInScope(preferredSelector?: string) {
    const scope = getActiveScope();
    if (!scope) return;
    if (preferredSelector) {
      const target = scope.querySelector<HTMLElement>(preferredSelector);
      if (target && isElementFocusableInScope(target, scope)) {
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

    const active = resolveCurrentFocusable(focusables);
    if (!active) {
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
    if (options.isBlockedByGlobalModal?.()) {
      return false;
    }

    const now = Date.now();
    // Deduplicate native dispatchKeyEvent + WebView synthetic keydown within 60ms
    if (!originalEvent) {
      lastHandledKey = rawKey;
      lastHandledAt = now;
    } else if (rawKey === lastHandledKey && now - lastHandledAt < 60) {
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

    const activeDom = document.activeElement as HTMLElement | null;
    const typing = isEditableInput(activeDom);

    if (rawKey === 'ArrowUp' || rawKey === 'ArrowDown' || rawKey === 'ArrowLeft' || rawKey === 'ArrowRight') {
      // Allow Left/Right cursor movement inside search input; Up/Down exits cleanly
      if (typing && (rawKey === 'ArrowLeft' || rawKey === 'ArrowRight')) {
        return false;
      }
      originalEvent?.preventDefault();
      return moveFocus(rawKey);
    }

    if (isConfirmRemoteKey(rawKey, originalEvent?.keyCode)) {
      if (typing) return false;
      const focusables = listFocusables();
      const target = resolveCurrentFocusable(focusables) || focusables[0] || null;
      if (target) {
        originalEvent?.preventDefault();
        focusElement(target);
        target.click();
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

  function onFocusIn(ev: FocusEvent) {
    const el = (ev.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tv-focusable]') ?? null;
    const scope = getActiveScope();
    if (el && isElementFocusableInScope(el, scope)) {
      applyVirtualFocusClass(el);
    }
  }

  onMounted(async () => {
    window.addEventListener('keydown', onWindowKeyDown, { passive: false });
    document.addEventListener('focusin', onFocusIn, true);
    removeNativeListener = await echoSystem.onTvKey((key) => {
      handleKeyName(key);
    });
    setTimeout(() => {
      if (!options.isBlockedByGlobalModal?.()) {
        focusFirstInScope('[data-tv-autofocus]');
      }
    }, 90);
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', onWindowKeyDown);
    document.removeEventListener('focusin', onFocusIn, true);
    applyVirtualFocusClass(null);
    removeNativeListener?.();
    removeNativeListener = null;
  });

  return {
    focusFirstInScope,
    focusElement,
    moveFocus,
    getCurrentFocusedElement: () => currentFocusedEl,
  };
}
