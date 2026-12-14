# 弥音 · MELUNE

<p align="center">
  <a href="https://melune.eu.cc/">
    <img src="docs/screenshots/promo/v283-09-hero-wide.webp" width="100%" alt="弥音 · MELUNE v2.8.3 五块屏，同一个播放器（手机 · 平板 · 电脑 · 车机 · 电视）" />
  </a>
</p>

<p align="center">
  <strong>简体中文</strong> · <a href="README.en.md">English</a> · <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center">
  <strong>五块屏，同一个播放器。</strong>专为 <strong>Windows PC</strong> 与 <strong>Android 手机 / 平板 / 车机 / TV</strong>（单一通用 APK 自动适配）打造的液态玻璃开源音乐客户端，原生兼容酷狗概念版曲库、私人云盘与多音源扩展，纯端侧无广告、双端独立原生音频引擎。<em>音乐终会停止，余音却可以绵延。</em>
</p>

<p align="center">
  🌐 <a href="https://melune.eu.cc/"><strong>官方网站</strong></a> ·
  📱 <a href="https://github.com/HaydenXue/puretone/releases/latest"><strong>下载 Android（全形态 APK）</strong></a> ·
  💻 <a href="https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3"><strong>下载 Windows PC（~5 MB）</strong></a> ·
  🧩 <a href="https://github.com/HaydenXue/melune-plugins">官方插件源</a> ·
  💬 <a href="https://github.com/HaydenXue/puretone/discussions">社区讨论</a> ·
  🐛 <a href="https://github.com/HaydenXue/puretone/issues">反馈建议</a>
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

## ⚡ 为什么选择弥音 · MELUNE？

| 维度 | 弥音 · MELUNE（Tauri v2 + Rust / Media3） | 常见 Electron / 套壳音乐客户端 |
| --- | --- | --- |
| **五端合一形态** | **Windows PC (~5 MB)** + **单一通用 Android APK** 自动识别**手机 / 平板 / 车机座舱 / Android TV**，不收车机/电视超会 | 多端割裂、车机电视常强弹会员或开屏广告 |
| **原生音频引擎** | 纯 Rust **双卡座无缝混音** · 原生 **DSD64–256** · 10 段 32-bit EQ · FFT 空间卷积 · **真实解码规格上报 & 诚实音质上限** | 浏览器 `<audio>` 软混，音质档位虚标 |
| **多音源 & 私人云盘** | **双端原生网页安全登录**（零 2046 / -462）聚合 **酷狗 / 网易云 / QQ 音乐 / 汽水音乐** + **双端私人云盘上传**与设备管理 | 单一曲库、手动抠 Cookie 或缺云盘同步 |
| **弱网 & 蓝牙体验** | **4.0 秒环形缓冲 + 2.2 秒滞回防抖 + HTTP Range 续传**；蓝牙热插拔自动切换 A2DP（规避免提 HFP） | 弱网高频卡顿、连蓝牙常需重启 App |
| **零后端跨端协同** | **「弥音接力 2.0」**：手机 ↔ 平板 ↔ PC ↔ TV 局域网免密互控、续播提醒、**局域网无损直传 & 家庭 NAS 串流** | 依赖第三方云服或无多端接力 |
| **液态玻璃 & 隐私** | **光学折射液态玻璃** · 系统级零闪烁折叠与抽屉 · **`melune-ext/v1` 13 款沙箱插件** · 硬件加密 · GPL-3.0 永久免费 0 广告 | 闭源黑盒、闪烁卡顿或广告弹窗堆砌 |

> 💡 **喜欢弥音？** 点击右上角 ⭐ **Star** 支持迭代，欢迎加入 [Discussions](https://github.com/HaydenXue/puretone/discussions) 一起决定下个版本特性！

---

## 🎨 v2.8.3 五块屏旗舰画报

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-01-cover.webp" alt="弥音 v2.8.3 五块屏，同一个播放器" />
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-02-multisource.webp" alt="插件化多音源聚合搜索与优先级排序" />
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-05-pc.webp" alt="Windows PC 液态玻璃三栏与侧栏热评" />
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-03-phone.webp" alt="Android 手机光学液态玻璃与弥音接力" />
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-04-tablet.webp" alt="Android 平板原生双栏与大字歌词" />
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-06-car.webp" alt="车机日夜双色驾驶舱与大按键盲操" />
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-07-tv.webp" alt="客厅 Android TV 电影感主页、KTV 与防烧屏画报" />
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/promo/v283-08-opensource.webp" alt="开源免费、零广告、持续迭代" />
    </td>
  </tr>
</table>

<details>
  <summary>📸 点击展开五端实机界面原图（Windows PC · 车机驾驶舱 · Android TV · 手机 · 平板）</summary>
  <br />

  **Android 车机驾驶舱 & 客厅 Android TV**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/car-dark.webp" alt="车机暗夜防眩光驾驶舱" /><br /><sub>车机暗夜防眩光驾驶舱 · 驾驶场景电台</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/car-light.webp" alt="车机日间防眩光驾驶舱" /><br /><sub>车机日间防眩光驾驶舱 · 方向盘媒体键</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tv-home.webp" alt="Android TV 客厅主页" /><br /><sub>Android TV 客厅电影感主页 · 遥控器顺滑导航</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/tv-ktv.webp" alt="Android TV KTV 逐字大屏歌词" /><br /><sub>客厅 KTV 逐字大屏歌词 · 手机同网点歌</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tv-poster.webp" alt="Android TV OLED 防烧屏画报屏保" /><br /><sub>TV 空闲 OLED 防烧屏画报屏保</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-multisource.webp" alt="PC 多音源聚合搜索" /><br /><sub>全端插件化多音源聚合搜索（酷狗 / 网易云 / QQ / 汽水）</sub></td>
    </tr>
  </table>

  **Windows PC 桌面端**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-dark.webp" alt="PC 深色三栏主页" /><br /><sub>OLED 深色三栏主页</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-light.webp" alt="PC 浅色空气玻璃主页" /><br /><sub>浅色空气玻璃主页</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-vinyl.webp" alt="PC 全屏黑胶舞台" /><br /><sub>沉浸黑胶唱片舞台</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/desktop-connect.webp" alt="PC 弥音接力工作台" /><br /><sub>弥音接力 2.0 协同工作台</sub></td>
    </tr>
  </table>

  **Android 手机端**
  <table>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/home-light.webp" alt="光学液态玻璃主页" /><br /><sub>光学折射液态玻璃主页</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/home-dark.webp" alt="深色 OLED 主页" /><br /><sub>深色 OLED 主页</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/np-moonsea.webp" alt="封面流体播放页" /><br /><sub>封面流体播放页</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-multisource.webp" alt="单行折叠多音源优先级" /><br /><sub>多音源优先级单行折叠</sub></td>
    </tr>
    <tr>
      <td align="center" width="25%"><img src="docs/screenshots/mobile-connect.webp" alt="手机接力抽屉" /><br /><sub>弥音接力遥控抽屉</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/audio-workbench.webp" alt="4 标签音频工作台" /><br /><sub>4 标签音频与诚实音质台</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/stats-7d.webp" alt="Replay 听歌档案" /><br /><sub>Replay 档案洞察</sub></td>
      <td align="center" width="25%"><img src="docs/screenshots/plugins-hub.webp" alt="沙箱扩展插件商店" /><br /><sub>13 款官方沙箱插件</sub></td>
    </tr>
  </table>

  **Android 平板与横屏沉浸舞台**
  <table>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/tablet-nowplaying.webp" alt="平板双栏播放舞台" /><br /><sub>平板横屏双栏播放舞台</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/tablet-home.webp" alt="平板边栏主页" /><br /><sub>平板液态玻璃边栏主页</sub></td>
    </tr>
    <tr>
      <td align="center" width="50%"><img src="docs/screenshots/landscape-vinyl.webp" alt="横屏沉浸台" /><br /><sub>横屏沉浸台与双语歌词</sub></td>
      <td align="center" width="50%"><img src="docs/screenshots/landscape-coverflow.webp" alt="横屏 3D 封面墙" /><br /><sub>横屏 3D 封面墙</sub></td>
    </tr>
  </table>
</details>

---

## ✨ 核心特性一览

### 💻 Windows PC 桌面端（`v2.8.3` · Tauri v2 + Rust）
- **纯 Rust 双卡座防炸音引擎**：`Symphonia` + 原生 **DSD64–256** + `cpal` 声卡直出；内置 10 段 EQ、FFT 卷积空间音效（支持本地 `.irs/.wav` 导入/删除）、BS.1770 响度均衡（`-11 ~ -18 LUFS`）、4.0s 弱网缓冲滞回防抖、蓝牙 A2DP 热插拔自动切路由，以及**按实播上限自动置灰不可用高音质档位**。
- **独立隔离 WebView2 官方网页登录**：Rust 侧独立配置目录（`web-auth-profile`、零 Tauri IPC 暴露）承载官方安全登录，配合三大音源插件实现零风控一键同步网易云 / QQ 音乐 / 汽水音乐歌单。
- **液态玻璃三栏 & 私人云盘工作台**：零白边滚轮侧栏、真透明系统托盘控制台、底部独立悬浮弹窗（矮窗口自适应限高）、原生 Apple 风格私人音乐云盘上传（单曲/整文件夹/手动匹配封面歌词）、在线登录设备管理、2,000+ 曲目虚拟滚动与沉浸黑胶唱片舞台。
- **全端对称「弥音接力 2.0」**：双向 TCP 免广播发现、15 分钟内暂停续播胶囊、远端待播队列点播、局域网无损直传（FLAC/DSD 传完即播）与家庭无损 NAS 串流。

### 📱 Android 四端通用 APK（`v2.8.3` · Capacitor 7 + Media3）
- **一包通吃手机 · 平板 · 车机 · Android TV**：自动识别标准及国产车机（比亚迪 DiLink / 8155 / 8295 / 亿咖通 / 德赛西威 / 深蓝 / 阿维塔 / 领克 / UIS7862 / TS10 等）与 Android TV / 极米 / 坚果 / 当贝等投影盒子；支持 12 秒防误触切换预览与宽屏自动隐藏悬浮出口。
- **车机驾驶舱 & TV 客厅大屏**：共享手机端 0ms SQLite 歌单快照 + 全量渐进分页（上限 5,000+ 首 + 120 首分批 60fps 渲染 + 100% 全曲入队）；车机提供日夜防眩光座舱、驾驶场景电台、多音源搜索与原生无裁切大开关；TV 提供 10-Foot 遥控器焦点导航（临底自动预扩）、KTV 逐字大屏歌词、快捷抽屉与 OLED 防烧屏画报屏保。
- **旗舰私人音乐云盘 & 账号安全**：支持单曲/整文件夹/本机曲库一键同步至酷狗私人云盘与手动匹配正版歌词封面；新增「登录设备管理」，折叠归组多端会话并支持一键踢下线。
- **诚实音质 & 4 标签专业声学工作台**：Android Media3 实时上报真实硬件解码 `audioSpec` 并按实播上限自动置灰不可用高档位；支持 7 大云端音效（伴奏/人声 0ms 秒切）、54 品牌耳机空间卷积（1,200+ 预设 + 本地 `.irs/.wav`）、32-bit 10 段 EQ 与无缝/淡入淡出/智能节奏过渡。
- **光学折射液态玻璃 & 系统级零闪烁**：真实光学折射底部胶囊、默认零白屏冷启动、纯高度测量折叠引擎 `SmoothCollapse` 根治设置页与弹窗闪烁；支持 120Hz KRC 逐字双语/罗马音歌词、原生 Kotlin 桌面悬浮歌词、Android 16 实时活动/厂商灵动岛标准协议与抗 Doze 睡眠定时。

### 🧩 沙箱扩展插件生态（`melune-ext/v1` · 13 款官方扩展）
主程序保持极简合规，所有进阶扩展均托管于官方独立源 [**`HaydenXue/melune-plugins`**](https://github.com/HaydenXue/melune-plugins)（Android `melune-registry.json` 与 PC `melune-desktop-registry.json` 双端隔离，按需安装、强制 SHA-256 校验、零明文 Token 暴露、双端原生内置网页安全登录桥接）：
- **三大外部音源**：**网易云源 v1.6.0** · **QQ 音乐 v1.4.0** · **汽水音乐 v1.3.0**（聚合搜索 + 自定义多音源优先级 + 官方网页安全登录同步个人歌单）。
- **10 款核心工具**：**弥音接力 2.0** · **音源解灰 2.0** · **歌曲下载 1.2**（64 KB 流式标签/封面/歌词内嵌） · **本地音乐 2.5**（支持 DSD/FLAC/ID3v2） · **听歌识曲 2.0** · **封面视界 3.1**（3D 封面墙 / 蜂窝墙） · **歌单导入 2.0** · **歌词净化** · **每日签到** · **自动组队**。
- **开发者与演进文档**：👉 [`docs/PLUGIN_SPEC.md`](docs/PLUGIN_SPEC.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

<details>
  <summary>🛠️ 技术栈、本地开发与源码构建指南（开发者点击展开）</summary>
  <br />

  - **核心栈**：Tauri v2 + Rust（`Symphonia` / `cpal` / `lofty` / `souvlaki` / `rusqlite` / `keyring`）｜Capacitor 7.6 + Kotlin + Jetpack Media3 1.5 + OkHttp 4.12｜Vue 3.5 + TypeScript 5.8 + Pinia 3 + Tailwind CSS v4 + Vite 6｜Vitest 3（**471 项单测 · 78 套件**）+ Rust `cargo test` + Kotlin JUnit 4。
  - **前置环境**：Node.js 22+ & pnpm 9+；桌面端需 Rust stable + WebView2；Android 端需 JDK 21 + Android SDK 35。

  ```bash
  # 1. 克隆仓库（务必拉取 server 子模块）与安装依赖
  git clone https://github.com/HaydenXue/puretone.git && cd puretone
  git submodule update --init --recursive
  pnpm install

  # 2. 前端开发（?desktop=1 / ?mode=car / ?mode=tv 预览各形态）与全量单测
  pnpm dev
  pnpm typecheck && pnpm test

  # 3. Windows PC 桌面端开发、Rust 单测与一键打包（NSIS + 绿色便携版）
  cargo test --manifest-path src-tauri/Cargo.toml
  pnpm desktop:dev
  pnpm desktop:package

  # 4. Android 构建、同步与调试包
  pnpm build && npx cap sync android
  cd android && ./gradlew :app:testDebugUnitTest :app:assembleDebug
  ```

  - **双端隔离 CI/CD**：推送 `v*` 触发 [android-build.yml](.github/workflows/android-build.yml) 发布永久签名 APK 并更新 `updates` 分支 `latest.json / beta.json`；推送 `desktop-v*` 触发 [desktop-build.yml](.github/workflows/desktop-build.yml) 发布 Windows Setup + Portable ZIP 并仅更新 `desktop-latest.json / desktop-beta.json`（配置 `make_latest: false` 互不串推）。
  - **永久签名与无损升级**：固定包名 `com.xhd2005.puretone` 与 50 年发布证书（SHA-256 `89c6ca074542578f6faf341ad1a8f57cbac72f1c89e954fbd3f15756d203a723`），任意历史版本均可直接无损覆盖升级。
  - **完整架构导览与 PR 贡献流程**：请查看 [**CONTRIBUTING.md**](CONTRIBUTING.md)。
</details>

<details>
  <summary>🙏 鸣谢与灵感来源（点击展开）</summary>
  <br />

  - **灵感启发**：[EchoMusic](https://github.com/hoowhoami/EchoMusic) · [md3Music](https://github.com/zzyoxml/md3Music) · [UnblockNeteaseMusic](https://github.com/UnblockNeteaseMusic/server) · [SPlayer](https://github.com/imsyy/SPlayer) · [MoeKoeMusic](https://github.com/MoeKoeMusic/MoeKoeMusic)
  - **底层开源基石**：[KuGouMusicApi](https://github.com/MakcRe/KuGouMusicApi) · [Tauri v2](https://v2.tauri.app/) & [Rust](https://www.rust-lang.org/)（Symphonia / cpal / lofty / souvlaki）· [Jetpack Media3](https://github.com/androidx/media) · [Capacitor](https://capacitorjs.com/) · [OkHttp](https://square.github.io/okhttp/) · [Vue 3](https://github.com/vuejs/core) · [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) · [Vite](https://github.com/vitejs/vite) & [Vitest](https://github.com/vitest-dev/vitest) · [Tabler Icons](https://github.com/tabler/tabler-icons) · [LRCLIB](https://github.com/tranxuanthang/lrclib) · 以及所有参与真机实测的社区伙伴（完整清单见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。
</details>

---

## 💬 下载、社区与支持

- **官方网站**：[melune.eu.cc](https://melune.eu.cc/) · **作者**：Hayden Xue（[@HaydenXue](https://github.com/HaydenXue)）
- **Android 正式版**：[GitHub Releases (Latest)](https://github.com/HaydenXue/puretone/releases/latest) · [更新日志](CHANGELOG.md)
- **Windows PC 正式版**：[desktop-v2.8.3](https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.3) · [桌面端更新日志](CHANGELOG-DESKTOP.md)
- **参与贡献 & 交流**：[GitHub Discussions](https://github.com/HaydenXue/puretone/discussions) · [GitHub Issues](https://github.com/HaydenXue/puretone/issues) · [贡献指南](CONTRIBUTING.md)

## 📄 合规与免责声明

> **非官方开源声明**：本项目由独立开发者基于 GPL-3.0 开源维护，与酷狗音乐官方无任何隶属或合作关系；纯端侧直连、零资源服务器托管、永久免费无广告。**严禁任何个人或组织倒卖、收费分发或用于商业引流**，本项目亦不接受任何商业合作、广告或捐赠。

<details>
  <summary>展开完整 8 条合规免责声明（与应用内 <code>ComplianceDisclaimerModal</code> 严格一致）</summary>
  <br />

1. **开源学习与永久免费定位**：弥音 · MELUNE 由独立开发者 Hayden Xue (@HaydenXue) 基于 GNU GPL-3.0 协议开源发布，仅面向跨平台音频架构、Jetpack Media3 与 Liquid Glass 交互美学技术学习交流。本软件永久免费、无广告、无付费墙或商业变现。
2. **严禁倒卖、收费分发与商业利用**：严禁任何个人或组织将弥音安装包、源码、定制修改版、插件源或下载教程打包倒卖、付费解锁、会员代购或用于任何商业引流与盈利活动。官方仅通过 GitHub 免费开源发布，任何收费渠道均为盗卖欺诈。
3. **纯端侧直连与零资源托管声明**：本软件为完全运行于本地设备的纯客户端工具，开发者不架设、不运营任何音乐中转或资源服务器，亦不存储、上传、分发或提供任何受著作权保护的音频、歌词或封面文件，所有网络请求均由您的设备直接发起。
4. **知识产权归属与支持正版原则**：软件内检索、展示与播放的曲目音频、歌词文本、专辑封面、评论及平台权益，全部知识产权均归属于原音乐平台、唱片公司及合法著作权人所有。请尊重创作者并支持正版音乐服务，评估产物请于 24 小时内从个人设备中清除。
5. **扩展生态（`melune-ext/v1`）独立性与用户自主免责**：弥音主程序核心保持纯净合规，不内置第三方音源抓取、下载或自动化脚本；所有扩展均运行于受限的 `melune-ext/v1` 沙盒中，且仅在您手动安装与主动启用后按需运行。无论使用官方示例源或任意第三方社区插件，引发的账号风险、版权争议与合规责任均由用户与对应插件作者自行承担，与弥音作者无涉。
6. **隐私保护与本地数据边界**：本软件不收集、不上报任何个人信息与行为日志，账号会话通过 Android Keystore / Windows 凭据管理器（Credential Manager）+ AES-256-GCM 硬件级加密隔离于本机沙盒中；JSON 备份严格排除所有登录 Cookie 与 Token。
7. **GPL-3.0 开源许可与“按原样提供”责任限制**：本软件按 GNU GPL-3.0 许可证“按原样（AS-IS）”提供，不附带任何明示或默示担保；在适用法律允许的最大范围内，作者及贡献者不对使用本软件或任何扩展产生的直接、间接、附带或衍生损害承担责任。
8. **版权权利人通知与 24 小时快速下架通道**：若任何版权方认为本项目侵犯其合法权益，请携带权属证明通过 [GitHub Issues](https://github.com/HaydenXue/puretone/issues) 联系，我们将在核实后 **24 小时内** 立即删除或下架相关内容。
</details>

## 📈 Star History & ⚖️ License

<a href="https://star-history.com/#HaydenXue/puretone&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=HaydenXue/puretone&type=Date" />
  </picture>
</a>

基于 [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html) 开源发布，详见 [LICENSE](LICENSE) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
