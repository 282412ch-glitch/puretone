# 彌音 · MELUNE

<p align="center">
  <a href="https://melune.eu.cc/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-banner.webp" />
      <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/promo/v28-light-07-hero-wide.webp" />
      <img src="docs/screenshots/promo/v28-light-07-hero-wide.webp" width="100%" alt="彌音 · MELUNE v2.8 Windows PC × Android 手機 × 平板三端旗艦海報" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <strong>繁體中文</strong>
</p>

<p align="center">
  專為 <strong>Windows PC</strong> 與 <strong>Android 手機 / 平板 / 車機 / TV</strong>（單一通用 APK 自動適配）打造的液態玻璃開源音樂客戶端（相容酷狗概念版曲庫與多帳號，支援私人雲盤與多音源擴充，純端側無廣告、雙端獨立原生音訊引擎）。<em>音樂終會停止，餘音卻可以綿延。</em>
</p>

<p align="center">
  🌐 <a href="https://melune.eu.cc/"><strong>官方網站</strong></a> ·
  📱 <a href="https://github.com/HaydenXue/puretone/releases/latest"><strong>下載 Android（全形態 APK）</strong></a> ·
  💻 <a href="https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3"><strong>下載 Windows PC（~5 MB）</strong></a> ·
  🧩 <a href="https://github.com/HaydenXue/melune-plugins">官方外掛源</a> ·
  💬 <a href="https://github.com/HaydenXue/puretone/discussions">社群討論</a> ·
  🐛 <a href="https://github.com/HaydenXue/puretone/issues">回饋建議</a>
</p>

<p align="center">
  <a href="https://github.com/HaydenXue/puretone/stargazers"><img src="https://img.shields.io/github/stars/HaydenXue/puretone?style=flat&logo=github&color=f59e0b&label=Stars" alt="GitHub Stars" /></a>
  <a href="https://github.com/HaydenXue/puretone/releases/latest"><img src="https://img.shields.io/github/v/release/HaydenXue/puretone?label=Android&color=3456be" alt="Android Latest Release" /></a>
  <a href="https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3"><img src="https://img.shields.io/badge/Desktop-v2.8.3-3456be?logo=windows" alt="Desktop v2.8.3 Release" /></a>
  <a href="https://github.com/HaydenXue/puretone/actions/workflows/android-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/HaydenXue/puretone/android-build.yml?branch=main&label=Android%20CI" alt="Android CI" /></a>
  <a href="https://github.com/HaydenXue/puretone/actions/workflows/desktop-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/HaydenXue/puretone/desktop-build.yml?label=Desktop%20CI" alt="Desktop CI" /></a>
  <img src="https://img.shields.io/badge/Platform-Android%2010~17%20%7C%20Windows%20x64-brightgreen" alt="Android & Windows x64" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-orange" alt="License GPLv3" /></a>
</p>

---

## ⚡ 為什麼選擇彌音 · MELUNE？

| 維度 | 彌音 · MELUNE（Tauri v2 + Rust / Media3） | 常見 Electron 音樂客戶端 |
| --- | --- | --- |
| **PC 安裝包體積** | **~5 MB**（系統 WebView2 + 靜態 Rust 音訊引擎） | 120 – 260 MB（內嵌完整 Chromium） |
| **原生音訊引擎** | 純 Rust **雙卡座無縫混音** · 原生 **DSD64–256** · 10 段 32-bit EQ · FFT 空間捲積 · BS.1770 響度均衡 | 瀏覽器 `<audio>` 或 JS 軟混 |
| **弱網 & 藍牙體驗** | **4.0 秒環形緩衝 + 2.2 秒滯回防抖 + HTTP Range 續傳**；藍牙熱插拔自動切換 A2DP（規避免持 HFP） | 弱網高頻卡頓、切藍牙常需重啟 |
| **三端零後端協同** | **「彌音接力 2.0」**：手機 ↔ 平板 ↔ PC 雙向 TCP 免密互控、續播提醒、**區網無損直傳 & 家庭 NAS 串流** | 依賴第三方雲服或無多端接力 |
| **視覺與互動** | **Apple HIG 液態玻璃美學** · 真透明系統匣控制台 · 零白邊三欄 · 120Hz 逐字歌詞與黑膠舞台 | 通用 Web 殼或廣告彈窗堆砌 |
| **隱私與擴充** | **`melune-ext/v1` 沙盒外掛** · 硬體級金鑰加密 · 零後端中轉 · GPL-3.0 永久免費無廣告 | 閉源黑盒或付費套殼 |

> 💡 **喜歡彌音？** 點擊右上角 ⭐ **Star** 支持迭代，歡迎加入 [Discussions](https://github.com/HaydenXue/puretone/discussions) 一起討論下一代特性！

---

## 🎨 v2.8 三端旗艦畫報

<table>
  <tr>
    <td align="center" width="33.3%"><img src="docs/screenshots/promo/v28-light-01-cover.webp" alt="彌音 v2.8 三端全家桶總覽" /></td>
    <td align="center" width="33.3%"><img src="docs/screenshots/promo/v28-light-02-pc-tahoe.webp" alt="Windows PC 晶透液態玻璃三欄主頁" /></td>
    <td align="center" width="33.3%"><img src="docs/screenshots/promo/v28-light-03-tablet-split.webp" alt="Android 平板原生雙欄與橫螢幕沉浸舞台" /></td>
  </tr>
  <tr>
    <td align="center" width="33.3%"><img src="docs/screenshots/promo/v28-light-04-comments-vinyl.webp" alt="側欄熱評與全螢幕黑膠沉浸舞台" /></td>
    <td align="center" width="33.3%"><img src="docs/screenshots/promo/v28-light-05-connect.webp" alt="彌音接力 2.0 三端無縫續播與遙控" /></td>
    <td align="center" width="33.3%"><img src="docs/screenshots/promo/v28-light-06-nas-finale.webp" alt="電腦變家庭無損曲庫與 WebDAV 跨網同步" /></td>
  </tr>
</table>

<details>
  <summary>📸 點擊展開三端實機介面原圖（Windows PC · Android 手機 · 平板）</summary>
  <br />

  **Windows PC 桌面端**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-dark.webp" alt="PC 深色三欄主頁" /><br /><sub>OLED 深色三欄主頁</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-light.webp" alt="PC 淺色空氣玻璃主頁" /><br /><sub>淺色空氣玻璃主頁</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-vinyl.webp" alt="PC 全螢幕黑膠舞台" /><br /><sub>沉浸黑膠唱片舞台</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-connect.webp" alt="PC 彌音接力工作台" /><br /><sub>彌音接力 2.0 協同工作台</sub></td>
    </tr>
  </table>

  **Android 手機端**
  <table>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/home-light.webp" alt="淺色主頁" /><br /><sub>淺色晶透主頁</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/home-dark.webp" alt="深色主頁" /><br /><sub>深色 OLED 主頁</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/np-moonsea.webp" alt="封面流體播放頁" /><br /><sub>封面流體播放頁</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-connect.webp" alt="手機接力抽屜" /><br /><sub>彌音接力遙控抽屜</sub></td>
    </tr>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/audio-workbench.webp" alt="4 標籤音訊工作台" /><br /><sub>4 標籤音訊工作台</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/fm-light.webp" alt="淺彩私人 FM" /><br /><sub>淺彩黑膠私人 FM</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/stats-7d.webp" alt="Replay 聽歌檔案" /><br /><sub>Replay 檔案洞察</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/plugins-hub.webp" alt="沙盒擴充外掛商店" /><br /><sub>沙盒擴充外掛商店</sub></td>
    </tr>
  </table>

  **Android 平板與橫螢幕沉浸舞台**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tablet-nowplaying.webp" alt="平板雙欄播放舞台" /><br /><sub>平板橫螢幕雙欄播放舞台</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/tablet-home.webp" alt="平板邊欄主頁" /><br /><sub>平板液態玻璃邊欄主頁</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/landscape-vinyl.webp" alt="橫螢幕沉浸台" /><br /><sub>橫螢幕沉浸台與雙語歌詞</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/landscape-coverflow.webp" alt="橫螢幕 3D 封面牆" /><br /><sub>橫螢幕 3D 封面牆</sub></td>
    </tr>
  </table>
</details>

---

## ✨ 核心特性一覽

### 💻 Windows PC 桌面端（`v2.8.1` · Tauri v2 + Rust）
- **純 Rust 雙卡座防爆音引擎**：`Symphonia` + 原生 **DSD64–256** + `cpal` 音效卡直出；內建 10 段 EQ、FFT 捲積空間音效（支援本機 `.irs/.wav` 匯入/刪除）、BS.1770 響度均衡（`-11 ~ -18 LUFS`）、4.0s 弱網緩衝滯回防抖與藍牙 A2DP 熱插拔自動切路由。
- **液態玻璃三欄 & 黑膠舞台**：零白邊滾輪側欄、真透明液態玻璃系統匣控制台、底欄真實解碼規格徽章、沉浸黑膠唱片舞台（唱臂連動 + 詞軸偏移微調 + 懸停時間戳直跳 + 日韓羅馬音）、可展開佇列的置頂迷你懸浮窗。
- **高效歌單工作台**：欄頭排序持久化與全域預設排序、曲目批次多選浮條、智慧查重保留高音質、完整四層專輯補全、右側欄蘋果化熱評、2,000+ 曲目虛擬捲動與多執行緒本機下載。
- **三端對稱「彌音接力 2.0」**：雙向 TCP 免廣播發現、手機/平板暫停 15 分鐘內仍可秒觸底欄「繼續播放」膠囊、遠端待播佇列點播、區網無損直傳（FLAC/DSD 傳完即播）與家庭無損 NAS 串流。

### 📱 Android 手機 & 平板端（`v2.8.1` · Capacitor 7 + Media3）
- **純端側完整曲庫生態**：原生相容酷狗概念版曲庫、酷狗雲端硬碟、每日精選、55 官方榜單、44 場景私人 FM、多帳號 AES-256-GCM 硬體加密切換，支援全站 Apple Music 規範歌曲封面與歌單預設排序記憶。
- **原生平板 & 液態玻璃互動**：`sw ≥ 600dp` 自動解鎖橫直螢幕雙欄邊欄與分欄沉浸播放台；全站 Direct-DOM 零閃爍抽屜、原子級零閃現封面橫滑切歌、建置期自動相容 Android 10–11 / Chromium 80+ 舊機型。
- **4 標籤專業聲學工作台**：真實落盤音質核驗、7 大雲端音效（伴奏/人聲雙軌 0ms 秒切）、原生空間捲積（54 品牌耳機 + 1200+ 預設 + 本機 `.irs/.wav`）、32-bit 10 段 EQ 與三端統一歌曲過渡（無縫 / 淡入淡出 / 智慧銜接）。
- **120Hz 硬體逐字歌詞 & 桌面懸浮歌詞**：支援 KRC 逐字 + 譯文 + 日韓羅馬音（三級回退 LRCLIB）、副歌高潮標記直跳與 1080P 海報工坊；零 WebView 原生 Kotlin 桌面懸浮歌詞，鎖定螢幕/背景零漏句。
- **系統級底層加固**：原生抗 Doze 睡眠定時（單調時鐘 + `AlarmManager` 精準到期）、Android 16 即時活動與全廠商系統靈動島進度/歌詞標準協定、澎湃/廠商鎖定螢幕 5 鍵切歌、藍牙熱插拔修復、原生二進位 FLAC/ID3v2 掃描與雙管道安全 OTA 更新。

### 🧩 沙盒擴充外掛生態（`melune-ext/v1`）
主程式保持極簡合規，所有進階擴充均託管於官方獨立源 [**`HaydenXue/melune-plugins`**](https://github.com/HaydenXue/melune-plugins)（Android `melune-registry.json` 與 PC `melune-desktop-registry.json` 雙端隔離，按需安裝、強制 SHA-256 校驗、零明文 Token 暴露、原生液態玻璃 UI）：
- **9 款官方擴充**：聽歌識曲 · 封面視界（3D 封面牆 / 球面蜂巢牆） · 本機音樂 · 歌單匯入 · 歌曲下載（64 KB 串流標籤/封面/歌詞內嵌） · 音源解灰 · 歌詞淨化 · 每日簽到 · 自動組隊。
- **開發者與演進文件**：👉 [`docs/PLUGIN_SPEC.md`](docs/PLUGIN_SPEC.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

<details>
  <summary>🛠️ 技術棧、本機開發與原始碼建置指南（開發者點擊展開）</summary>
  <br />

  - **核心棧**：Tauri v2 + Rust（`Symphonia` / `cpal` / `lofty` / `souvlaki` / `rusqlite` / `keyring`）｜Capacitor 7.6 + Kotlin + Jetpack Media3 1.5 + OkHttp 4.12｜Vue 3.5 + TypeScript 5.8 + Pinia 3 + Tailwind CSS v4 + Vite 6｜Vitest 3（418 項單測 · 70 套件）+ Rust `cargo test` + JUnit 4。
  - **前置環境**：Node.js 22+ & pnpm 9+；桌面端需 Rust stable + WebView2；Android 端需 JDK 21 + Android SDK 35。

  ```bash
  git clone https://github.com/HaydenXue/puretone.git && cd puretone
  git submodule update --init --recursive
  pnpm install

  pnpm dev              # 瀏覽器開啟 http://localhost:5173/?desktop=1 預覽 PC 介面
  pnpm typecheck && pnpm test

  # Windows PC 桌面端
  cargo test --manifest-path src-tauri/Cargo.toml
  pnpm desktop:dev
  pnpm desktop:package

  # Android
  pnpm build && npx cap sync android
  cd android && ./gradlew :app:testDebugUnitTest :app:assembleDebug
  ```

  - **雙端隔離 CI/CD**：推送 `v*` 觸發 [android-build.yml](.github/workflows/android-build.yml) 發布永久簽章 APK 並更新 `latest.json / beta.json`；推送 `desktop-v*` 觸發 [desktop-build.yml](.github/workflows/desktop-build.yml) 發布 Windows Setup + Portable ZIP 並僅更新 `desktop-latest.json / desktop-beta.json`（`make_latest: false` 互不串推）。
  - **永久簽章與無損升級**：固定套件名稱 `com.xhd2005.puretone` 與 50 年正式發布憑證（SHA-256 `89c6ca074542578f6faf341ad1a8f57cbac72f1c89e954fbd3f15756d203a723`），任意歷史版本均可直接無損覆蓋升級。
  - **完整架構導覽與 PR 貢獻流程**：請參閱 [**CONTRIBUTING.md**](CONTRIBUTING.md)。
</details>

<details>
  <summary>🙏 鳴謝與靈感來源（點擊展開）</summary>
  <br />

  - **靈感啟發**：[EchoMusic](https://github.com/hoowhoami/EchoMusic) · [UnblockNeteaseMusic](https://github.com/UnblockNeteaseMusic/server) · [SPlayer](https://github.com/imsyy/SPlayer) · [MoeKoeMusic](https://github.com/MoeKoeMusic/MoeKoeMusic)
  - **底層開源基石**：[KuGouMusicApi](https://github.com/MakcRe/KuGouMusicApi) · [Tauri v2](https://v2.tauri.app/) & [Rust](https://www.rust-lang.org/)（Symphonia / cpal / lofty / souvlaki）· [Jetpack Media3](https://github.com/androidx/media) · [Capacitor](https://capacitorjs.com/) · [OkHttp](https://square.github.io/okhttp/) · [Vue 3](https://github.com/vuejs/core) · [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) · [Vite](https://github.com/vitejs/vite) & [Vitest](https://github.com/vitest-dev/vitest) · [Tabler Icons](https://github.com/tabler/tabler-icons) · [LRCLIB](https://github.com/tranxuanthang/lrclib) · 以及所有參與真機實測的社群夥伴（完整清單見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。
</details>

---

## 💬 下載、社群與支援

- **官方網站**：[melune.eu.cc](https://melune.eu.cc/) · **作者**：Hayden Xue（[@HaydenXue](https://github.com/HaydenXue)）
- **Android 正式版**：[GitHub Releases (Latest)](https://github.com/HaydenXue/puretone/releases/latest) · [更新日誌](CHANGELOG.md)
- **Windows PC 正式版**：[desktop-v2.8.3](https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3) · [桌面端更新日誌](CHANGELOG-DESKTOP.md)
- **參與貢獻 & 交流**：[GitHub Discussions](https://github.com/HaydenXue/puretone/discussions) · [GitHub Issues](https://github.com/HaydenXue/puretone/issues) · [貢獻指南](CONTRIBUTING.md)

## 📄 合規與免責聲明

> **非官方開源聲明**：本專案由獨立開發者基於 GPL-3.0 開源維護，與酷狗音樂官方無任何隸屬或合作關係；純端側直連、零資源伺服器託管、永久免費無廣告。**嚴禁任何個人或組織倒賣、收費分發或用於商業引流**，本專案亦不接受任何商業合作、廣告或捐贈。

<details>
  <summary>展開完整 8 條合規免責聲明（與應用內 <code>ComplianceDisclaimerModal</code> 嚴格一致）</summary>
  <br />

1. **開源學習與永久免費定位**：彌音 · MELUNE 由獨立開發者 Hayden Xue (@HaydenXue) 基於 GNU GPL-3.0 協議開源發布，僅供跨平台音訊架構、Jetpack Media3 與 Liquid Glass 互動美學技術學習交流。本軟體永久免費、無廣告、無付費牆或商業變現。
2. **嚴禁倒賣、收費分發與商業利用**：嚴禁任何個人或組織將彌音安裝包、原始碼、客製修改版、外掛源或下載教學打包倒賣、付費解鎖、會員代購或用於任何商業引流與營利活動。官方僅透過 GitHub 免費開源發布，任何收費管道均為盜賣詐欺。
3. **純端側直連與零資源託管聲明**：本軟體為完全執行於本機裝置的純用戶端工具，開發者不架設、不營運任何音樂中轉或資源伺服器，亦不儲存、上傳、分發或提供任何受著作權保護的音訊、歌詞或封面檔案，所有網路請求均由您的裝置直接發起。
4. **智慧財產權歸屬與支持正版原則**：軟體內檢索、展示與播放的曲目音訊、歌詞文本、專輯封面、評論及平台權益，全部智慧財產權均歸屬於原音樂平台、唱片公司及合法著作權人所有。請尊重創作者並支持正版音樂服務，評估產物請於 24 小時內從個人裝置中清除。
5. **擴充生態（`melune-ext/v1`）獨立性與使用者自主免責**：彌音主程式核心保持純淨合規，不內建第三方音源抓取、下載或自動化腳本；所有擴充均執行於受限的 `melune-ext/v1` 沙盒中，且僅在您手動安裝與主動啟用後按需執行。無論使用官方範例源或任意第三方社群外掛，引發的帳號風險、版權爭議與合規責任均由使用者與對應外掛作者自行承擔，與彌音作者無涉。
6. **隱私保護與本機資料邊界**：本軟體不蒐集、不上報任何個人資訊與行為日誌，帳號工作階段透過 Android Keystore / Windows 認證管理員（Credential Manager）+ AES-256-GCM 硬體級加密隔離於本機沙盒中；JSON 備份嚴格排除所有登入 Cookie 與 Token。
7. **GPL-3.0 開源授權與「按原樣提供」責任限制**：本軟體按 GNU GPL-3.0 授權條款「按原樣（AS-IS）」提供，不附帶任何明示或默示擔保；在適用法律允許的最大範圍內，作者及貢獻者不對使用本軟體或任何擴充產生的直接、間接、附帶或衍生損害承擔責任。
8. **版權權利人通知與 24 小時快速下架通道**：若任何版權方認為本專案侵犯其合法權益，請攜帶權屬證明透過 [GitHub Issues](https://github.com/HaydenXue/puretone/issues) 聯繫，我們將在核實後 **24 小時內** 立即刪除或下架相關內容。
</details>

## 📈 Star History & ⚖️ 開源協議

<a href="https://star-history.com/#HaydenXue/puretone&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date" />
  </picture>
</a>

基於 [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html) 協議發布，詳見 [LICENSE](LICENSE) 與 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
