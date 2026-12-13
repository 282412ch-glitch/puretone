import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { applyLiquidGlassToDocument } from '@/utils/liquidGlassTheme';
import { isDirectAudioUri, isLanNasAudioUri, resolvePlayableStream } from '@/services/playback/urlResolver';
import { compareSemver } from '@/services/update/updateService';
import type { Song } from '@/types/music';

const ROOT = process.cwd();

describe('v2.8.0-beta.1 — OLED Dark Contrast, Liquid Glass 4-Tier Activation, PC Lossless NAS & Handoff Sync', () => {
  it('defines Tailwind v4 @custom-variant dark and semantic WCAG-AA OLED status variables without color-mix()', () => {
    const css = readFileSync(join(ROOT, 'src/styles/apple-music.css'), 'utf8');
    expect(css).toContain('@custom-variant dark (.dark &);');
    expect(css).toContain('--tone-success-fg: #4ade80;');
    expect(css).toContain('--tone-warning-fg: #fbbf24;');
    expect(css).toContain('--text-tertiary: #8e909e;');
    expect(css).not.toContain('color-mix(');
  });

  it('sets data-liquid-glass attribute on <html> when applying any of the 4 Tahoe glass presets', () => {
    const attrs = new Map<string, string>();
    const styles = new Map<string, string>();
    const prevDoc = (globalThis as any).document;
    (globalThis as any).document = {
      documentElement: {
        setAttribute: (k: string, v: string) => attrs.set(k, v),
        style: {
          setProperty: (k: string, v: string) => styles.set(k, v),
        },
      },
    };
    try {
      applyLiquidGlassToDocument('crystal', true);
      expect(attrs.get('data-liquid-glass')).toBe('crystal');
      expect(styles.get('--lg-blur')).toBe('30px');

      applyLiquidGlassToDocument('off', false);
      expect(attrs.get('data-liquid-glass')).toBe('off');
      expect(styles.get('--lg-blur')).toBe('0px');
    } finally {
      (globalThis as any).document = prevDoc;
    }
  });

  it('eliminates hardcoded am-accent-bg text-white and unreadable dark-green/orange hexes across all mobile views & components', () => {
    const dirs = [join(ROOT, 'src/components'), join(ROOT, 'src/views')];
    const violations: string[] = [];
    for (const dir of dirs) {
      for (const name of readdirSync(dir)) {
        if (!name.endsWith('.vue')) continue;
        const src = readFileSync(join(dir, name), 'utf8');
        if (src.includes('am-accent-bg text-white') || src.includes('bg-[var(--accent)] text-white')) {
          violations.push(`${name}: hardcoded text-white on dynamic accent`);
        }
        if (src.includes('#239941') || src.includes('#249c43') || src.includes('#c97200')) {
          violations.push(`${name}: hardcoded dim status hex`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps Mobile MELUNE Connect unified inside the 80vh swipe-down PluginDetailSheet & MobileConnectSheet drawers (never full-screen route jump)', () => {
    const runtimeSrc = readFileSync(join(ROOT, 'src/services/plugins/pluginRuntime.ts'), 'utf8');
    const pluginsStoreSrc = readFileSync(join(ROOT, 'src/stores/plugins.ts'), 'utf8');
    const detailSheetSrc = readFileSync(join(ROOT, 'src/components/PluginDetailSheet.vue'), 'utf8');
    const sheetSrc = readFileSync(join(ROOT, 'src/components/MobileConnectSheet.vue'), 'utf8');
    const panelSrc = readFileSync(join(ROOT, 'src/components/MobileConnectPanel.vue'), 'utf8');

    expect(runtimeSrc).toContain("if (entry.deviceConnect && isDesktopUiMode())");
    expect(pluginsStoreSrc).toContain("if (!isDesktopUiMode() && pluginRuntime.hasPluginCapability(pluginId, 'device.connect'))");
    expect(detailSheetSrc).toContain('<MobileConnectPanel');
    expect(detailSheetSrc).toContain('h-[80vh]');
    expect(sheetSrc).toContain('useDraggableSheet');
    expect(sheetSrc).toContain('h-[80vh]');
    expect(sheetSrc).toContain('<MobileConnectPanel');
    expect(sheetSrc).not.toContain("router.push('/connect')");
    expect(panelSrc).toContain('data-mobile-connect-tabs');
    expect(panelSrc).toContain('data-mobile-nas-browser');
    expect(panelSrc).not.toContain('color-mix(');
  });

  it('orders 2.8.1-beta.1 strictly above local 2.8.0 and 2.8.0-beta.1 under SemVer 2.0 so both devices receive OTA updates', () => {
    expect(compareSemver('2.8.1-beta.1', '2.8.0')).toBeGreaterThan(0);
    expect(compareSemver('2.8.1-beta.1', '2.8.0-beta.1')).toBeGreaterThan(0);
    expect(compareSemver('2.8.1-beta.1', '2.7.4')).toBeGreaterThan(0);
  });

  it('eliminates blind setTimeout(seek) handoff races across DesktopShell, MobileConnectPanel, and MeluneConnectView', () => {
    const files = [
      'src/desktop/DesktopShell.vue',
      'src/components/MobileConnectPanel.vue',
      'src/views/MeluneConnectView.vue',
    ];
    for (const rel of files) {
      const src = readFileSync(join(ROOT, rel), 'utf8');
      expect(src).toContain('applyHandoffState(');
      expect(src).not.toMatch(/setTimeout\(\(\) => void player\.seek\(/);
    }

    const playerSrc = readFileSync(join(ROOT, 'src/stores/player.ts'), 'utf8');
    expect(playerSrc).toContain('async function applyHandoffState(');
    expect(playerSrc).toContain('skipCrossfade: true');
  });

  it('recognizes RFC1918 LAN PC Lossless NAS stream URIs and resolves directly with zero disk cache', async () => {
    const validLan = 'http://192.168.1.24:43828/api/v1/stream/local?id=abc123&token=secret';
    const valid10 = 'http://10.0.0.5:43828/api/v1/stream/local?id=xyz&token=t';
    const badPublic = 'http://8.8.8.8:43828/api/v1/stream/local?id=xyz&token=t';
    const badPath = 'http://192.168.1.24:43828/etc/passwd';

    expect(isLanNasAudioUri(validLan)).toBe(true);
    expect(isLanNasAudioUri(valid10)).toBe(true);
    expect(isDirectAudioUri(validLan)).toBe(true);
    expect(isLanNasAudioUri(badPublic)).toBe(false);
    expect(isLanNasAudioUri(badPath)).toBe(false);

    const nasSong: Song = {
      id: 'nas_pc_1',
      hash: '',
      title: 'Hotel California (DSD64)',
      artist: 'Eagles',
      album: 'Hell Freezes Over',
      duration: 390,
      coverUrl: '',
      resolvedUrl: validLan,
      resolvedQuality: 'high',
      sourceTag: 'PC 无损 NAS · DSF',
    };
    const resolved = await resolvePlayableStream(nasSong, 'high');
    expect(resolved.url).toBe(validLan);
    expect(resolved.cacheKey).toBeUndefined();
    expect(resolved.sourceTag).toBe('PC 无损 NAS · DSF');
  });

  it('keeps PC Connect workbench free of hardcoded plugin IDs and exposes PC Lossless NAS card', () => {
    const pcConnect = readFileSync(join(ROOT, 'src/desktop/views/DesktopConnectView.vue'), 'utf8');
    expect(pcConnect).toContain('data-desktop-connect-nas-card');
    expect(pcConnect).toContain('data-desktop-connect-tabs');
    expect(pcConnect).not.toContain('melune-connect');
    expect(pcConnect).not.toContain('bg-[var(--accent)] text-white');
    expect(pcConnect).not.toContain('am-accent-bg text-white');
  });
});
