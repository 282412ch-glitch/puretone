import { Capacitor } from '@capacitor/core';

export type MeluneRuntime = 'android' | 'ios' | 'tauri' | 'web';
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

/**
 * Returns true when switching to a large-screen shell (car / tv) on hardware that is NOT natively that form factor
 * (e.g., switching to Car or TV on a portrait phone), requiring explicit confirmation + 12s auto-revert guard.
 */
export function needsFormFactorSwitchConfirmation(
  targetMode: UiFormFactorOverride,
  detected: DeviceFormFactor,
): boolean {
  if (targetMode !== 'car' && targetMode !== 'tv') return false;
  return detected !== targetMode;
}

/**
 * Returns true when the user is manually previewing Car or TV on non-matching hardware so an always-visible
 * un-clippable escape control must remain accessible inside the safe area.
 */
export function isManualFormFactorPreview(options: {
  override: UiFormFactorOverride;
  detected: DeviceFormFactor;
  activeShell: ActiveShellMode;
}): boolean {
  if (options.activeShell !== 'car' && options.activeShell !== 'tv') return false;
  return options.override === options.activeShell && options.detected !== options.activeShell;
}

/**
 * Shows the floating "× 返回手机模式" escape pill ONLY when a portrait / narrow handheld manually
 * stays in Car or TV preview after confirming keep. On wide landscape screens (>= 840dp, e.g.
 * aftermarket car head units, projectors, TV boxes, or landscape tablets whose ROM impersonates
 * a tablet), hides the floating pill so it never obstructs the UI (Settings remains available).
 */
export function shouldShowFormFactorEscapePill(options: {
  override: UiFormFactorOverride;
  detected: DeviceFormFactor;
  activeShell: ActiveShellMode;
  viewportWidth: number;
  viewportHeight: number;
}): boolean {
  if (!isManualFormFactorPreview(options)) return false;
  const isWideLandscape =
    options.viewportWidth >= 840 && options.viewportWidth > options.viewportHeight;
  return !isWideLandscape;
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
 * Unified platform runtime detector across Android (Capacitor), iOS (Capacitor),
 * Desktop (Tauri v2 Windows/macOS), and Browser Preview.
 */
export function getMeluneRuntime(): MeluneRuntime {
  if (testRuntimeOverride) return testRuntimeOverride;
  if (hasTauriInternals()) return 'tauri';
  if (Capacitor.isNativePlatform()) {
    return Capacitor.getPlatform() === 'ios' ? 'ios' : 'android';
  }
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

export function isIosRuntime(): boolean {
  return getMeluneRuntime() === 'ios';
}

/**
 * True inside native iOS Capacitor app, OR when explicitly previewing iOS UI via `?platform=ios`.
 */
export function isIosUiMode(): boolean {
  if (isIosRuntime()) return true;
  if (typeof window !== 'undefined') {
    try {
      return new URLSearchParams(window.location.search).get('platform')?.toLowerCase() === 'ios';
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * True inside macOS Tauri desktop app, OR when previewing macOS desktop chrome via `?desktop=1&os=macos`.
 */
export function isMacDesktopRuntime(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const qs = new URLSearchParams(window.location.search);
      const osParam = qs.get('os')?.toLowerCase();
      if (osParam === 'macos' || osParam === 'mac') return true;
      if (osParam === 'windows' || osParam === 'win') return false;
    } catch {
      // ignore
    }
  }
  if (!isDesktopRuntime()) return false;
  if (typeof navigator !== 'undefined') {
    const plat = `${navigator.platform || ''} ${navigator.userAgent || ''}`.toLowerCase();
    return plat.includes('mac') && !plat.includes('iphone') && !plat.includes('ipad');
  }
  return false;
}

/**
 * True on Apple hardware (iOS / iPadOS / macOS) where Apple Metal WKWebView accelerates
 * high-saturation backdrop blur & live optical refraction at locked 120Hz ProMotion.
 */
export function isApplePlatform(): boolean {
  return isIosUiMode() || isMacDesktopRuntime();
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
