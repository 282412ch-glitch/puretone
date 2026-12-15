import { onMounted, onUnmounted } from 'vue';
import { isMacDesktopRuntime } from '@/platform/runtime';

export type DesktopShortcutActionId =
  | 'togglePlay'
  | 'next'
  | 'previous'
  | 'seekForward'
  | 'seekBackward'
  | 'volumeUp'
  | 'volumeDown'
  | 'toggleMute'
  | 'focusSearch'
  | 'focusPageFilter'
  | 'locateCurrent'
  | 'toggleDesktopLyrics'
  | 'toggleFullscreen';

export const DEFAULT_DESKTOP_SHORTCUTS: Record<DesktopShortcutActionId, string> = {
  togglePlay: 'Space',
  seekBackward: 'ArrowLeft',
  seekForward: 'ArrowRight',
  previous: 'Mod+ArrowLeft',
  next: 'Mod+ArrowRight',
  volumeUp: 'Mod+ArrowUp',
  volumeDown: 'Mod+ArrowDown',
  locateCurrent: 'Mod+L',
  toggleDesktopLyrics: 'Mod+D',
  toggleMute: 'Mod+M',
  focusSearch: 'Mod+K',
  focusPageFilter: 'Mod+F',
  toggleFullscreen: 'F11',
};

export interface DesktopShortcutHandlers {
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  onFocusSearch: () => void;
  onToggleFullscreen: () => void;
  onEscape: () => void;
  onHistoryBack: () => void;
  onHistoryForward: () => void;
  onSeekForward?: () => void;
  onSeekBackward?: () => void;
  onLocateCurrent?: () => void;
  onToggleDesktopLyrics?: () => void;
  onToggleMute?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
  onFocusPageFilter?: () => void;
  isEnabled?: () => boolean;
  getCustomShortcuts?: () => Record<string, string>;
}

type KeyLikeEvent = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>;

const MODIFIER_ONLY_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta', 'OS', 'Dead', 'Process', 'Unidentified']);

export function normalizeEventMainKey(e: Pick<KeyboardEvent, 'key' | 'code'>): string | null {
  if (e.code === 'Space' || e.key === ' ') return 'Space';
  const raw = String(e.key || '').trim();
  if (!raw || MODIFIER_ONLY_KEYS.has(raw) || raw === 'Escape') return null;
  if (/^F([1-9]|1[0-2])$/i.test(raw)) return raw.toUpperCase();
  if (raw === 'ArrowLeft' || raw === 'ArrowRight' || raw === 'ArrowUp' || raw === 'ArrowDown') return raw;
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
}

/**
 * Formats a KeyboardEvent into a canonical portable combo string (e.g. "Mod+Shift+L", "Space", "F11").
 * Returns null for modifier-only or Escape presses.
 */
export function formatKeyboardEventToCombo(e: KeyLikeEvent): string | null {
  const main = normalizeEventMainKey(e);
  if (!main) return null;
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Mod');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  parts.push(main);
  return parts.join('+');
}

export function matchesShortcutCombo(e: KeyLikeEvent, combo: string): boolean {
  const clean = String(combo || '').trim();
  if (!clean) return false;
  const tokens = clean.split('+').map((s) => s.trim()).filter(Boolean);
  if (!tokens.length) return false;

  const needMod = tokens.includes('Mod') || tokens.includes('Ctrl') || tokens.includes('Meta');
  const needAlt = tokens.includes('Alt');
  const needShift = tokens.includes('Shift');
  const mainToken = tokens[tokens.length - 1];

  const hasMod = Boolean(e.ctrlKey || e.metaKey);
  if (hasMod !== needMod) return false;
  if (Boolean(e.altKey) !== needAlt) return false;
  if (Boolean(e.shiftKey) !== needShift) return false;

  const eventMain = normalizeEventMainKey(e);
  if (!eventMain) return false;
  return eventMain.toLowerCase() === mainToken.toLowerCase();
}

export function formatComboDisplay(combo: string, isMac = isMacDesktopRuntime()): string {
  const clean = String(combo || '').trim();
  if (!clean) return '';
  const mapToken = (tok: string): string => {
    if (tok === 'Mod') return isMac ? '⌘' : 'Ctrl';
    if (tok === 'Ctrl') return isMac ? '⌃' : 'Ctrl';
    if (tok === 'Alt') return isMac ? '⌥' : 'Alt';
    if (tok === 'Shift') return isMac ? '⇧' : 'Shift';
    if (tok === 'ArrowLeft') return '←';
    if (tok === 'ArrowRight') return '→';
    if (tok === 'ArrowUp') return '↑';
    if (tok === 'ArrowDown') return '↓';
    if (tok === 'Space') return 'Space';
    return tok;
  };
  return clean
    .split('+')
    .map((s) => mapToken(s.trim()))
    .join(' + ');
}

function comboSafeInInput(combo: string): boolean {
  return combo.includes('Mod+') || combo.includes('Alt+') || /^F([1-9]|1[0-2])$/i.test(combo);
}

export function isEditableKeyboardTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  const tag = String(el.tagName || '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
}

export function dispatchDesktopKeydown(
  e: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'target' | 'preventDefault'>,
  handlers: DesktopShortcutHandlers,
): boolean {
  const mod = e.ctrlKey || e.metaKey;
  const editable = isEditableKeyboardTarget(e.target);

  if (e.key === 'Escape') {
    e.preventDefault();
    handlers.onEscape();
    return true;
  }

  if (handlers.isEnabled && !handlers.isEnabled()) {
    return false;
  }

  const custom = handlers.getCustomShortcuts?.() || {};
  const comboOf = (id: DesktopShortcutActionId): string => custom[id] || DEFAULT_DESKTOP_SHORTCUTS[id];

  // Global-safe shortcuts (work even inside text inputs if bound with Mod/Alt/Fn)
  const searchCombo = comboOf('focusSearch');
  if ((!editable || comboSafeInInput(searchCombo)) && matchesShortcutCombo(e, searchCombo)) {
    e.preventDefault();
    handlers.onFocusSearch();
    return true;
  }

  const filterCombo = comboOf('focusPageFilter');
  if ((!editable || comboSafeInInput(filterCombo)) && matchesShortcutCombo(e, filterCombo)) {
    e.preventDefault();
    if (handlers.onFocusPageFilter) {
      handlers.onFocusPageFilter();
    } else {
      handlers.onFocusSearch();
    }
    return true;
  }

  const fsCombo = comboOf('toggleFullscreen');
  if ((!editable || comboSafeInInput(fsCombo)) && matchesShortcutCombo(e, fsCombo)) {
    e.preventDefault();
    handlers.onToggleFullscreen();
    return true;
  }

  if (mod && (e.key === '=' || e.key === '+')) {
    if (handlers.onZoomIn) {
      e.preventDefault();
      handlers.onZoomIn();
      return true;
    }
  }

  if (mod && e.key === '-') {
    if (handlers.onZoomOut) {
      e.preventDefault();
      handlers.onZoomOut();
      return true;
    }
  }

  if (mod && e.key === '0') {
    if (handlers.onZoomReset) {
      e.preventDefault();
      handlers.onZoomReset();
      return true;
    }
  }

  if (editable) return false;

  if (matchesShortcutCombo(e, comboOf('togglePlay'))) {
    e.preventDefault();
    handlers.onTogglePlay();
    return true;
  }

  if (handlers.onLocateCurrent && matchesShortcutCombo(e, comboOf('locateCurrent'))) {
    e.preventDefault();
    handlers.onLocateCurrent();
    return true;
  }

  if (handlers.onToggleDesktopLyrics && matchesShortcutCombo(e, comboOf('toggleDesktopLyrics'))) {
    e.preventDefault();
    handlers.onToggleDesktopLyrics();
    return true;
  }

  if (handlers.onToggleMute && matchesShortcutCombo(e, comboOf('toggleMute'))) {
    e.preventDefault();
    handlers.onToggleMute();
    return true;
  }

  if (matchesShortcutCombo(e, comboOf('next'))) {
    e.preventDefault();
    handlers.onNext();
    return true;
  }

  if (matchesShortcutCombo(e, comboOf('previous'))) {
    e.preventDefault();
    handlers.onPrevious();
    return true;
  }

  if (handlers.onSeekForward && matchesShortcutCombo(e, comboOf('seekForward'))) {
    e.preventDefault();
    handlers.onSeekForward();
    return true;
  }

  if (handlers.onSeekBackward && matchesShortcutCombo(e, comboOf('seekBackward'))) {
    e.preventDefault();
    handlers.onSeekBackward();
    return true;
  }

  if (matchesShortcutCombo(e, comboOf('volumeUp'))) {
    e.preventDefault();
    handlers.onVolumeUp();
    return true;
  }

  if (matchesShortcutCombo(e, comboOf('volumeDown'))) {
    e.preventDefault();
    handlers.onVolumeDown();
    return true;
  }

  if (e.altKey && e.key === 'ArrowLeft') {
    e.preventDefault();
    handlers.onHistoryBack();
    return true;
  }

  if (e.altKey && e.key === 'ArrowRight') {
    e.preventDefault();
    handlers.onHistoryForward();
    return true;
  }

  return false;
}

export function useDesktopShortcuts(handlers: DesktopShortcutHandlers) {
  function onKeydown(e: KeyboardEvent) {
    dispatchDesktopKeydown(e, handlers);
  }

  function onMouseUp(e: MouseEvent) {
    if (e.button === 3) {
      e.preventDefault();
      handlers.onHistoryBack();
    } else if (e.button === 4) {
      e.preventDefault();
      handlers.onHistoryForward();
    }
  }

  onMounted(() => {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('mouseup', onMouseUp);
  });

  onUnmounted(() => {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('mouseup', onMouseUp);
  });
}
