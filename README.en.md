# MELUNE · 弥音

<p align="center">
  <a href="https://melune.eu.cc/">
    <img src="docs/screenshots/promo/v283-09-hero-wide.webp" width="100%" alt="MELUNE v2.8.3 Five Screens, One Player (Phone · Tablet · PC · Car · TV)" />
  </a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong> · <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center">
  <strong>Five screens, one player.</strong> A minimalist, Liquid Glass open-source music client for <strong>Windows PC</strong> &amp; <strong>Android phones / tablets / car head units / Android TV</strong> (single universal APK with auto form-factor detection, private cloud disk, multi-source extensions, pure on-device, ad-free, independent native audio engines). <em>Music fades in time, yet echoes linger on.</em>
</p>

<p align="center">
  🌐 <a href="https://melune.eu.cc/"><strong>Website</strong></a> ·
  📱 <a href="https://github.com/HaydenXue/puretone/releases/latest"><strong>Download Android (Universal APK)</strong></a> ·
  💻 <a href="https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3"><strong>Download Windows PC (~5 MB)</strong></a> ·
  🧩 <a href="https://github.com/HaydenXue/melune-plugins">Plugins Registry</a> ·
  💬 <a href="https://github.com/HaydenXue/puretone/discussions">Discussions</a> ·
  🐛 <a href="https://github.com/HaydenXue/puretone/issues">Issues</a>
</p>

<p align="center">
  <a href="https://github.com/HaydenXue/puretone/stargazers"><img src="https://img.shields.io/github/stars/HaydenXue/puretone?style=flat&logo=github&color=f59e0b&label=Stars" alt="GitHub Stars" /></a>
  <a href="https://github.com/HaydenXue/puretone/releases/latest"><img src="https://img.shields.io/github/v/release/HaydenXue/puretone?label=Android&color=3456be" alt="Android Latest Release" /></a>
  <a href="https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3"><img src="https://img.shields.io/badge/Desktop-v2.8.3-3456be?logo=windows" alt="Desktop v2.8.3 Release" /></a>
  <a href="https://github.com/HaydenXue/puretone/actions/workflows/android-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/HaydenXue/puretone/android-build.yml?branch=main&label=Android%20CI" alt="Android CI" /></a>
  <a href="https://github.com/HaydenXue/puretone/actions/workflows/desktop-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/HaydenXue/puretone/desktop-build.yml?label=Desktop%20CI" alt="Desktop CI" /></a>
  <img src="https://img.shields.io/badge/Screens-Phone%20%7C%20Tablet%20%7C%20PC%20%7C%20Car%20%7C%20TV-brightgreen" alt="5 Form Factors" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-orange" alt="License GPLv3" /></a>
</p>

---

## ⚡ Why MELUNE?

| Aspect | MELUNE (Tauri v2 + Rust / Media3) | Typical Electron / Wrapper Clients |
| --- | --- | --- |
| **5-Screen Coverage** | **Windows PC (~5 MB)** + **Single Universal Android APK** auto-adapting to **Phone / Tablet / Car Cockpit / Android TV** | Fragmented apps, paywalled car/TV modes, splash ads |
| **Native Audio Engine** | Pure Rust **Dual-Deck Gapless Mixer** · Native **DSD64–256** · 10-Band 32-bit EQ · FFT Convolver · **Real Decoded Spec & Honest Quality Ceiling** | HTML `<audio>` mixing, misleading quality labels |
| **Multi-Source & Cloud** | **Native In-App WebView Auth** (zero risk blocks) across **KuGou / NetEase / QQ Music / Qishui** + **Dual-Platform Private Cloud Upload** & Device Manager | Single catalog, manual cookies, or no cloud upload |
| **Weak-Network & BT** | **4.0s Ring Buffer + 2.2s Re-buffer Hysteresis + HTTP Range Resume**; Auto BT A2DP routing (avoids HFP mono) | Frequent stutter; requires restart on BT switch |
| **Zero-Backend Continuity** | **MELUNE Connect 2.0**: Phone ↔ Tablet ↔ PC ↔ TV bidirectional TCP handoff, Continue-Playing, **Wireless FLAC/DSD & LAN NAS** | Requires cloud backend or unsupported |
| **Liquid Glass & Privacy** | **Optical Liquid Glass** · Zero-Flicker `SmoothCollapse` & Drawers · **13 Official `melune-ext/v1` Sandboxed Plugins** · GPL-3.0 Free Forever | Closed-source, flicker-prone, or ad clutter |

> 💡 **Enjoying MELUNE?** Star ⭐ the repo and join [Discussions](https://github.com/HaydenXue/puretone/discussions) to help shape what comes next!

---

## 🎨 v2.8.3 Five-Screen Showcase

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-01-cover.webp" alt="MELUNE v2.8.3 Five-Screen Suite" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-02-multisource.webp" alt="Multi-Source Plugin Search & Priority" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-05-pc.webp" alt="Windows PC Liquid Glass 3-Column & Comments" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-03-phone.webp" alt="Android Phone Optical Liquid Glass & Connect" /></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-04-tablet.webp" alt="Android Tablet Native Dual-Pane Stage" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-06-car.webp" alt="Android Car Day/Night Cockpit" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-07-tv.webp" alt="Android TV Cinema Home, KTV & Screensaver" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-08-opensource.webp" alt="Open Source, Free Forever, Zero Ads" /></td>
  </tr>
</table>

<details>
  <summary>📸 Expand Raw 5-Screen Screenshots (Windows PC · Android Car · Android TV · Phone · Tablet)</summary>
  <br />

  **Android Car Cockpit & Living-Room Android TV**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/car-dark.webp" alt="Car Night Cockpit" /><br /><sub>Car Anti-Glare Night Cockpit · Driving Scenes</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/car-light.webp" alt="Car Day Cockpit" /><br /><sub>Car Daylight Cockpit · Steering Media Keys</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tv-home.webp" alt="Android TV Home" /><br /><sub>Android TV 10-Foot Cinema Home · D-Pad Focus</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/tv-ktv.webp" alt="Android TV KTV Lyrics" /><br /><sub>Living-Room KTV Word-Sweep Lyrics</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tv-poster.webp" alt="Android TV OLED Screensaver" /><br /><sub>TV Idle OLED Burn-In Protection Poster</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-multisource.webp" alt="Multi-Source Aggregated Search" /><br /><sub>Multi-Source Plugin Search (KuGou / NetEase / QQ / Qishui)</sub></td>
    </tr>
  </table>

  **Windows PC Desktop**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-dark.webp" alt="PC OLED Dark Home" /><br /><sub>OLED Dark 3-Column Home</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-light.webp" alt="PC Light Air Glass Home" /><br /><sub>Light Air Glass Home</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-vinyl.webp" alt="PC Vinyl Stage" /><br /><sub>Immersive Vinyl Turntable Stage</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-connect.webp" alt="PC Connect 2.0" /><br /><sub>MELUNE Connect 2.0 Workbench</sub></td>
    </tr>
  </table>

  **Android Phone**
  <table>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/home-light.webp" alt="Optical Liquid Glass Home" /><br /><sub>Optical Liquid Glass Home</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/home-dark.webp" alt="Dark Home" /><br /><sub>OLED Dark Home</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/np-moonsea.webp" alt="Now Playing" /><br /><sub>Fluid Now Playing</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-multisource.webp" alt="Collapsible Multi-Source Priority" /><br /><sub>Collapsible Source Priority</sub></td>
    </tr>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-connect.webp" alt="Mobile Connect" /><br /><sub>Connect Remote Drawer</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/audio-workbench.webp" alt="Audio Workbench" /><br /><sub>4-Tab Honest Audio Workbench</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/stats-7d.webp" alt="Replay Insights" /><br /><sub>Replay Insights</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/plugins-hub.webp" alt="Plugins Store" /><br /><sub>13 Sandboxed Plugins</sub></td>
    </tr>
  </table>

  **Android Tablet & Landscape Stage**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tablet-nowplaying.webp" alt="Tablet Split Stage" /><br /><sub>Tablet Dual-Pane Stage</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/tablet-home.webp" alt="Tablet Home" /><br /><sub>Tablet Liquid Glass Sidebar</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/landscape-vinyl.webp" alt="Landscape Studio" /><br /><sub>Landscape Bilingual Lyrics</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/landscape-coverflow.webp" alt="3D Cover Flow" /><br /><sub>GPU 3D Cover Flow</sub></td>
    </tr>
  </table>
</details>

---

## ✨ Highlights

### 💻 Windows PC Desktop (`v2.8.3` · Tauri v2 + Rust)
- **Pure Rust Anti-Crackling Dual-Deck Engine**: `Symphonia` + native **DSD64–256** + `cpal` direct output, 10-band EQ, FFT spatial convolution (local `.irs/.wav`), ITU-R BS.1770 loudness (`-11 ~ -18 LUFS`), 4.0s weak-network hysteresis buffering, auto Bluetooth A2DP hot-plug routing, and **honest per-track quality ceilings**.
- **Isolated WebView2 Official Auth Bridge**: Dedicated `web-auth-profile` directory with zero Tauri IPC exposure powers risk-free official login & playlist sync for NetEase Cloud, QQ Music, and Qishui plugins.
- **Liquid Glass Workbench & Private Cloud Disk**: Zero-gutter wheel sidebar, true transparent Liquid Glass tray console, detached bottom popovers with short-window scroll safety, native Apple-styled Cloud Disk upload (files / folders / manual tag & lyric match), Login Devices Manager, 2,000+ track virtual scrolling, and spinning Vinyl stage.
- **MELUNE Connect 2.0**: Bidirectional TCP zero-broadcast discovery, 15-minute paused Continue-Playing floating capsule, remote queue playback, wireless lossless FLAC/DSD transfer, and LAN NAS streaming.

### 📱 Universal Android APK (`v2.8.3` · Phone · Tablet · Car · TV · Media3)
- **Single APK Across 4 Android Form Factors**: Auto-detects Phones, Tablets (`sw ≥ 600dp`), Android Automotive & Chinese car head units (BYD DiLink / 8155 / 8295 / ECARX / DesaySV / UIS7862 / TS10 / Deepal / Avatr / Lynk & Co), and Android TV / XGIMI / JMGO / Dangbei boxes with 12-second anti-trap preview & smart wide-screen escape-pill hiding.
- **Car Cockpit & Living-Room Android TV**: Shared 0ms SQLite playlist snapshots + full progressive pagination (5,000+ tracks, 120-row progressive DOM slicing with D-pad lookahead expansion, 100% full-queue Play All / Shuffle); Car adds day/night anti-glare cockpit, driving scene FM, multi-source search & unclipped native switches; TV adds KTV word-sweep stage, quick drawer & OLED poster screensaver.
- **Flagship Private Cloud Disk & Login Device Management**: Single-track, batch folder, local library sync, and manual artwork/lyric-matched Cloud Disk uploads, plus grouped online-session device management with one-tap kick.
- **Honest Quality & 4-Tab Acoustic Workbench**: Android Media3 real decoded `audioSpec` reporting with per-track honest ceiling dimming, 7 cloud FX (0ms vocal/instrumental stem swap), 54-brand spatial convolver (1,200+ presets + local `.irs/.wav`), 32-bit 10-band EQ, and unified transitions.
- **Optical Liquid Glass & Systemic Zero-Flicker**: True refractive floating dock, instant zero-flash cold launch, pure height-measured `SmoothCollapse` across 12 settings/device foldables, pre-warmed `UpdateModal`, 120Hz KRC bilingual/Romaji lyrics, native Kotlin floating overlay lyrics, and Android 16 Live Updates / OEM Dynamic Island sync.

### 🧩 Sandboxed Plugin Ecosystem (`melune-ext/v1` · 13 Official Plugins)
Core remains clean and compliant; optional extensions live in [**`HaydenXue/melune-plugins`**](https://github.com/HaydenXue/melune-plugins) with isolated Android and Desktop manifests, strict SHA-256 verification, zero token exposure, and dual-platform native WebView auth:
- **3 External Music Sources**: **NetEase Cloud v1.6.0** · **QQ Music v1.4.0** · **Qishui Music v1.3.0** (aggregated search, customizable priority order, official WebView login & full playlist sync).
- **10 Core Utilities**: **MELUNE Connect 2.0** · **Smart Unblock 2.0** · **Song Download 1.2** (64 KB streaming tag/cover/lyric embedding) · **Local Music 2.5** (DSD/FLAC/ID3v2) · **Audio Match 2.0** · **Cover Vision 3.1** (3D Cover Flow / Honeycomb) · **Playlist Import 2.0** · **Lyric Cleaner** · **Daily Check-in** · **Auto Team**.
- **Specs & Guides**: 👉 [`docs/PLUGIN_SPEC.md`](docs/PLUGIN_SPEC.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

<details>
  <summary>🛠️ Tech Stack, Local Development & Build Guide (Expand)</summary>
  <br />

  - **Stack**: Tauri v2 + Rust (`Symphonia`, `cpal`, `lofty`, `souvlaki`, `rusqlite`, `keyring`) | Capacitor 7.6 + Kotlin + Jetpack Media3 1.5 + OkHttp 4.12 | Vue 3.5 + TypeScript 5.8 + Pinia 3 + Tailwind CSS v4 + Vite 6 | Vitest 3 (**471 tests · 78 suites**) + Rust `cargo test` + Kotlin JUnit 4.
  - **Prerequisites**: Node.js 22+ & pnpm 9+; Rust stable + WebView2 (Windows PC); JDK 21 + Android SDK 35 (Android).

  ```bash
  git clone https://github.com/HaydenXue/puretone.git && cd puretone
  git submodule update --init --recursive
  pnpm install

  pnpm dev              # Preview with ?desktop=1 / ?mode=car / ?mode=tv
  pnpm typecheck && pnpm test

  # Windows PC Desktop
  cargo test --manifest-path src-tauri/Cargo.toml
  pnpm desktop:dev
  pnpm desktop:package

  # Android
  pnpm build && npx cap sync android
  cd android && ./gradlew :app:testDebugUnitTest :app:assembleDebug
  ```

  - **Isolated Dual CI/CD**: Pushing `v*` triggers [android-build.yml](.github/workflows/android-build.yml) (permanently signed APK + `latest.json / beta.json`); pushing `desktop-v*` triggers [desktop-build.yml](.github/workflows/desktop-build.yml) (Windows Setup + Portable ZIP + `desktop-latest.json / desktop-beta.json` with `make_latest: false`).
  - **Permanent Signing**: Fixed `com.xhd2005.puretone` package ID & 50-year release certificate (SHA-256 `89c6ca074542578f6faf341ad1a8f57cbac72f1c89e954fbd3f15756d203a723`) for lossless in-place upgrades.
  - **Architecture & PR Guide**: See [**CONTRIBUTING.md**](CONTRIBUTING.md).
</details>

<details>
  <summary>🙏 Acknowledgments & Inspiration (Expand)</summary>
  <br />

  - **Inspiration**: [EchoMusic](https://github.com/hoowhoami/EchoMusic) · [md3Music](https://github.com/zzyoxml/md3Music) · [UnblockNeteaseMusic](https://github.com/UnblockNeteaseMusic/server) · [SPlayer](https://github.com/imsyy/SPlayer) · [MoeKoeMusic](https://github.com/MoeKoeMusic/MoeKoeMusic)
  - **Open-Source Foundations**: [KuGouMusicApi](https://github.com/MakcRe/KuGouMusicApi) · [Tauri v2](https://v2.tauri.app/) & [Rust](https://www.rust-lang.org/) (Symphonia / cpal / lofty / souvlaki) · [Jetpack Media3](https://github.com/androidx/media) · [Capacitor](https://capacitorjs.com/) · [OkHttp](https://square.github.io/okhttp/) · [Vue 3](https://github.com/vuejs/core) · [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) · [Vite](https://github.com/vitejs/vite) & [Vitest](https://github.com/vitest-dev/vitest) · [Tabler Icons](https://github.com/tabler/tabler-icons) · [LRCLIB](https://github.com/tranxuanthang/lrclib) · and community testers across Android & Windows (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
</details>

---

## 💬 Downloads, Community & Links

- **Official Website**: [melune.eu.cc](https://melune.eu.cc/) · **Author**: Hayden Xue ([@HaydenXue](https://github.com/HaydenXue))
- **Android Stable**: [GitHub Releases (Latest)](https://github.com/HaydenXue/puretone/releases/latest) · [Changelog](CHANGELOG.md)
- **Windows PC Stable**: [desktop-v2.8.3](https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3) · [Desktop Changelog](CHANGELOG-DESKTOP.md)
- **Community & Contributing**: [Discussions](https://github.com/HaydenXue/puretone/discussions) · [Issues](https://github.com/HaydenXue/puretone/issues) · [CONTRIBUTING.md](CONTRIBUTING.md)

## 📄 Disclaimer & Compliance

> **Non-Affiliation Notice**: MELUNE is an independent open-source third-party client under GNU GPL-3.0 with **no affiliation with official KuGou Music**. Pure on-device, zero relay servers, permanently free and ad-free. **Strict Prohibition on Resale & Paid Distribution** — this project accepts no commercial partnerships, ads, or donations.

<details>
  <summary>View Full 8-Clause Legal Disclaimer (Matches In-App <code>ComplianceDisclaimerModal</code>)</summary>
  <br />

1. **Educational & Strictly Non-Commercial Purpose**: Open-sourced free of charge by Hayden Xue (@HaydenXue) under GNU GPL-3.0 solely for studying cross-platform audio architecture, Jetpack Media3, and Liquid Glass UI engineering. Permanently free and ad-free with zero monetization.
2. **Strict Prohibition on Resale & Paid Distribution**: Selling, reselling, repackaging, gating behind paid memberships, or commercially exploiting MELUNE APKs, source code, modded builds, plugin registries, or tutorials is strictly prohibited. Official builds are released free on GitHub only; any paid channel is unauthorized fraud.
3. **Pure On-Device Client & Zero Content Hosting**: Runs exclusively on your device. The author operates no relay or media servers and never stores, uploads, distributes, or provides copyrighted audio, lyrics, or artwork; all requests originate directly from your device.
4. **Intellectual Property & Support Official Platforms**: All audio streams, lyrics, artwork, comments, and platform entitlements belong to their respective music platforms, record labels, and copyright holders. Please support official services and delete evaluation files within 24 hours.
5. **Extension Ecosystem (`melune-ext/v1`) Independence & Liability**: Core remains pure with zero built-in unblocker, downloader, or scraper scripts. Extensions execute strictly inside the `melune-ext/v1` sandbox solely after manual installation and opt-in; users and respective plugin authors bear sole responsibility for any account, copyright, or compliance risks arising from official sample or community plugins.
6. **Privacy & Local Data Boundary**: Zero telemetry, analytics, or credential collection. Sessions are encrypted via Android Keystore / Windows Credential Manager + AES-256-GCM inside your local device sandbox, and JSON backups exclude all cookies and tokens.
7. **GNU GPL-3.0 & "AS-IS" Limitation of Liability**: Provided "AS-IS" without warranties of any kind. To the maximum extent permitted by law, the author and contributors are not liable for any direct, indirect, incidental, or consequential damages arising from the app or any extensions.
8. **Copyright Takedown & 24-Hour Response Channel**: If any rights holder believes this project infringes legitimate rights, please submit proof of ownership via [GitHub Issues](https://github.com/HaydenXue/puretone/issues) and we will remove the material within **24 hours**.
</details>

## 📈 Star History & ⚖️ License

<a href="https://star-history.com/#HaydenXue/puretone&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date" />
  </picture>
</a>

Released under [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html). See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
