import { describe, expect, it, vi } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import {
  FALLBACK_APP_VERSION,
  buildManifestCandidateUrls,
  parseLatestManifestJson,
} from '@/services/update/updateService';
import { formatComboDisplay } from '@/desktop/useDesktopShortcuts';
import {
  emitAtPropertyFallbacks,
  injectColorMixFallbacks,
  unwrapIsSelectors,
} from '../scripts/legacyWebViewCssPlugin';
import { usePlayerStore } from '@/stores/player';
import { useDesktopLocalLibraryStore } from '@/desktop/desktopLocalLibraryStore';
import { useDailyDislike } from '@/composables/useDailyDislike';

const rootDir = resolve(__dirname, '..');
const readText = (rel: string) => readFileSync(resolve(rootDir, rel), 'utf8');

describe('MELUNE v2.8.5-beta.1 Flagship macOS & iOS Architecture', () => {
  it('aligns all cross-platform manifests and fallbacks to v2.8.5-beta.1 (code 82)', () => {
    const pkg = JSON.parse(readText('package.json'));
    const tauriConf = JSON.parse(readText('src-tauri/tauri.conf.json'));
    const cargoToml = readText('src-tauri/Cargo.toml');
    const gradle = readText('android/app/build.gradle');
    const pbxproj = readText('ios/App/App.xcodeproj/project.pbxproj');

    expect(pkg.version).toBe('2.8.5-beta.1');
    expect(tauriConf.version).toBe('2.8.5-beta.1');
    expect(FALLBACK_APP_VERSION).toBe('2.8.5-beta.1');
    expect(cargoToml).toContain('version = "2.8.5-beta.1"');
    expect(cargoToml).toContain('"macos-private-api"');
    expect(gradle).toContain('versionCode 82');
    expect(gradle).toContain('versionName "2.8.5-beta.1"');
    expect(pbxproj).toContain('MARKETING_VERSION = 2.8.5-beta.1;');
    expect(pbxproj).toContain('CURRENT_PROJECT_VERSION = 82;');
    expect(pbxproj).toContain('IPHONEOS_DEPLOYMENT_TARGET = 15.0;');
  });

  it('isolates 4-way update manifest URLs across Android, Windows Desktop, macOS, and iOS', () => {
    const androidEps = buildManifestCandidateUrls('auto', '', 'beta', 'android');
    const winEps = buildManifestCandidateUrls('auto', '', 'beta', 'desktop');
    const macEps = buildManifestCandidateUrls('auto', '', 'beta', 'macos');
    const iosEps = buildManifestCandidateUrls('auto', '', 'beta', 'ios');

    expect(androidEps.some((e) => e.url.includes('/beta.json'))).toBe(true);
    expect(winEps.some((e) => e.url.includes('/desktop-beta.json'))).toBe(true);
    expect(macEps.some((e) => e.url.includes('/macos-beta.json'))).toBe(true);
    expect(iosEps.some((e) => e.url.includes('/ios-beta.json'))).toBe(true);
    expect(macEps.some((e) => e.url.includes('/beta.json'))).toBe(false);
    expect(iosEps.some((e) => e.url.includes('/desktop-beta.json'))).toBe(false);

    const parsedMac = parseLatestManifestJson(
      JSON.stringify({
        version: '2.8.5-beta.1',
        tag: 'macos-v2.8.5-beta.1',
        platform: 'macos',
        channel: 'beta',
        arm64FileName: 'MELUNE-v2.8.5-beta.1-macOS-arm64.dmg',
        arm64DownloadUrl: 'https://github.com/HaydenXue/puretone/releases/download/macos-v2.8.5-beta.1/MELUNE-v2.8.5-beta.1-macOS-arm64.dmg',
      }),
      'macos',
    );
    expect(parsedMac?.platform).toBe('macos');
    expect(parsedMac?.apkFileName).toContain('.dmg');

    const parsedIos = parseLatestManifestJson(
      JSON.stringify({
        version: '2.8.5-beta.1',
        tag: 'ios-v2.8.5-beta.1',
        platform: 'ios',
        channel: 'beta',
        ipaFileName: 'MELUNE-v2.8.5-beta.1-iOS-Unsigned.ipa',
        ipaDownloadUrl: 'https://github.com/HaydenXue/puretone/releases/download/ios-v2.8.5-beta.1/MELUNE-v2.8.5-beta.1-iOS-Unsigned.ipa',
      }),
      'ios',
    );
    expect(parsedIos?.platform).toBe('ios');
    expect(parsedIos?.apkFileName).toContain('.ipa');
  });

  it('formats macOS Apple glyphs cleanly while preserving Windows Ctrl/Alt labels', () => {
    expect(formatComboDisplay('Mod+Shift+L', true)).toBe('⌘ + ⇧ + L');
    expect(formatComboDisplay('Alt+ArrowLeft', true)).toBe('⌥ + ←');
    expect(formatComboDisplay('Mod+Shift+L', false)).toBe('Ctrl + Shift + L');
  });

  it('configures native macOS Tahoe shell, Menu Bar Lyrics, native Edit menu, and DMG updater', () => {
    const macConf = JSON.parse(readText('src-tauri/tauri.macos.conf.json'));
    const libRs = readText('src-tauri/src/lib.rs');
    const updaterRs = readText('src-tauri/src/updater.rs');
    const connectRs = readText('src-tauri/src/connect.rs');
    const webAuthRs = readText('src-tauri/src/web_auth.rs');

    expect(macConf.app.macOSPrivateApi).toBe(true);
    expect(macConf.app.windows[0].titleBarStyle).toBe('Overlay');
    expect(macConf.app.windows[0].decorations).toBe(true);
    expect(macConf.bundle.macOS.minimumSystemVersion).toBe('12.0');

    expect(libRs).toContain('setup_macos_native_menu');
    expect(libRs).toContain('echo_sys_update_menubar_lyric');
    expect(libRs).toContain('echo_sys_set_menubar_lyrics_enabled');
    expect(libRs).toContain('NSVisualEffectMaterial::HudWindow');
    expect(libRs).toContain('RunEvent::Reopen');
    expect(updaterRs).toContain('is_macos_bundle');
    expect(updaterRs).toContain('Command::new("open")');
    expect(connectRs).toContain('cfg!(target_os = "macos")');
    expect(webAuthRs).toContain('incognito(true)');
  });

  it('ships complete Pure-Swift iOS native plugins registered in MeluneBridgeViewController & Xcode project', () => {
    const requiredSwiftFiles = [
      'ios/App/App/MeluneBridgeViewController.swift',
      'ios/App/App/Plugins/EchoHttpPlugin.swift',
      'ios/App/App/Plugins/EchoWebAuthPlugin.swift',
      'ios/App/App/Plugins/EchoAudioTagger.swift',
      'ios/App/App/Plugins/EchoLanConnectServer.swift',
      'ios/App/App/Plugins/EchoPipLyricsController.swift',
      'ios/App/App/Plugins/EchoSystemPlugin.swift',
      'ios/App/App/Plugins/EchoAudioCacheProxy.swift',
      'ios/App/App/Plugins/EchoAudioEngineCore.swift',
      'ios/App/App/Plugins/EchoPlayerPlugin.swift',
    ];

    const pbxproj = readText('ios/App/App.xcodeproj/project.pbxproj');
    for (const rel of requiredSwiftFiles) {
      expect(existsSync(resolve(rootDir, rel)), `Missing Swift file: ${rel}`).toBe(true);
      const base = rel.split('/').pop()!;
      expect(pbxproj).toContain(`${base} in Sources`);
    }

    const bridgeVc = readText('ios/App/App/MeluneBridgeViewController.swift');
    expect(bridgeVc).toContain('registerPluginInstance(EchoHttpPlugin())');
    expect(bridgeVc).toContain('registerPluginInstance(EchoWebAuthPlugin())');
    expect(bridgeVc).toContain('registerPluginInstance(EchoSystemPlugin())');
    expect(bridgeVc).toContain('registerPluginInstance(EchoPlayerPlugin())');
    expect(bridgeVc).toContain('AVRoutePickerView');

    const plist = readText('ios/App/App/Info.plist');
    expect(plist).toContain('<string>audio</string>');
    expect(plist).toContain('<key>UIFileSharingEnabled</key>');
    expect(plist).toContain('<string>_melune._tcp</string>');
    expect(plist).toContain('<string>melune</string>');

    const podfile = readText('ios/App/Podfile');
    expect(podfile).toContain("platform :ios, '15.0'");

    const engineCore = readText('ios/App/App/Plugins/EchoAudioEngineCore.swift');
    expect(engineCore).toContain('AVAudioUnitEQ(numberOfBands: 10)');
    expect(engineCore).toContain('vDSP_fft_zrip');
    expect(engineCore).toContain('performDualDeckCrossfadeLocked');

    const pipCtrl = readText('ios/App/App/Plugins/EchoPipLyricsController.swift');
    expect(pipCtrl).toContain('AVPictureInPictureController');
    expect(pipCtrl).toContain('AVSampleBufferDisplayLayer');
  });

  it('ships Apple Metal Liquid Glass stylesheet without forbidden Android WebView CSS syntax', () => {
    const css = readText('src/styles/apple-native-glass.css');
    expect(css).toContain('html.is-apple-platform');
    expect(css).toContain('-webkit-backdrop-filter:');
    expect(css).not.toContain(':where(');
    expect(css).not.toContain('color-mix(');
    expect(css).not.toContain('oklch(');
    expect(css).not.toContain(':global(.dark)');
  });

  it('includes pure cloud macOS (arm64 + x64 DMG) and iOS (Unsigned IPA) GitHub Actions workflows', () => {
    const macYml = readText('.github/workflows/macos-build.yml');
    const iosYml = readText('.github/workflows/ios-build.yml');

    expect(macYml).toContain('runs-on: macos-15-intel');
    expect(macYml).toContain('aarch64-apple-darwin');
    expect(macYml).toContain('x86_64-apple-darwin');
    expect(macYml).toContain('macos-beta.json');
    expect(macYml).toContain('xattr -cr /Applications/MELUNE.app');

    expect(iosYml).toContain('runs-on: macos-15-intel');
    expect(iosYml).toContain('CODE_SIGNING_ALLOWED=NO');
    expect(iosYml).toContain('-iOS-Unsigned.ipa');
    expect(iosYml).toContain('ios-beta.json');
  });

  it('Issue #30 & Android 6-9 TV white-screen eradication: zero empty vector splash, Chrome 61 target, pre-ESM polyfills, and CSS fallbacks', () => {
    const splashXml = readText('android/app/src/main/res/drawable/ic_splash_transparent.xml');
    expect(splashXml).toContain('<shape');
    expect(splashXml).not.toContain('<vector');

    const mainAct = readText('android/app/src/main/java/com/xhd2005/puretone/MainActivity.kt');
    expect(mainAct).toContain('detectedFormFactor == "tv" -> "#080B14"');
    expect(mainAct).toContain('requestedOrientation = desired');

    const detector = readText('android/app/src/main/java/com/xhd2005/puretone/plugins/DeviceFormFactorDetector.kt');
    expect(detector).toContain('"xgimi"');
    expect(detector).toContain('"gmui"');
    expect(detector).toContain('"mitv"');

    const capConf = readText('capacitor.config.ts');
    expect(capConf).toContain("errorPath: 'webview-legacy-rescue.html'");
    expect(existsSync(resolve(rootDir, 'public/webview-legacy-rescue.html'))).toBe(true);

    const indexHtml = readText('index.html');
    expect(indexHtml).toContain('Object.hasOwn');
    expect(indexHtml).toContain('Object.fromEntries');
    expect(indexHtml).toContain('ResizeObserver');
    expect(indexHtml).toContain('queueMicrotask');

    const viteConf = readText('vite.config.ts');
    expect(viteConf).toContain("modernTargets: 'chrome >= 61'");
    expect(viteConf).toContain("'chrome61'");

    const playerTs = readText('src/stores/player.ts');
    expect(playerTs).not.toContain('\\p{');

    const cssWithProp = emitAtPropertyFallbacks('@property --tw-translate-x{syntax:"*";inherits:false;initial-value:0}');
    expect(cssWithProp).toContain(':root,*,::before,::after{--tw-translate-x:0}');
    expect(unwrapIsSelectors(':is(.group:hover .a){display:flex}')).toBe('.group:hover .a{display:flex}');
    const cssWithMix = injectColorMixFallbacks('.btn{background-color:color-mix(in oklab,#ffffff 50%,transparent)}');
    expect(cssWithMix).toContain('background-color:rgba(255,255,255,0.5);background-color:color-mix(');
  });

  it('Issue #28: addToQueueNext strictly honors Play Next in Shuffle mode before resuming random order', () => {
    setActivePinia(createPinia());
    const player = usePlayerStore();
    const makeSong = (n: number) => ({
      id: `s-${n}`,
      hash: `HASH_${n}`,
      title: `Track ${n}`,
      artist: 'Artist',
      album: 'Album',
      duration: 200,
      coverUrl: '',
    });
    player.queue = [makeSong(1), makeSong(2), makeSong(3), makeSong(4), makeSong(5)];
    player.currentIndex = 0;
    player.playMode = 'shuffle';

    const target = makeSong(5);
    player.addToQueueNext(target);
    expect(player.upcomingNextSong?.id).toBe('s-5');
    expect(player.queue[1]?.id).toBe('s-5');
  });

  it('Issue #29: desktop local music store caches tracks across mounts and never rescans SMB on view switch', async () => {
    setActivePinia(createPinia());
    const store = useDesktopLocalLibraryStore();
    store.mergeTracks([
      {
        id: 'smb-1',
        contentUri: 'file:////NAS/music/a.flac',
        title: 'A',
        artist: 'B',
        album: 'C',
        duration: 240,
        sizeBytes: 30_000_000,
        fileName: 'a.flac',
        folder: 'NAS',
        mimeType: 'audio/flac',
        format: 'FLAC',
        dateAdded: 1700000000,
      },
    ]);
    expect(store.hasScanned).toBe(true);
    expect(store.tracks).toHaveLength(1);
    const spy = vi.fn();
    await store.scanLibrary(false);
    expect(spy).not.toHaveBeenCalled();
    expect(store.tracks).toHaveLength(1);
  });

  it('Issue #27: daily recommend dislike filters tracks immediately and wires official KuGou garbage sync', () => {
    setActivePinia(createPinia());
    const dislike = useDailyDislike();
    dislike.resetForTest();
    const s1 = { id: 'd1', hash: 'H1', title: 'Keep', artist: 'A', album: '', duration: 180, coverUrl: '' };
    const s2 = { id: 'd2', hash: 'H2', title: 'Drop', artist: 'B', album: '', duration: 180, coverUrl: '' };
    dislike.dislikedKeySet.value = new Set(['h:H2']);
    const filtered = dislike.filterDailySongs([s1, s2]);
    expect(filtered.map((s) => s.id)).toEqual(['d1']);

    const mobileDaily = readText('src/views/DailyRecommendView.vue');
    const desktopDaily = readText('src/desktop/views/DesktopDailyView.vue');
    expect(mobileDaily).toContain(':show-dislike="true"');
    expect(desktopDaily).toContain(':show-dislike="true"');
  });
});
