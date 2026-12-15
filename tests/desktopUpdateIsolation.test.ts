import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockNativeHttp } = vi.hoisted(() => ({
  mockNativeHttp: vi.fn(),
}));

vi.mock('@/native/echoHttp', () => ({
  nativeHttpRequest: mockNativeHttp,
}));

import { __setMeluneRuntimeForTest } from '@/platform/runtime';
import {
  buildManifestCandidateUrls,
  checkForAppUpdate,
  parseLatestManifestJson,
  resolveUpdatePlatform,
} from '@/services/update/updateService';

describe('Desktop Update Channel Physical Isolation from Android APKs', () => {
  const kv = new Map<string, string>();

  beforeEach(() => {
    mockNativeHttp.mockReset();
    kv.clear();
    __setMeluneRuntimeForTest('tauri', {
      invoke: async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
        if (cmd === 'echo_kv_get') {
          const key = String(args?.key || '');
          return { value: kv.get(key) ?? null } as T;
        }
        if (cmd === 'echo_kv_set') {
          kv.set(String(args?.key || ''), String(args?.value || ''));
          return undefined as T;
        }
        if (cmd === 'echo_kv_delete') {
          kv.delete(String(args?.key || ''));
          return undefined as T;
        }
        return undefined as T;
      },
      listen: async () => () => {},
      convertFileSrc: (p) => p,
    });
  });

  afterEach(() => {
    __setMeluneRuntimeForTest(null);
  });

  it('auto-detects desktop/macos platform in Tauri runtime and android platform otherwise', () => {
    expect(['desktop', 'macos']).toContain(resolveUpdatePlatform());
    __setMeluneRuntimeForTest('android');
    expect(resolveUpdatePlatform()).toBe('android');
    __setMeluneRuntimeForTest('ios');
    expect(resolveUpdatePlatform()).toBe('ios');
    __setMeluneRuntimeForTest(null);
    expect(resolveUpdatePlatform()).toBe('android');
  });

  it('only emits desktop-latest.json / desktop-beta.json endpoints and NEVER touches Android manifests or APK Releases API', () => {
    const stableDesktop = buildManifestCandidateUrls('auto', 'https://mirror.example.com', 'stable', 'desktop');
    expect(stableDesktop.length).toBeGreaterThan(0);
    for (const ep of stableDesktop) {
      expect(ep.kind).toBe('manifest');
      expect(ep.url).toContain('desktop-latest.json');
      expect(ep.url).not.toMatch(/\/(?:latest|beta)\.json$/i);
      expect(ep.url).not.toContain('api.github.com');
    }

    const betaDesktop = buildManifestCandidateUrls('auto', '', 'beta', 'desktop');
    expect(betaDesktop.some((e) => e.url.includes('desktop-beta.json'))).toBe(true);
    for (const ep of betaDesktop) {
      expect(ep.kind).toBe('manifest');
      expect(ep.url).toMatch(/desktop-(?:beta|latest)\.json$/i);
      expect(ep.url).not.toContain('api.github.com');
    }
  });

  it('rejects Android APK manifests in desktop parser while accepting valid Windows installer manifests', () => {
    const androidPayload = JSON.stringify({
      version: '2.9.0',
      apkFileName: 'MELUNE-v2.9.0-release.apk',
      githubDownloadUrl: 'https://github.com/xhd2005/puretone/releases/download/v2.9.0/MELUNE-v2.9.0-release.apk',
    });
    expect(parseLatestManifestJson(androidPayload, 'desktop')).toBeNull();

    const desktopPayload = JSON.stringify({
      platform: 'desktop',
      version: '2.8.0',
      installerFileName: 'MELUNE-v2.8.0-x64-setup.exe',
      installerSizeBytes: 18_500_000,
      installerSha256: 'b'.repeat(64),
      installerDownloadUrl: 'https://github.com/xhd2005/puretone/releases/download/desktop-v2.8.0/MELUNE-v2.8.0-x64-setup.exe',
      releaseNotes: '桌面端新特性',
    });
    const parsed = parseLatestManifestJson(desktopPayload, 'desktop');
    expect(parsed).not.toBeNull();
    expect(parsed?.platform).toBe('desktop');
    expect(parsed?.version).toBe('2.8.0');
    expect(parsed?.apkFileName).toBe('MELUNE-v2.8.0-x64-setup.exe');
    expect(parsed?.githubDownloadUrl).toContain('.exe');
  });

  it('silently suppresses popups when desktop manifest is unpublished (404) without falling back to Android APK', async () => {
    mockNativeHttp.mockResolvedValue({
      status: 404,
      url: 'https://raw.githubusercontent.com/xhd2005/puretone/updates/desktop-latest.json',
      headers: {},
      setCookies: [],
      body: '404: Not Found',
      bodyEncoding: 'utf8',
    });

    const silentRes = await checkForAppUpdate({ silent: true, currentVersion: '2.7.4', platform: 'desktop' });
    expect(silentRes).toBeNull();

    const manualRes = await checkForAppUpdate({ silent: false, currentVersion: '2.7.4', platform: 'desktop' });
    expect(manualRes).not.toBeNull();
    expect(manualRes?.hasUpdate).toBe(false);
    expect(manualRes?.platform).toBe('desktop');
    expect(manualRes?.latestVersion).toBe('2.7.4');

    // Verify EVERY outgoing URL was strictly desktop-scoped
    const calledUrls = mockNativeHttp.mock.calls.map((c) => String(c[0]?.url || ''));
    expect(calledUrls.length).toBeGreaterThan(0);
    for (const url of calledUrls) {
      expect(url).toContain('desktop-latest.json');
      expect(url).not.toMatch(/\/latest\.json$/i);
      expect(url).not.toContain('api.github.com');
    }
  });

  it('returns desktop update info when a valid newer desktop-latest.json is available', async () => {
    mockNativeHttp.mockResolvedValue({
      status: 200,
      url: 'https://raw.githubusercontent.com/xhd2005/puretone/updates/desktop-latest.json',
      headers: {},
      setCookies: [],
      body: JSON.stringify({
        platform: 'desktop',
        version: '2.8.0',
        installerFileName: 'MELUNE-v2.8.0-x64-setup.exe',
        installerDownloadUrl: 'https://github.com/xhd2005/puretone/releases/download/v2.8.0/MELUNE-v2.8.0-x64-setup.exe',
        installerSha256: 'c'.repeat(64),
        releaseNotes: '桌面版优化',
      }),
      bodyEncoding: 'utf8',
    });

    const res = await checkForAppUpdate({ silent: true, currentVersion: '2.7.4', platform: 'desktop' });
    expect(res).not.toBeNull();
    expect(res?.hasUpdate).toBe(true);
    expect(res?.platform).toBe('desktop');
    expect(res?.latestVersion).toBe('2.8.0');
    expect(res?.apkFileName).toBe('MELUNE-v2.8.0-x64-setup.exe');
  });
});
