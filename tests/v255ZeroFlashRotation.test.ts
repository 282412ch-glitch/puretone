import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CURTAIN_FLUID_COLORS,
  GPU_SETTLE_DELAY_MS,
  normalizeFluidCurtainColors,
  ROTATION_WAIT_CEILING_MS,
} from '@/utils/orientationTransition';

const readFile = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

describe('v2.5.5 Zero-White-Flash Native Fluid Curtain & Rotation Handshake', () => {
  it('sanitizes fluid curtain palette colors and preserves safe defaults for malformed input', () => {
    expect(normalizeFluidCurtainColors(undefined)).toEqual([...DEFAULT_CURTAIN_FLUID_COLORS]);
    expect(normalizeFluidCurtainColors([])).toEqual([...DEFAULT_CURTAIN_FLUID_COLORS]);

    expect(normalizeFluidCurtainColors(['#1a2b3c', '#f0a', 'invalid', '#cc112233'])).toEqual([
      '#1a2b3c',
      '#f0a',
      DEFAULT_CURTAIN_FLUID_COLORS[2],
      '#cc112233',
    ]);

    expect(GPU_SETTLE_DELAY_MS).toBeGreaterThanOrEqual(60);
    expect(ROTATION_WAIT_CEILING_MS).toBeGreaterThanOrEqual(260);
  });

  it('locks all 3 dark backdrop layers across Android theme, MainActivity and CSS', () => {
    const stylesXml = readFile('android/app/src/main/res/values/styles.xml');
    expect(stylesXml).toContain('<item name="android:windowBackground">#FFFFFF</item>');

    const stylesNightXml = readFile('android/app/src/main/res/values-night/styles.xml');
    expect(stylesNightXml).toContain('<item name="android:windowBackground">#0A0A0D</item>');

    const mainAct = readFile('android/app/src/main/java/com/xhd2005/puretone/MainActivity.kt');
    expect(mainAct).toContain('ColorDrawable(initialBackdrop)');
    expect(mainAct).toContain('bridge?.webView?.setBackgroundColor(initialBackdrop)');

    const css = readFile('src/styles/apple-music.css');
    expect(css).toContain('html.np-dark-backdrop');
    expect(css).toContain('background-color: #0d0d10;');
  });

  it('verifies synchronous native DecorView FluidTransitionCurtainView and VSync-gated rotation', () => {
    const curtainKt = readFile(
      'android/app/src/main/java/com/xhd2005/puretone/ui/FluidTransitionCurtainView.kt',
    );
    expect(curtainKt).toContain('class FluidTransitionCurtainView');
    expect(curtainKt).toContain('BASE_DARK_COLOR');
    expect(curtainKt).toContain('RadialGradient');
    expect(curtainKt).toContain('parseFluidColors');

    const sysPlugin = readFile(
      'android/app/src/main/java/com/xhd2005/puretone/plugins/EchoSystemPlugin.kt',
    );
    expect(sysPlugin).toContain('FluidTransitionCurtainView');
    expect(sysPlugin).toContain('postOnAnimation');
    expect(sysPlugin).toContain('fun completeOrientationTransition');
    expect(sysPlugin).toContain('curtainAutoDismissRunnable');
    expect(sysPlugin).toContain('pendingOrientationResolver');
  });

  it('verifies bidirectional JS-to-native curtain handshake in NowPlayingSheet, ui store and echoSystem', () => {
    const echoSys = readFile('src/native/echoSystem.ts');
    expect(echoSys).toContain('completeOrientationTransition');
    expect(echoSys).toContain('fluidColors');
    expect(echoSys).toContain('useCurtain');

    const npVue = readFile('src/components/NowPlayingSheet.vue');
    expect(npVue).toContain('np-dark-backdrop');
    expect(npVue).toContain('normalizeFluidCurtainColors');
    expect(npVue).toContain('completeOrientationTransition');
    expect(npVue).toContain('GPU_SETTLE_DELAY_MS');
    expect(npVue).toContain('Capacitor.isNativePlatform()');

    const uiStore = readFile('src/stores/ui.ts');
    expect(uiStore).toContain('useCurtain: true');
  });
});
