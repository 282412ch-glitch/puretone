# 彌音 · MELUNE

<p align="center">
  <a href="https://melune.eu.cc/">
    <img src="docs/screenshots/promo/v283-09-hero-wide.webp" width="100%" alt="彌音 · MELUNE v2.8.3 五塊螢幕，同一個播放器（手機 · 平板 · 電腦 · 車機 · 電視）" />
  </a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <strong>繁體中文</strong>
</p>

<p align="center">
  <strong>五塊螢幕，同一個播放器。</strong>專為 <strong>Windows PC</strong> 與 <strong>Android 手機 / 平板 / 車機 / TV</strong>（單一通用 APK 自動適配）打造的液態玻璃開源音樂客戶端，原生相容酷狗概念版曲庫、私人雲端硬碟與多音源擴充，純端側無廣告、雙端獨立原生音訊引擎。<em>音樂終會停止，餘音卻可以綿延。</em>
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
  <img src="https://img.shields.io/badge/Screens-Phone%20%7C%20Tablet%20%7C%20PC%20%7C%20Car%20%7C%20TV-brightgreen" alt="5 Form Factors" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-orange" alt="License GPLv3" /></a>
</p>

---

## ⚡ 為什麼選擇彌音 · MELUNE？

| 維度 | 彌音 · MELUNE（Tauri v2 + Rust / Media3） | 常見 Electron / 套殼音樂客戶端 |
| --- | --- | --- |
| **五端合一形態** | **Windows PC (~5 MB)** + **單一通用 Android APK** 自動辨識**手機 / 平板 / 車機座艙 / Android TV**，不收車機/電視會員 | 多端割裂、車機電視常彈會員或開屏廣告 |
| **原生音訊引擎** | 純 Rust **雙卡座無縫混音** · 原生 **DSD64–256** · 10 段 32-bit EQ · FFT 空間捲積 · **真實解碼規格上報 & 誠實音質上限** | 瀏覽器 `<audio>` 軟混、音質標示虛高 |
| **多音源 & 雲端硬碟** | **雙端原生網頁安全登入**（零 2046 / -462）聚合 **酷狗 / 網易雲 / QQ 音樂 / 汽水音樂** + **雙端私人雲端上傳**與裝置管理 | 單一曲庫、手動複製 Cookie 或缺雲端同步 |
| **弱網 & 藍牙體驗** | **4.0 秒環形緩衝 + 2.2 秒滯回防抖 + HTTP Range 續傳**；藍牙熱插拔自動切換 A2DP（規避免持 HFP） | 弱網高頻卡頓、連藍牙常需重啟 App |
| **零後端跨端協同** | **「彌音接力 2.0」**：手機 ↔ 平板 ↔ PC ↔ TV 區網免密互控、續播提醒、**區網無損直傳 & 家庭 NAS 串流** | 依賴第三方雲服或無多端接力 |
| **液態玻璃 & 隱私** | **光學折射液態玻璃** · 系統級零閃爍折疊與抽屜 · **`melune-ext/v1` 13 款沙盒外掛** · 硬體加密 · GPL-3.0 永久免費 0 廣告 | 閉源黑盒、閃爍卡頓或廣告彈窗堆砌 |

> 💡 **喜歡彌音？** 點擊右上角 ⭐ **Star** 支持迭代，歡迎加入 [Discussions](https://github.com/HaydenXue/puretone/discussions) 一起討論下一代特性！

---

## 🎨 v2.8.3 五塊螢幕旗艦畫報

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-01-cover.webp" alt="彌音 v2.8.3 五塊螢幕，同一個播放器" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-02-multisource.webp" alt="外掛化多音源聚合搜尋與優先順序" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-05-pc.webp" alt="Windows PC 液態玻璃三欄與側欄熱評" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-03-phone.webp" alt="Android 手機光學液態玻璃與彌音接力" /></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-04-tablet.webp" alt="Android 平板原生雙欄與大字歌詞" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-06-car.webp" alt="車機日夜雙色駕駛艙與大按鍵盲操" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-07-tv.webp" alt="客廳 Android TV 電影感主頁、KTV 與防燒屏畫報" /></td>
    <td align="center" width="25%"><img src="docs/screenshots/promo/v283-08-opensource.webp" alt="開源免費、零廣告、持續迭代" /></td>
  </tr>
</table>

<details>
  <summary>📸 點擊展開五端實機介面原圖（Windows PC · 車機駕駛艙 · Android TV · 手機 · 平板）</summary>
  <br />

  **Android 車機駕駛艙 & 客廳 Android TV**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/car-dark.webp" alt="車機暗夜防眩光駕駛艙" /><br /><sub>車機暗夜防眩光駕駛艙 · 駕駛場景電台</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/car-light.webp" alt="車機日間防眩光駕駛艙" /><br /><sub>車機日間防眩光駕駛艙 · 方向盤媒體鍵</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tv-home.webp" alt="Android TV 客廳主頁" /><br /><sub>Android TV 客廳電影感主頁 · 遙控器順滑導覽</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/tv-ktv.webp" alt="Android TV KTV 逐字大螢幕歌詞" /><br /><sub>客廳 KTV 逐字大螢幕歌詞 · 手機同網點歌</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tv-poster.webp" alt="Android TV OLED 防燒屏畫報屏保" /><br /><sub>TV 閒置 OLED 防燒屏畫報屏保</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-multisource.webp" alt="PC 多音源聚合搜尋" /><br /><sub>全端外掛化多音源聚合搜尋（酷狗 / 網易雲 / QQ / 汽水）</sub></td>
    </tr>
  </table>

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
      <td align="center" width="25%"><img src="docs/screenshots/home-light.webp" alt="光學液態玻璃主頁" /><br /><sub>光學折射液態玻璃主頁</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/home-dark.webp" alt="深色 OLED 主頁" /><br /><sub>深色 OLED 主頁</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/np-moonsea.webp" alt="封面流體播放頁" /><br /><sub>封面流體播放頁</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-multisource.webp" alt="單行折疊多音源優先順序" /><br /><sub>多音源優先順序單行折疊</sub></td>
    </tr>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-connect.webp" alt="手機接力抽屜" /><br /><sub>彌音接力遙控抽屜</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/audio-workbench.webp" alt="4 標籤音訊工作台" /><br /><sub>4 標籤音訊與誠實音質台</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/stats-7d.webp" alt="Replay 聽歌檔案" /><br /><sub>Replay 檔案洞察</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/plugins-hub.webp" alt="沙盒擴充外掛商店" /><br /><sub>13 款官方沙盒外掛</sub></td>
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

### 💻 Windows PC 桌面端（`v2.8.3` · Tauri v2 + Rust）
- **純 Rust 雙卡座防爆音引擎**：`Symphonia` + 原生 **DSD64–256** + `cpal` 音效卡直出；內建 10 段 EQ、FFT 捲積空間音效（支援本機 `.irs/.wav` 匯入/刪除）、BS.1770 響度均衡（`-11 ~ -18 LUFS`）、4.0s 弱網緩衝滯回防抖、藍牙 A2DP 熱插拔自動切路由，以及**按實播上限自動置灰不可用高音質檔位**。
- **獨立隔離 WebView2 官方網頁登入**：Rust 側獨立設定目錄（`web-auth-profile`、零 Tauri IPC 暴露）承載官方安全登入，配合三大音源外掛實現零風控一鍵同步網易雲 / QQ 音樂 / 汽水音樂歌單。
- **液態玻璃三欄 & 私人雲端工作台**：零白邊滾輪側欄、真透明系統匣控制台、底部獨立懸浮彈窗（矮視窗自適應限高）、原生 Apple 風格私人音樂雲端上傳（單曲/整資料夾/手動匹配封面歌詞）、線上登入裝置管理、2,000+ 曲目虛擬捲動與沉浸黑膠唱片舞台。
- **全端對稱「彌音接力 2.0」**：雙向 TCP 免廣播發現、15 分鐘內暫停續播膠囊、遠端待播佇列點播、區網無損直傳（FLAC/DSD 傳完即播）與家庭無損 NAS 串流。

### 📱 Android 四端通用 APK（`v2.8.3` · Capacitor 7 + Media3）
- **單一安裝包覆蓋手機 · 平板 · 車機 · Android TV**：自動辨識標準及主流車機（比亞迪 DiLink / 8155 / 8295 / 億咖通 / 德賽西威 / 深藍 / 阿維塔 / 領克 / UIS7862 / TS10 等）與 Android TV / 極米 / 堅果 / 當貝等投影盒子；支援 12 秒防誤觸切換預覽與寬螢幕自動隱藏懸浮出口。
- **車機駕駛艙 & TV 客廳大螢幕**：共用手機端 0ms SQLite 歌單快照 + 全量漸進分頁（上限 5,000+ 首 + 120 首分批 60fps 渲染 + 100% 全曲入隊）；車機提供日夜防眩光座艙、駕駛場景電台、多音源搜尋與原生無裁切大開關；TV 提供 10-Foot 遙控器焦點導覽（臨底自動預擴）、KTV 逐字大螢幕歌詞、快捷抽屜與 OLED 防燒屏畫報屏保。
- **旗艦私人音樂雲端 & 帳號安全**：支援單曲/整資料夾/本機曲庫一鍵同步至酷狗私人雲端並手動匹配正版歌詞封面；新增「登入裝置管理」，折疊歸組多端工作階段並支援一鍵踢下線。
- **誠實音質 & 4 標籤專業聲學工作台**：Android Media3 即時上報真實硬體解碼 `audioSpec` 並按實播上限自動置灰不可用高檔位；支援 7 大雲端音效（伴奏/人聲 0ms 秒切）、54 品牌耳機空間捲積（1,200+ 預設 + 本機 `.irs/.wav`）、32-bit 10 段 EQ 與無縫/淡入淡出/智慧節奏過渡。
- **光學折射液態玻璃 & 系統級零閃爍**：真實光學折射底部膠囊、預設零白屏冷啟動、純高度測量折疊引擎 `SmoothCollapse` 根治設定頁與彈窗閃爍；支援 120Hz KRC 逐字雙語/羅馬音歌詞、原生 Kotlin 桌面懸浮歌詞、Android 16 即時活動/廠商靈動島標準協定與抗 Doze 睡眠定時。

### 🧩 沙盒擴充外掛生態（`melune-ext/v1` · 13 款官方擴充）
主程式保持極簡合規，所有進階擴充均託管於官方獨立源 [**`HaydenXue/melune-plugins`**](https://github.com/HaydenXue/melune-plugins)（Android `melune-registry.json` 與 PC `melune-desktop-registry.json` 雙端隔離，按需安裝、強制 SHA-256 校驗、零明文 Token 暴露、雙端原生內建網頁安全登入橋接）：
- **三大外部音源**：**網易雲源 v1.6.0** · **QQ 音樂 v1.4.0** · **汽水音樂 v1.3.0**（聚合搜尋 + 自訂多音源優先順序 + 官方網頁安全登入同步個人歌單）。
- **10 款核心工具**：**彌音接力 2.0** · **音源解灰 2.0** · **歌曲下載 1.2**（64 KB 串流標籤/封面/歌詞內嵌） · **本機音樂 2.5**（支援 DSD/FLAC/ID3v2） · **聽歌識曲 2.0** · **封面視界 3.1**（3D 封面牆 / 蜂窩牆） · **歌單匯入 2.0** · **歌詞淨化** · **每日簽到** · **自動組隊**。
- **開發者與演進文件**：👉 [`docs/PLUGIN_SPEC.md`](docs/PLUGIN_SPEC.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

<details>
  <summary>🛠️ 技術棧、本機開發與原始碼建置指南（開發者點擊展開）</summary>
  <br />

  - **核心棧**：Tauri v2 + Rust（`Symphonia` / `cpal` / `lofty` / `souvlaki` / `rusqlite` / `keyring`）｜Capacitor 7.6 + Kotlin + Jetpack Media3 1.5 + OkHttp 4.12｜Vue 3.5 + TypeScript 5.8 + Pinia 3 + Tailwind CSS v4 + Vite 6｜Vitest 3（**471 項單測 · 78 套件**）+ Rust `cargo test` + Kotlin JUnit 4。
  - **前置環境**：Node.js 22+ & pnpm 9+；桌面端需 Rust stable + WebView2；Android 端需 JDK 21 + Android SDK 35。

  ```bash
  git clone https://github.com/HaydenXue/puretone.git && cd puretone
  git submodule update --init --recursive
  pnpm install

  pnpm dev              # 瀏覽器開啟 ?desktop=1 / ?mode=car / ?mode=tv 預覽各形態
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

  - **靈感啟發**：[EchoMusic](https://github.com/hoowhoami/EchoMusic) · [md3Music](https://github.com/zzyoxml/md3Music) · [UnblockNeteaseMusic](https://github.com/UnblockNeteaseMusic/server) · [SPlayer](https://github.com/imsyy/SPlayer) · [MoeKoeMusic](https://github.com/MoeKoeMusic/MoeKoeMusic)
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
