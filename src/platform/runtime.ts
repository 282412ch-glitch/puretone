import { Capacitor } from '@capacitor/core';

export type MeluneRuntime = 'android' | 'tauri' | 'web';
export type DeviceFormFactor = 'phone' | 'tablet' | 'car' | 'tv';
export type UiFormFactorOverride = 'auto' | 'mobile' | 'car' | 'tv';
export type ActiveShellMode = 'desktop' | 'mobile' | 'car' | 'tv';

export function sanitizeUiFormFactorMode(raw: unknown): UiFormFactorOverride {
  if (raw === 'mobile' || raw === 'car' || raw === 'tv') return raw;
  return 'auto';
}

export function resolveActiveShellMode(options: {
  override?: UiFormFactorOverride;
  detected?: DeviceFormFactor;
  search?: string;
  isDesktop?: boolean;
}): ActiveShellMode {
  const isDt = typeof options.isDesktop === 'boolean' ? options.isDesktop : isDesktopRuntime();
  if (isDt) return 'desktop';

  const rawSearch =
    typeof options.search === 'string'
      ? options.search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  if (rawSearch) {
    try {
      const qs = new URLSearchParams(rawSearch);
      if (qs.get('desktop') === '1') return 'desktop';
      const modeParam = (qs.get('mode') || '').trim().toLowerCase();
      if (modeParam === 'tv') return 'tv';
      if (modeParam === 'car') return 'car';
      if (modeParam === 'mobile') return 'mobile';
    } catch {
      // ignore invalid search
    }
  }

  const override = sanitizeUiFormFactorMode(options.override);
  if (override !== 'auto') return override;
  if (options.detected === 'tv') return 'tv';
  if (options.detected === 'car') return 'car';
  return 'mobile';
}

export interface TauriRuntimeHooks {
  invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  listen: <T>(event: string, handler: (payload: T) => void) => Promise<() => void>;
  convertFileSrc: (filePath: string) => string;
}

let testRuntimeOverride: MeluneRuntime | null = null;
let testTauriHooks: TauriRuntimeHooks | null = null;
let cachedTauriCore: typeof import('@tauri-apps/api/core') | null = null;
let cachedTauriEvent: typeof import('@tauri-apps/api/event') | null = null;

function hasTauriInternals(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.__TAURI_INTERNALS__ || w.__TAURI__);
}

/**
 * Unified platform runtime detector across Android (Capacitor), Desktop (Tauri v2), and Browser Preview.
 */
export function getMeluneRuntime(): MeluneRuntime {
  if (testRuntimeOverride) return testRuntimeOverride;
  if (hasTauriInternals()) return 'tauri';
  if (Capacitor.isNativePlatform()) return 'android';
  return 'web';
}

export function isDesktopRuntime(): boolean {
  return getMeluneRuntime() === 'tauri';
}

/**
 * True inside Tauri desktop app, OR when explicitly previewing the desktop UI in dev mode via `?desktop=1`.
 */
export function isDesktopUiMode(): boolean {
  if (isDesktopRuntime()) return true;
  if (typeof window !== 'undefined') {
    try {
      return new URLSearchParams(window.location.search).get('desktop') === '1';
    } catch {
      return false;
    }
  }
  return false;
}

export function isAndroidRuntime(): boolean {
  return getMeluneRuntime() === 'android';
}

export function isNativeAppRuntime(): boolean {
  return getMeluneRuntime() !== 'web';
}

async function loadTauriCore() {
  if (!cachedTauriCore) {
    cachedTauriCore = await import('@tauri-apps/api/core');
  }
  return cachedTauriCore;
}

async function loadTauriEvent() {
  if (!cachedTauriEvent) {
    cachedTauriEvent = await import('@tauri-apps/api/event');
  }
  return cachedTauriEvent;
}

export async function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (testTauriHooks) {
    return testTauriHooks.invoke<T>(cmd, args);
  }
  const core = await loadTauriCore();
  return core.invoke<T>(cmd, args);
}

export async function tauriListen<T>(event: string, handler: (payload: T) => void): Promise<() => void> {
  if (testTauriHooks) {
    return testTauriHooks.listen<T>(event, handler);
  }
  const ev = await loadTauriEvent();
  const unlisten = await ev.listen<T>(event, (e) => {
    handler(e.payload);
  });
  return () => {
    try {
      unlisten();
    } catch {
      // ignore unlisten failure during teardown
    }
  };
}

export function tauriConvertFileSrc(filePath: string): string {
  const clean = String(filePath || '').trim();
  if (!clean) return '';
  if (testTauriHooks) {
    return testTauriHooks.convertFileSrc(clean);
  }
  if (cachedTauriCore) {
    return cachedTauriCore.convertFileSrc(clean);
  }
  // Safe synchronous fallback before async import settles (Windows / POSIX asset protocol)
  const normalized = clean.replace(/\\/g, '/');
  return `http://asset.localhost/${encodeURIComponent(normalized)}`;
}

/**
 * Warm up Tauri core bindings early during desktop boot so synchronous convertFileSrc is ready immediately.
 */
export async function prewarmTauriBindings(): Promise<void> {
  if (!isDesktopRuntime() || testTauriHooks) return;
  await Promise.all([loadTauriCore(), loadTauriEvent()]).catch(() => {});
}

/**
 * Test-only hook for unit testing platform dispatch cleanly without mutating globals.
 */
export function __setMeluneRuntimeForTest(
  runtime: MeluneRuntime | null,
  hooks: TauriRuntimeHooks | null = null,
): void {
  testRuntimeOverride = runtime;
  testTauriHooks = hooks;
}
