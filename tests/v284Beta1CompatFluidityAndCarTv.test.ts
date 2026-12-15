import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse, compileScript, compileTemplate } from 'vue/compiler-sfc';
import { computeEffectiveCarUiScale, sanitizeCarUiScale } from '@/stores/settings';
import { FALLBACK_APP_VERSION } from '@/services/update/updateService';
import { legacyWebViewCssPlugin } from '../scripts/legacyWebViewCssPlugin';

const ROOT = path.resolve(__dirname, '..');
const PLUGINS_ROOT = path.resolve(ROOT, '..', 'melune-plugins');
const readApp = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('v2.8.4-beta.1 — Low-Android 32-Bit Compat, Car 2.5K/BYD/Inline Lyrics, TV Remote/Polish/Connect, Keepalive, 120fps Glass & Plugins', () => {
  it('1. Low-Android compatibility floor (minSdk 23, full 32/64-bit ABIs, Vite legacy, CSS fallbacks, boot rescue)', () => {
    const varsGradle = readApp('android/variables.gradle');
    expect(varsGradle).toMatch(/minSdkVersion\s*=\s*23/);

    const buildGradle = readApp('android/app/build.gradle');
    expect(buildGradle).toContain("'armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'");
    expect(buildGradle).toContain('versionCode 82');
    expect(buildGradle).toContain('versionName "2.8.5-beta.1"');

    const pkg = JSON.parse(readApp('package.json'));
    expect(pkg.version).toBe('2.8.5-beta.1');
    expect(FALLBACK_APP_VERSION).toBe('2.8.5-beta.1');
    expect(pkg.devDependencies['@vitejs/plugin-legacy']).toBeTruthy();

    const viteCfg = readApp('vite.config.ts');
    expect(viteCfg).toContain('plugin-legacy');
    expect(viteCfg).toContain("chrome >= 55");

    const indexHtml = readApp('index.html');
    expect(indexHtml).toContain('__MELUNE_APP_MOUNTED__');
    expect(indexHtml).toContain('showBootRescue');

    const mainTs = readApp('src/main.ts');
    expect(mainTs).toContain('__MELUNE_APP_MOUNTED__ = true');

    const mainKt = readApp('android/app/src/main/java/com/xhd2005/puretone/MainActivity.kt');
    expect(mainKt).toContain('checkLegacyWebViewVersionAndWarnIfNeeded');
    expect(mainKt).toContain('major in 1..54');
    expect(mainKt).toContain('setOnExitAnimationListener');

    // Transparent 1dp empty vector SplashScreen icon removes lingering system launch Logo
    const splashDrawable = readApp('android/app/src/main/res/drawable/ic_splash_transparent.xml');
    expect(splashDrawable).toContain('android:width="1dp"');
    expect(splashDrawable).not.toContain('<path');
    expect(readApp('android/app/src/main/res/values/styles.xml')).toContain('@drawable/ic_splash_transparent');
    expect(readApp('android/app/src/main/res/values-night/styles.xml')).toContain('@drawable/ic_splash_transparent');

    // Legacy CSS plugin emits static fallback declarations before clamp() / min()
    const plugin = legacyWebViewCssPlugin();
    const generateBundle = plugin.generateBundle as unknown as (
      opts: unknown,
      bundle: Record<string, { type: string; source: string }>,
    ) => void;
    const bundle: Record<string, { type: string; fileName: string; source: string }> = {
      'test.css': {
        type: 'asset',
        fileName: 'test.css',
        source: '.demo{font-size:clamp(14px,2vw,24px);width:min(320px,90vw);}',
      },
    };
    generateBundle({}, bundle);
    const transformed = bundle['test.css'].source;
    expect(transformed).toContain('font-size:2vw;font-size:clamp(14px,2vw,24px)');
    expect(transformed).toContain('width:320px;width:min(320px,90vw)');
  });

  it('2. Car 2.5K/3K auto-scaling (Deepal S05, 10-inch 2.5K, Li Auto 3K, Xiaomi SU7) & BYD 3:7 split-screen', () => {
    expect(sanitizeCarUiScale('auto')).toBe('auto');
    expect(sanitizeCarUiScale(1.75)).toBe(1.75);
    expect(sanitizeCarUiScale(2)).toBe(2);
    expect(sanitizeCarUiScale(99)).toBe('auto');

    // Standard 1280x720 CarPlay golden baseline -> ~1.0x
    expect(computeEffectiveCarUiScale(1280, 720, 'auto')).toBe(1);
    // 10-inch 2.5K / Deepal S05 CSS viewport (e.g. 1706x1066 or raw 2560x1600) -> proportional enlargement!
    const s05Scale = computeEffectiveCarUiScale(1706, 1066, 'auto');
    expect(s05Scale).toBeGreaterThanOrEqual(1.3);
    expect(s05Scale).toBeLessThanOrEqual(1.6);
    const raw25kScale = computeEffectiveCarUiScale(2560, 1600, 'auto');
    expect(raw25kScale).toBeGreaterThanOrEqual(1.85);
    expect(raw25kScale).toBeLessThanOrEqual(2);
    // Li Auto / Xiaomi SU7 3K screen -> caps cleanly at 2.0x
    expect(computeEffectiveCarUiScale(2880, 1800, 'auto')).toBe(2);
    // BYD 30% narrow split-screen (540x960) -> never over-enlarges
    expect(computeEffectiveCarUiScale(540, 960, 'auto')).toBe(1);
    // Manual override respected
    expect(computeEffectiveCarUiScale(1280, 720, 1.5)).toBe(1.5);

    // Manifest declares BYD split-screen configChanges + 320dp minWidth
    const manifest = readApp('android/app/src/main/AndroidManifest.xml');
    expect(manifest).toContain('REQUEST_IGNORE_BATTERY_OPTIMIZATIONS');
    expect(manifest).toContain('density|fontScale');
    expect(manifest).toContain('android:minWidth="320dp"');

    // Hardware detector recognizes Deepal S05, Li Auto, Xiaomi SU7, etc.
    const detectorKt = readApp('android/app/src/main/java/com/xhd2005/puretone/plugins/DeviceFormFactorDetector.kt');
    expect(detectorKt).toContain('"lixiang"');
    expect(detectorKt).toContain('"xiaomi_car"');
    expect(detectorKt).toContain('"su7"');
    expect(detectorKt).toContain('"s05"');
  });

  it('3. CarShell removes fullscreen top-right close lyrics modal, uses inline right-panel lyrics, fixes row clip, adds theme accent & beta channel', () => {
    const carVue = readApp('src/car/CarShell.vue');
    const carCss = readApp('src/car/car-cockpit.css');

    // No fullscreen lyrics modal with unreachable top-right close button
    expect(carVue).not.toContain('car-lyrics-modal');
    expect(carVue).not.toContain('lyricsModalOpen');

    // Inline right-panel lyrics tab + driver-side left-aligned controls
    expect(carVue).toContain("id: 'lyrics'");
    expect(carVue).toContain('toggleCarLyricsView');
    expect(carVue).toContain('car-inline-lyrics-wrap');
    expect(carVue).toContain('isNarrowSplitPane');
    expect(carVue).toContain('isUltraWideCockpit');

    // Theme Accent + Stable/Beta Update Channel + Check Updates + Background Keepalive in Car Settings
    expect(carVue).toContain('carAccentChoices');
    expect(carVue).toContain('settings.accentMode');
    expect(carVue).toContain('updateChannel');
    expect(carVue).toContain('checkCarUpdateNow');
    expect(carVue).toContain('ignoreBriefAudioFocusLoss');

    // Row clipping fix + narrow split-screen CSS
    expect(carCss).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(carCss).toContain('.car-root.is-split-narrow');
    expect(carCss).toContain('.car-root.is-ultrawide');
    expect(carCss).toContain('var(--accent-rgb');
  });

  it('4. TV remote focus engine repairs OK/DPAD across old WebViews, polishes Apple TV 4K UI, adds Theme Accent & built-in TV Connect Host', () => {
    const mainKt = readApp('android/app/src/main/java/com/xhd2005/puretone/MainActivity.kt');
    expect(mainKt).toContain('KEYCODE_BUTTON_A');
    expect(mainKt).toContain('KEYCODE_NUMPAD_ENTER');
    expect(mainKt).toContain('KeyEvent.ACTION_UP');
    expect(mainKt).toContain('wv.requestFocus()');

    const spatialNav = readApp('src/tv/useSpatialNav.ts');
    expect(spatialNav).toContain('is-tv-focused');
    expect(spatialNav).toContain('currentFocusedEl');
    expect(spatialNav).toContain('isConfirmRemoteKey');
    expect(spatialNav).toContain('isBlockedByGlobalModal');

    const disclaimer = readApp('src/components/ComplianceDisclaimerModal.vue');
    expect(disclaimer).toContain('echoSystem.onTvKey');

    const tvVue = readApp('src/tv/TvShell.vue');
    expect(tvVue).toContain('isBlockedByGlobalModal');
    expect(tvVue).toContain('tvAccentChoices');
    expect(tvVue).toContain('settings.accentMode');
    expect(tvVue).toContain('checkTvUpdateNow');
    expect(tvVue).toContain('ignoreBriefAudioFocusLoss');
    expect(tvVue).toContain('tvClockText');

    const tvCss = readApp('src/tv/tv-stage.css');
    expect(tvCss).toContain('.is-tv-focused');
    expect(tvCss).toContain('var(--accent-rgb');
    expect(tvCss).toContain('.tv-eq-wave');

    // Built-in zero-plugin MELUNE Connect host on TV
    const appVue = readApp('src/App.vue');
    expect(appVue).toContain('canRunMobileConnectHost');
    expect(appVue).toContain('tvMode.value || (plugins.hasDeviceConnectCapability');
  });

  it('5. Background playback keepalive hardening + 120fps pure-GPU Liquid Glass default + 3-stage startup', () => {
    const serviceKt = readApp('android/app/src/main/java/com/xhd2005/puretone/player/EchoPlaybackService.kt');
    expect(serviceKt).toContain('lastWakeLockRenewElapsedMs');
    expect(serviceKt).toContain('setIgnoreBriefAudioFocusLoss');
    expect(serviceKt).toContain('briefFocusRecoverRunnable');

    const sysKt = readApp('android/app/src/main/java/com/xhd2005/puretone/plugins/EchoSystemPlugin.kt');
    expect(sysKt).toContain('ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS');
    expect(sysKt).toContain('hasTvKeyListeners');

    const playerTs = readApp('src/stores/player.ts');
    expect(playerTs).toContain("document.visibilityState === 'hidden'");
    expect(playerTs).toContain('syncNativeContextAndCatalog(true)');

    const settingsTs = readApp('src/stores/settings.ts');
    expect(settingsTs).toContain('enableOpticalGlassRefraction: false');
    expect(settingsTs).toContain('ignoreBriefAudioFocusLoss: false');

    const glassComposable = readApp('src/composables/useOpticalGlassLens.ts');
    expect(glassComposable).toContain('settings.enableOpticalGlassRefraction');

    const appVue = readApp('src/App.vue');
    expect(appVue).toContain('Stage 1 deferred non-blocking local hydration');
    expect(appVue).toContain('Stage 2 staggered background init');
    expect(appVue).toContain('}, 2500);');
    expect(appVue).not.toContain('mountedOverlays.update = true;\n  }, 800)');

    // Guardrail: SettingsTabPanel.vue keeps Android WebView CSS hygiene
    const settingsVue = readApp('src/components/SettingsTabPanel.vue');
    expect(settingsVue).toContain('enableOpticalGlassRefraction');
    expect(settingsVue).toContain('ignoreBriefAudioFocusLoss');
    expect(settingsVue).not.toContain(':global(.dark)');
    expect(settingsVue).not.toContain('color-mix(');
  });

  it('6. Smart Unblock v2.1.0 & Qishui Music v1.4.0 plugins pass integrity, zero-gdstudio, and runtime wiring checks', () => {
    const runtimeTs = readApp('src/services/plugins/pluginRuntime.ts');
    expect(runtimeTs).toContain('resolveFromInstalledSources');
    expect(runtimeTs).toContain('crossPluginResolveDepth');

    if (fs.existsSync(PLUGINS_ROOT)) {
      const unblockJs = fs.readFileSync(path.join(PLUGINS_ROOT, 'plugins/melune-smart-unblock/index.js'), 'utf8');
      const unblockMan = JSON.parse(
        fs.readFileSync(path.join(PLUGINS_ROOT, 'plugins/melune-smart-unblock/melune-plugin.json'), 'utf8'),
      );
      expect(unblockMan.version).toBe('2.1.0');
      expect(unblockJs).not.toContain('gdstudio.xyz');
      expect(unblockJs).toContain('resolveFromInstalledSources');
      expect(unblockJs).toContain('parseKuwoJson');
      expect(unblockJs).toContain('antiserver.kuwo.cn');
      expect(unblockJs).toContain('parseTotalBytesFromHeaders');

      const qishuiJs = fs.readFileSync(path.join(PLUGINS_ROOT, 'plugins/melune-qishui-music/index.js'), 'utf8');
      const qishuiMan = JSON.parse(
        fs.readFileSync(path.join(PLUGINS_ROOT, 'plugins/melune-qishui-music/melune-plugin.json'), 'utf8'),
      );
      expect(qishuiMan.version).toBe('1.4.0');
      expect(qishuiJs).toContain("url: 'https://www.douyin.com/'");
      expect(qishuiJs).not.toContain("url: 'https://music.douyin.com/qishui'");
      expect(qishuiJs).toContain('normalizePastedCookie');
      expect(qishuiJs).toContain('lastAuthDiag');
    }
  });

  it('7. All modified Vue SFCs compile cleanly with zero template or script syntax errors', () => {
    const files = [
      'src/App.vue',
      'src/car/CarShell.vue',
      'src/tv/TvShell.vue',
      'src/tv/TvNowPlayingStage.vue',
      'src/components/ComplianceDisclaimerModal.vue',
      'src/components/SettingsTabPanel.vue',
    ];
    for (const rel of files) {
      const src = readApp(rel);
      const { descriptor, errors } = parse(src, { filename: rel });
      expect(errors, `${rel} SFC parse errors`).toEqual([]);
      const compiledScript = compileScript(descriptor, { id: rel });
      expect(compiledScript.content.length).toBeGreaterThan(0);
      if (descriptor.template) {
        const compiledTpl = compileTemplate({
          id: rel,
          filename: rel,
          source: descriptor.template.content,
          compilerOptions: { bindingMetadata: compiledScript.bindings },
        });
        expect(compiledTpl.errors, `${rel} template compile errors`).toEqual([]);
      }
    }
  });
});
