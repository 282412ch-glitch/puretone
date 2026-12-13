# MELUNE 更新日志

## v2.8.3-beta.3

### 双端旗舰音乐云盘 · Apple HIG Android TV 影院大屏与 CarPlay 级车机驾驶舱 · 登录设备智能去重折叠 · 全端苹果弹簧动效

> 本版本在单一通用安装包（唯一包名 `com.xhd2005.puretone` + 永久签名，Release 严格仅打 `arm64-v8a`）内，一次性交付双端旗舰音乐云盘完整闭环，原生内置经真实 Android 16 TV 与 Android 13 Automotive 模拟器验证的电视大屏与车机驾驶舱两套专属形态，并补齐登录设备去重折叠与全端物理弹簧动效，无损覆盖升级。

#### 一、双端旗舰「音乐云盘」全面升级
- **彻底修复云盘连播自动切歌失败与 100 首截断**：`urlResolver` 原生识别 `isCloudTrack` 云盘曲目，队列自动切至第 2、3 首私人/无版权云盘音轨时全程直连酷狗云盘流；移动端与 PC 端均补齐滚动自动分页加载，彻底打破 100 首上限。
- **三模式「上传到云盘」清爽无模糊弹窗（零 OOM 流式分片 + 秒传）**：新增「上传歌曲」「上传文件夹」「匹配上传」与「从本机扫描曲库挑选」入口，底层通过原生 Kotlin / Rust 64KB 流式 MD5 与 1MB 切片上传（100MB FLAC 全程低内存防 OOM），自动命中酷狗云端秒传，支持手动搜索曲库精准绑定正版封面与逐字歌词，并配备实时速率/分片/取消/重试传输队列与多选批量管理；弹窗去背景模糊、实色防透字，配备苹果弹簧滑入/弹出与内部切页过渡。

#### 二、Android TV 客厅 10-Foot 影院大屏（Apple Music tvOS 26 无边框美学）
- **真·电视桌面与遥控器全支持**：补齐 `leanback`、`touchscreen required="false"`、`LEANBACK_LAUNCHER` 与 `320×180` 矢量电视横幅 `tv_banner_melune`，自动锁定横屏，首屏合规弹窗支持遥控器 `OK` 一键确认并无缝交接焦点。
- **顶部悬浮液态胶囊导航 + 双行海报墙 + 进榜挑歌**：顶部居中悬浮毛玻璃胶囊导航，全幅封面漫反射编辑 Hero 展示真实实时热歌；双行无边框正方形海报墙配白色高光焦点环，点击榜单海报可进榜自由挑歌或一键播全榜；底栏内置实时进度与高潮细条且空队列按播放自动起播；右上角轻量胶囊收纳「手机点歌」与「扫码登录」居中弹窗。
- **真·逐字扫光 KTV 歌词大屏**：支持 KRC 逐字高亮实时推进、一键跳副歌、大屏内嵌待播队列切歌、一键呼出手机无线点歌二维码与 KTV 原唱/伴奏切换，并全面接入 `tvOS` 景深切页、弹窗与按键弹簧反馈动效。

#### 三、车机驾驶舱（Apple CarPlay × 鸿蒙座舱三段无边框结构）
- **智能识别原生 AAOS 与国内车机 + 避让车机状态栏/空调栏**：`DeviceFormFactorDetector` 自动识别 `CAR / AUTOMOTIVE` 与国内车机，并在设置开放「自动识别 / 手机平板 / 车机 / 电视」四档手动覆盖；原生针对 Android Automotive OS 精准避让不透明顶栏与底部空调栏（`setDecorFitsSystemWindows` + 零重复安全区），兼容 1024×768 AAOS、1280×720 横屏、21:9 超宽带鱼屏与 680×720 导航分屏，支持车灯联动日夜双态。
- **72px 极窄纵列图标栏 + 盲操播控 + 车机专属横屏扫码与音效**：右侧 85%+ 空间留给无边框曲目列表，顶部集成「为你发现 / 当前队列 / 最近播放」三段切换；内置车机专属横屏扫码秒登弹窗（免输手机号键盘）、一键 6 组车载声场/EQ 预设（直连 10 段均衡器）、可拖动进度条与一键跳副歌、对称底部四键工具栏与 200ms 防晕车切页/弹窗动效；同步扩展车机原生 `MediaBrowser` 浏览树（新增「每日推荐」与「音乐云盘」）。

#### 四、登录设备管理智能去重折叠 & 全端动效精修
- **彻底解决重复设备刷屏与时间截断**：`parseKugouLoginDevicesResponse` 按物理设备指纹 (`mid`) 严格去重，并自动将同名历史会话折叠分组（如 `PureTone · 3 个会话`），点击平滑展开查看精确短时间（`12-13 19:08`）与设备尾号，支持单条踢下线或一键整组全部下线。
- **修复登录设备弹窗缺失开关动画**：替换为统一 `lg-modal` + `lg-sheet-panel` 苹果弹簧开关过渡（移动端底部弹簧滑入/滑出、桌面端居中缩放弹出）与 `am-fold` 折叠展开、`dev-list` 下线滑出动效。

## v2.8.3-beta.2

### 真·物理折射光学液态玻璃（0kzh/glisse 引擎） · 0 白屏瞬开冷启动 · 网易云源 v1.1.0 歌单直播 · 登录设备管理与资料库精修

> 本版本基于 `v2.8.3-beta.1` 实机实测反馈极速迭代，彻底重构真·光学折射液态玻璃、冷启动零白屏链路、酷狗登录设备列表解析与网易云歌单直接浏览播放。永久签名直装无损覆盖升级。

#### 一、真·物理折射光学液态玻璃（Android WebView × Windows WebView2 双端原生）
- **移植 `0kzh/glisse` 光学折射引擎**：采用 Snell 折射定律（$n = 1.5$ 玻璃曲边）+ 双通道灰度位移贴图（`across + down`，杜绝广色域屏幕偏色）+ RGB 三通道色散棱镜 + iOS 26.1 定向 `1.22px` 高光折射边（`rimMap`），挂载于底部标签栏、滑动指示水滴与悬浮迷你播控胶囊；中心文字区严格零畸变，彩色封面滑过边缘时呈现真实晶莹弯曲与微微色散。
- **保留四档光学预设无缝切换**：默认「极透晶莹」光学折射，同时保留「液态通透」「经典磨砂」「关闭玻璃」三档按需切换。

#### 二、彻底根除冷启动白屏与深蓝闪屏
- **AndroidX Core SplashScreen 首帧门控**：新增日/夜自适应 `values/styles.xml` 与 `values-night/styles.xml`，`MainActivity` 接入 `installSplashScreen()` 首帧挂起（硬上限 900ms）直到 Vue 完成实际首帧绘制（`notifyFirstFrameReady`），彻底消灭“先闪白屏再进主页”。
- **前端 0ms 首帧直达**：`index.html` 同步注入日/夜主题底色、`HomeView` 改为首包同步加载、老版本二次启动采用合规状态同步快路径，点开即现主页零闪烁。

#### 三、登录设备管理修复 & 资料库 / 主页视觉精修
- **修复「登录设备管理」全透明且列表为空**：修复弹窗背景色使用了未定义 Token 导致整张卡透出底图的缺陷；酷狗 `/v2/get_dev` 接口按真实协议读取 `data.li` 并以 `mid / mt(dfid)` 精准识别本机设备、登录方式、归属地与一键远程下线（双端同步生效）。
- **修复开启「网易云源」后资料库重复显示云盘卡**：移除插件容器下方多余的重复「我的音乐云盘」横条，并将首卡精简为「我喜欢」彻底消除标题截断。
- **修复切页后主页顶部空白 & 移除主页顶栏搜索按钮**：加固 `useCollapsingTitle` 在 `<KeepAlive>` 切回后的滚动位置恢复与重新同步；移除主页右上角冗余快捷搜索按钮及相关设置项。

#### 四、网易云源插件 v1.1.0（插件市场同步更新）
- **修复登录 Cookie 捕获与 EAPI 明文响应**：显式传入 `e_r: false` 并加固多行/分号 Cookie 串与 `Set-Cookie` 响应头捕获。
- **歌单免迁移直 browse / 直播 + 4 并发导入**：在插件页点开任意网易云歌单即可直接查看曲目并一键无缝播放（无需强制导入酷狗）；需要导入至酷狗歌单时支持 4 路并发稳定匹配；主播放器底层同步为 `ncm_*` 外部插件音轨放行直连解析。

## v2.8.3-beta.1

### 社区核心议题全清零 · 原生双协议状态栏/灵动岛歌词（SuperLyric 4.0 + LyricGetter 6.0） · 无损与云盘全线加固 · 光学液态玻璃与 Apple 榜单美学

> 本版本为 `v2.8.3` 首个公开测试版，集中回应并彻底修复 GitHub Issues `#14 / #19 / #20 / #21` 与 Discussion `#17` 全部社区反馈，永久签名直装无损覆盖升级，账号/歌单/听歌档案与缓存 100% 保留。

#### 一、灵动岛、原生状态栏歌词双协议与车机底盘（修复 #20）
- **彻底修复 ColorOS 15/16/17 流体云 / 灵动岛切歌卡第一首歌词（修复 #20）**：原生 `ColorOsLyricsPublisher` 全链路接入 5 条切歌路径，切歌瞬间立刻刷新 `songId` 与无词占位并启用严格曲目标题防串台守卫，杜绝切歌后岛上仍停留在上一首歌词。
- **原生接入 SuperLyricApi 4.0（自动兼容 3.x）+ Lyric-Getter-Api 6.0.0**：无需改包名、零配置即插即用；装有 SuperLyric 或 Lyric Getter 的用户自动获得带 KRC 逐字进度、双语翻译与罗马音译的系统状态栏/灵动岛实时歌词；未安装模块时零额外唤醒、零功耗开销。
- **车机原生媒体底盘（Phase 1）**：声明标准 Android 车载音频应用清单，原生 `MediaBrowser` 开放 5 节点车机浏览树（当前队列 / 我喜欢 / 私人 FM / 最近播放 / 本地音乐），并补齐车机/蓝牙 AVRCP 实时歌词广播。

#### 二、无损协议加固、歌单同步自愈、云盘与登录设备管理（修复 #14、#19、#21、Discussion #17）
- **无损 / Hi-Res 解析与 30 秒试听防漏（修复 #19）**：端到端透传 `vip_token` 与 `vip_type`，修复 `/v6/priv_url` 音质档位映射与原生解析器盐值拼写错误，精准拦截 30 秒付费试听片段并触发多源兜底。
- **歌单加载失败自愈 & 息屏连播加固（修复 #14）**：精准识别酷狗 `20017` 会话失效码，自动执行设备重注册 + 令牌刷新 + 分页降级重试并给出明确错误反馈；息屏连播强化 WakeLock 续期与 FM 瞬断重试；排行榜单次拉取容量升级至 100 首。
- **移动端「酷狗云盘」上线 + 本地离线收藏 + 版权受限被动收藏解锁 + 登录设备管理（修复 #21、Discussion #17）**：资料库新增酷狗云盘入口，支持在线播放与管理云盘珍藏；本地音乐支持离线点红心并入「我喜欢」；版权受限曲目支持被动收藏解锁尝试；个人中心新增「登录设备管理」，一键查看并下线旧设备会话。

#### 三、光学液态玻璃、Apple Music 榜单排布与极速冷启动
- **Apple Music 榜单与列表重构**：排行榜全面对齐 Apple Music iOS Top 100 排布（左贴 44px 圆角封面 → 紧凑粗体排名序号 → 歌名/歌手），消除双重分隔线与挤压留白；歌单保持纯净封面流、专辑保持纯净曲目号。
- **光学液态玻璃底栏防透字 & 个人中心瘦身**：重构高透雾晶折射与棱镜描边体系，彻底告别底栏文字重影透出；个人中心「听歌洞察」瘦身为 58px 极简三栏横条，英雄卡收紧至 178px 且完整显示听歌天数。
- **0ms 瞬开冷启动 & 主页快捷搜索开关**：默认直入主界面彻底告别开屏等待（偏好设置仍可按需复播）；保留稳定三标签底栏（主页 / 资料库 / 搜索），新增「主页顶栏快捷搜索」可选开关。

#### 四、插件市场重磅更新（插件库已同步推送）
- **全新官方插件「网易云源 (`melune-netease-cloud@1.0.0`)」**：原生端内支持网易云二维码扫码 / Cookie 登录，浏览并一键导入网易云歌单，并作为登录态音源参与播放解析。
- **智能解灰 v2.0.0**：升级严格歌手词边界与时长校验、过滤翻唱/Live/变速噪声，扩展 6 路华语优先无损解灰通道。
- **歌曲下载 v1.2.0**：完整保留 `320k / FLAC / Hi-Res 母带` 档位并支持绕过试听缓存直下真无损。

## v2.8.2

### Android 播放页热修正式版 · 彻底修复切歌封面遮挡小歌词与睡眠定时胶囊

- **彻底修复点击切换下一首时封面放大遮挡小歌词**：将封面小歌词槽位升级为固定两行预留高度（按标准/大/超大字号稳定占位，切歌与歌词加载期间零上下跳动），封面容器改为真弹性收缩 + 严格内接正方形计算（`computeInscribedSquareRect`），并在切歌、弱网提示、小歌词开关/字号及睡眠定时变化时自动 post-flush 重测封面坐标，彻底杜绝封面越界遮挡小歌词。
- **睡眠定时胶囊优雅迁入顶栏居中位**：开启睡眠定时且处于封面页时，`🌙 倒计时` 液态玻璃胶囊直接取代顶栏中间小横条居中展示（仍支持整栏下拉收起、点击进入定时面板），不占用一像素封面舞台空间，彻底告别封面顶部遮挡睡眠图标。

## v2.8.1

### 弥音 v2.8 旗舰正式版 · 手机 / 平板 / Windows PC 三端对称互联 · 苹果液态玻璃视觉精修 · 全部社区核心反馈收口

> 本版本正式发布自 `v2.7.3` 以来的全量跨代升级（涵盖 `v2.8.0` 至 `v2.8.1-rc.1` 全部实机打磨与稳定化验证）。永久签名直装无损覆盖升级，登录态、歌单、听歌档案与缓存 100% 保留。

#### 一、全新三端「弥音接力 2.0」生态与双端功能齐飞
- **手机 ↔ 平板 ↔ Windows PC 三端全对称互联**：支持同 Wi-Fi 同账号免密自动互认与二维码扫码配对，升级双向 TCP 免广播发现（摆脱路由器/防火墙 UDP 拦截），规避 VPN/蜂窝网卡干扰。
- **实时遥控、智能续播与无损传歌**：支持双向播放遥控、15 分钟暂停宽限「继续播放」悬浮胶囊（手机顶栏灵动胶囊 / PC 底栏玻璃胶囊）、独占播放自动礼让、局域网无损串流对端本地曲库与一键无线传歌（FLAC / DSD 直传并支持接收端自动起播），外加 WebDAV 跨网同步。
- **双端本地 DSD64–256 无损解码 & 酷狗云盘上线**：支持播放你的酷狗云盘珍藏曲目；原生本地扫描升级二进制 FLAC / ID3v2 解析器，精准修复旧版 MP3 中文乱码并提取高分辨率内嵌封面。
- **日韩罗马音 / 音译歌词 & 歌单默认排序记忆**：双端支持逐字音译轨道与罗马音开关（播放页独立「音」切换键，可与翻译自由组合）；支持设置全局「歌单默认排序」并为每个歌单自动记住你的专属排序。

#### 二、原生音频、后台保活与系统灵动岛深度加固
- **原生抗冻结睡眠定时（修复 #15）**：将睡眠定时下沉至 Android 原生播放服务（`elapsedRealtime` 单调时钟 + `AlarmManager.setAndAllowWhileIdle` 抗 Doze 唤醒 + 原生「本曲后停止」拦截）并辅以墙钟校准，息屏或切后台均能精准到期并柔和淡出暂停。
- **系统原生灵动岛 / 原子岛进度与歌词补全（修复 #8、#13）**：移除自绘悬浮岛，全面回归 Android 16 Promoted Ongoing 与各厂商系统原生灵动岛，并补齐标准 MediaSession 时长/可寻址能力与全厂商平台歌词元数据发布（兼容 ColorOS / OriginOS / HyperOS / 车载蓝牙）。
- **锁屏切歌、息屏连播与蓝牙热插拔路由修复（修复 #9、#1）**：补齐 Media3 完整上/下一曲与原生队列控制，息屏与澎湃 OS 锁屏控件可直接切歌；修复播放中连接蓝牙耳机/音箱音量过小或无法调节问题；后台播放热返回应用自动跳过开屏，告别闪屏重载。
- **彻底修复“假登录”与无法点红心收藏（修复 #14）**：精准拦截失效酷狗会话并明确提示重登；已登录状态自动水合「我喜欢」歌单，杜绝收藏失败或误显未登录。

#### 三、Apple Music 审美精修、歌曲封面回归与平板精雕
- **全站歌单/列表歌曲封面回归**：修复列表组件默认隐藏封面问题，遵循 Apple Music 规范——歌单、我喜欢、每日精选、最近播放、新歌速递、搜索与歌手热门统一呈现高清圆角封面与播放音柱；排行榜呈现「序号 + 封面」；专辑详情保持纯净曲目序号。
- **播放页零闪现滑切与视觉重心精调**：原子延后提交机制彻底根治横滑切歌闪现「上上首/下下首」封面，恢复播放/暂停弹性封面缩放与封面↔小歌词紧致居中排布，保留 4 键极简底栏、进度条下方「音质 · 音效」常驻入口与小歌词字号自定义。
- **主页 / 排行榜与平板体验全面自洽**：恢复纯净 34px iOS 大标题两行节奏（配深浅色自适应头像细环）与纯白悬浮排行榜卡片；消除平板双头像与底栏重叠，横屏播放页恢复流光动态背景、精简重复按钮并补齐罗马音与睡眠定时入口。
- **Windows PC 同步正式版**：详情见 [desktop-v2.8.1](https://github.com/HaydenXue/puretone/releases/tag/desktop-v2.8.1) 与 [桌面端更新日志](CHANGELOG-DESKTOP.md)。

## v2.8.1-rc.1

### 正式版前收官候选版 · 移动端苹果视觉回调与全站歌曲封面回归 · 原生抗冻结睡眠定时 · 全厂商系统灵动岛进度与歌词补全 · 三端全面自洽收口

#### 移动端苹果审美回调与歌曲列表封面回归
- **全站歌单/列表高清歌曲封面回归**：修复歌曲列表组件默认隐藏封面的隐藏缺陷，全面对齐 Apple Music 语义规范——歌单详情、我喜欢、每日精选、最近播放、新歌速递、搜索与歌手热门统一呈现高清圆角封面与播放动态音柱；排行榜呈现「排名序号 + 歌曲封面」；专辑详情保持纯净曲目序号。
- **播放页视觉重心与呼吸感回调**：恢复封面与迷你歌词的居中紧致排布，彻底消除封面顶高导致的中间大空档，同时保留 4 键极简底栏、进度条下方「音质 · 音效」常驻入口、日韩罗马音译开关与封面小歌词字号设置。
- **主页大标题与排行榜卡片回归纯净苹果质感**：恢复「问候语在上 + 34px iOS 大标题在下」的优雅两行节奏（保留深浅色自适应头像细环）；主页与排行榜卡片回归纯净白卡片 + 柔和悬浮微阴影与中性黑白数字，告别生硬灰底与刺眼棕黄数字。

#### 原生音频、睡眠定时与系统媒体会话核心修复
- **彻底修复睡眠定时锁屏后永远到不了 0**：将睡眠定时下沉至 Android 原生播放服务（单调时钟 + 低耗电防休眠唤醒双保险，含「本曲后停止」原生拦截）并配合前端墙钟时间戳校准，无论锁屏还是切后台都能精准到期并柔和淡出暂停。
- **全厂商系统灵动岛 / 原子岛进度条与歌词标准协议补全**：原生媒体会话补齐在线流总时长与可寻址能力上报，并将平台歌词元数据发布器扩展至全厂商 Android 系统，标准同步整首 LRC 与时长信息，兼容 ColorOS / OriginOS / HyperOS / 车载蓝牙。

#### 平板、Windows PC 端与弥音接力 2.0 全面自洽收口
- **平板端体验精修**：消除平板侧边栏与顶栏重复出现的双头像按钮，补齐侧边栏多语言与底部安全留白；横屏播放页移除重复的歌词/队列切换按钮，恢复流光动态背景并补回日韩罗马音开关与睡眠定时胶囊。
- **Windows 托盘真透明悬浮窗与 P0 缺陷清零**：彻底消除系统托盘窗口深色黑框/浅色白框外边并优化亮色封面下播放按钮对比度；修复托盘「偏好设置」跳转失效、搜索页主按钮无响应、自定义本地目录无线传歌搜出 0 首、桌面歌词偏移徽章恒为 0、PC 音频参数被覆盖、仅安卓插件在 PC 隐身运行等全部 P0 问题。
- **PC 设置与音频工作台自洽**：删除重复的液态玻璃材质选项，统一三端歌曲过渡模式（关闭 / 无缝 / 淡入淡出 / 智能衔接），PC 端新增目标响度 LUFS 档位与本地空间脉冲 `.irs/.wav` 导入/真删除，统一底栏与右侧栏音质显示。
- **弥音接力 2.0 三端协议对称与低功耗节流**：修复安卓主机冷启动端口异步竞态，为手机↔平板补齐 TCP 反向发现与续播快照，局域网 IP 探测自动规避 VPN/蜂窝网卡，统一双向无线传歌请求头与自动起播，并大幅降低空闲时队列同步开销。

## v2.8.1-beta.6

### 五大社区反馈一次性合并 · 系统原生实况灵动岛回归 · 日韩罗马音译双端上线 · 弥音接力双向 TCP 零丢包发现 · PC 侧边栏彻底除白边

#### 社区反馈核心修复（合并全部 5 项待解决建议与问题）
- **修复系统原生灵动岛 / 实时活动消失**：恢复标准 Android 16 实时活动（Promoted Ongoing）与主流厂商系统实况胶囊支持，同时完整保留通知栏红心收藏交互，不再使用任何应用自绘悬浮岛。
- **修复黑屏 / 锁屏状态下切歌与后台热返开屏闪屏**：原生媒体会话补齐完整上/下一曲播放指令并直连原生队列目录，锁屏与耳机按键在息屏时依然秒切不中断；后台播放期间重新回到应用自动跳过开屏过渡，直达主界面。
- **修复登录失效引发的“假登录”、无法收藏与「我喜欢」误显未登录**：全面拦截失效会话响应并清晰提示重新登录；已登录用户进入「资料库」或点击红心时自动拉取并水合「我喜欢」歌单，彻底杜绝收藏失败或状态错乱。
- **修复本地 FLAC / MP3 无损音频信息与专辑封面识别**：原生扫描引擎新增二进制元数据解析器，精准修复旧版 MP3 常见中文乱码并完整解析 FLAC / ID3v2 歌名、歌手、专辑与高分辨率内嵌封面。
- **歌单默认排序与按歌单独立记忆**：双端设置新增「歌单默认排序」（默认 / 歌名 / 歌手 / 专辑 / 时长），支持全局统一偏好并为每个歌单自动记住你的专属排序方式。

#### 移动与桌面端视觉精修 & 日韩罗马音译歌词
- **双端全面支持日韩罗马音 / 音译歌词**：自动解析逐字歌词音译轨道与网易云兜底罗马音，播放页与桌面沉浸舞台新增独立「音」快捷开关（默认开启，可与翻译自由组合），设置中亦支持随时切换。
- **播放页、音质面板与首页细节打磨**：收紧首页/资料库/搜索顶部间距并水平对齐头像入口，为头像按钮新增自适应深浅色对比边框；浅色模式排行榜卡片增加清晰层级表面与金银铜前三名角标；播放页去除底部重复音效入口，将进度条下方音质徽章升级为「音质 · 音效」统一常驻入口并支持自定义封面小歌词字号；音质面板 4 档胶囊改为双行清晰排版，彻底消除文字截断；锁屏与车载蓝牙歌词同步全面接入原生时间轴，息屏依然流畅滚动。

#### Windows PC 端零白边与弥音接力 2.0 双向增强
- **从根本消除 Windows 侧边栏白边**：侧边栏全面切换为非原生滚动容器配合丝滑自定义滚轮滚动，并同步在进程级强化滚动条禁用策略，彻底告别浅色/深色模式下侧边栏右侧残影白边。
- **弥音接力 2.0 双向 TCP 免广播发现与电脑端续播提示**：手机与电脑通过现有已认证连接直接同步反向主机信息与实时播放状态，彻底摆脱路由器/防火墙对局域网广播的拦截——电脑端「反向遥控」即时发现已连手机并自动隐藏配对二维码（支持展开配对更多设备），手机暂停或播放时电脑底栏立即弹出优雅「继续播放」液态玻璃胶囊。

## v2.8.1-beta.5

### 零闪现封面滑切与播放缩放回归 · Windows 侧边栏彻底除白边 · 弥音接力 2.0 双端焕新 · EchoMusic 桌面级体验跃升

#### Android 播放页、平板与交互精修
- **彻底根治播放页横滑封面闪现「上上首 / 下下首」封面**：将三槽位封面轮播升级为原子延后提交（Atomic Deferred-Commit）机制，离屏待命槽位严格 `display: none`，手势回弹落地后再原子切歌并延后预填充侧槽，配合解码就绪拦截，左右横滑彻底丝滑连贯。
- **恢复播放/暂停封面弹性缩放动效**：为内联模板引用加入元素身份守卫，消除重渲染误重置 `transition: none`，重新找回 Apple Music 风格的 `0.84 ↔ 1.0` 弹簧呼吸缩放质感。
- **修复平板端底部迷你播放条与手机底部导航栏重叠**：显式锁定 `≥ 768px` 平板视口下隐藏移动端底部导航栏，同步优化播放页底部接力图标，去掉多余实心白块改为纯净单色图标 + 在线绿点。

#### 弥音接力 2.0 全面进化与智能续播体验重塑
- **消除同设备多卡片重复显示**：跨设备 ID、局域网 `IP:Port` 与设备名+平台统一去重合并，告别同一台电脑出现多个标签。
- **15 分钟暂停宽限 + 双端优雅续播胶囊**：手机/平板默认开启被控模式并实时广播播放/暂停快照；对方「正在播放」或「刚暂停 15 分钟内」均可秒触智能续播提醒——手机端采用顶部灵动岛悬浮胶囊（支持上滑关闭、自动礼让提示条），PC 端采用底栏上方悬浮液态玻璃胶囊，拉回即刻自动续播。
- **双端接力 UI 苹果化重塑与 PC 5 大协同升级**：移动端合二为一精简为 Apple AirPlay 极简遥控卡并采用中性高对比度主控按钮（不再受专辑封面高亮色干扰）；PC 端新增 **远端待播队列实时浏览与点击秒切**、**一键无线传歌（FLAC / DSD 局域网直传手机 `Music/MELUNE/` 并可选传完即播）**、**120Hz 远端音量滑块与播放模式遥控**、**接力动态时间线** 以及底栏接力快捷迷你遥控弹窗。

#### Windows PC 端零白边与 5 项 EchoMusic 风格体验升级
- **彻底清除 Windows 11 侧边栏白边**：通过 WebView2 引擎参数关闭原生 Fluent 滚动条叠加层，歌单超过 36 个自由滚动依然保持通透晶莹零白边。
- **曲目表格批量多选浮条与歌单查重去重**：新增列头一键批量多选开关与液态玻璃批处理浮条（全选 / 反选 / 下一首播 / 批量入歌单 / 批量下载 / 推给设备 / 批量移出）、列头排序按歌单持久化记忆、歌单重复曲目智能扫描与一键保留高音质去重，以及本地音乐右键无线传歌。
- **沉浸黑胶唱片舞台与歌词交互增强**：沉浸全屏新增第三模式 **「黑胶舞台」**（旋转黑胶纹路 + 金属唱臂播放联动），顶部 HUD 集成单曲歌词偏移微调（`−0.5s / 0.0s / +0.5s`），桌面端鼠标悬停歌词行即显时间戳直跳胶囊。
- **迷你悬浮窗与底栏真实音轨规格面板升级**：迷你小窗支持双行实时歌词、窗口置顶切换与可展开待播队列抽屉；底部播放栏直接呈现真实解码规格（如 `FLAC · 96k/24b`、`DSD128`），一键展开整合「歌曲音效 · 10 段 EQ & 响度均衡 · 空间音效 · 音质与输出声卡」的一体化音频工作台。

## v2.8.1-beta.4

### 蓝牙热连自动恢复 · 零闪跳封面横滑与苹果微浮切页 · 三端对称「弥音接力 2.0」· 动态私人电台封面

#### 音频、蓝牙与交互核心修复
- **彻底修复先开 App 播放再连蓝牙耳机/音响时声音极小且无法调节**：在 `MainActivity` 全局绑定 `STREAM_MUSIC` 硬件音量键，并在 `EchoPlaybackService` 新增 `AudioDeviceCallback` 蓝牙 A2DP / BLE / USB 外设热插拔监听，自动复位异常卡住的 `MODE_IN_COMMUNICATION` / SCO 通道与焦点衰减系数，刷新 `USAGE_MEDIA` 音频焦点并原地无缝重绑 Media3 `AudioSink` 伴随 80ms 柔和淡入，无需重启应用。
- **彻底根治播放页横滑封面闪现「下下首」封面**：将 3 槽位封面环彻底拆分为「外层定位壳 + 内层 100% 指令式 GPU 变换层」，切歌前先隐身回收槽位并严格清零非活跃侧槽不透明度，同时修正随机/单曲循环下的下一首预览同步。
- **统一「音质与音效」「弥音接力」为苹果 `.ios-tab` 轻盈微浮淡入切页**：全面移除厚重全屏阴影幕布与横向滑移闪烁，与首页大 Tab 保持一致的 220ms 轻柔淡入微抬动效。
- **首页私人电台封面动态更新**：实时同步当前播放 FM 曲目封面与歌名/歌手、所选风格电台封面及上次漫游记忆，配合平滑交叉淡化过渡，告别固定静态封面。

#### 三端对称「弥音接力 2.0」与仓库迁移
- **Android 手机 / 平板内置对称局域网主机（手机 ↔ 平板 ↔ 电脑自由互控）**：新增「允许作为被控端（接收接力）」开关（平板默认开启、手机按需一键开启），支持同账号免密自动互认与离线二维码/6 位码配对、多设备顶部标签一键切换目标设备、交互式远端进度条拖动 + 双行实时歌词、单曲更多菜单「推给对方下一首播放」、本机开播自动暂停对方（自动独占播放）、检测他端在播弹出「继续播放」液态玻璃胶囊，以及跨端无损直听对方本地曲库。
- **仓库与插件源全面迁移至 `HaydenXue`**：应用更新源与官方插件源无缝切换至 `HaydenXue/puretone` 与 `HaydenXue/melune-plugins`（旧配置自动平滑迁移，Android 签名与覆盖安装完全兼容）。

## v2.8.1-beta.3

### 全链路可寻址歌词/副歌跳转 · 零闪烁苹果视差推滑 · 官方插件统一「弥音接力」UI · iOS 26 五层光学液态玻璃

#### 播放与交互核心修复
- **彻底根治《夢のしずく (梦的点滴)》等曲目无法点击歌词跳转、无法跳副歌与拖动回弹**：Media3 ExoPlayer 强制开启全格式 CBR/MP3 寻址并新增不可寻址远端流自动热缓存本地切换兜底（无 HTTP Range / chunked 音频自动拉取至临时本地文件原地无缝寻址，切歌自动清理）；原生与前端防回弹窗口同步加固至 1800–2000ms；统一 `player.climaxRange` 并新增歌词重复副歌段/黄金窗口智能兜底，点击「副歌」支持暂停态自动续播；加宽歌词点击命中热区至 14px 并附轻盈点击高光反馈。
- **彻底消除「音效与音质」「弥音接力」切页闪烁并还原苹果原生推滑动画**：废除触发 WebView 纹理闪烁的旧 `mode="out-in"` 与临时 `will-change`/`scale`，全新抽离 `useApplePaneTransition` 持久多页容器（纯 `translate3d` + `opacity`，完全对齐主页进子页 `.ios-push`/`.ios-pop` 同步视差推滑曲线与左边缘微影，独立记忆每页滚动位置），同步覆盖「我的/扩展/偏好」与「歌曲评论」。

#### 视觉与美学全面升级
- **「弥音接力」UI 100% 统一至官方插件苹果极简分组体系**：全面对齐 `PluginPanelRenderer`（全圆角药丸分段条 `.pr-segmented` + 纯净 `22px` 分组白/暗卡 + 细分割线列表行 + 统一全圆角胶囊按钮），去除高饱和蓝紫发光大块与杂乱小方块，播放页与扩展中心入口头部 1 像素级完全一致。
- **重塑「液态通透」与「极透晶莹」为 iOS 26 五层立体光学玻璃**：引入三段凸透镜渐变底面、`1px` 顶光/冷蓝双面折射亮边、外微轮廓描边与高饱和高对比度光学过滤（Chromium 80+ 全兼容），无论纯白浅色页还是 OLED 纯黑深色页均呈现雕琢般立体厚度与水滴透镜质感，绝不“隐身”。

## v2.8.1-beta.2

### 彻底根治安卓深色模式与开屏闪烁 · 缤纷 Apple Continuity 液态玻璃接力 · 听歌档案双端真累加同步 · 零闪屏专辑滑切

#### 紧急修复与底层加固
- **彻底修复安卓生产包深色模式花屏（绿字 + 灰块）与冷启动闪屏**：修复 `legacyWebViewCssPlugin` 拆解 Tailwind v4 `:where(.dark,.dark *)` 产生全局 `.dark *` 污染规则的缺陷，全面切换为纯后代变体 `@custom-variant dark (.dark &)`；同时修复带透明度修饰符与实心主色合并规则被误写为淡灰/淡紫色的缺陷，并在 Android 原生 WebView 锁定 `isForceDarkAllowed = false` / `isAlgorithmicDarkeningAllowed = false`，根除开屏闪烁与色块错乱。
- **修复双端重启后假「已互联」与推送失效**：PC 端持久化保存 `device_id`、6 位配对码与已授权令牌，手机端启动后执行真实 `/api/v1/state` 心跳校验与同账号静默 HMAC 重签；新增「在线 / 重连中 / 令牌已过期 / PC 端已关闭 / 离线」精确状态机、双向断连通知 Toast 与手动断开/移除设备入口。
- **修复「听电脑曲库」无限转圈不播放**：Rust 局域网无损流服务自动清洗 `file:///` URI 协议与中文百分号路径编码，并同步升级 Android `LanStreamDataSource` / `EchoPlaybackService` / 前端播放器错误恢复机制，401 自动静默续签重试，404/503/离线秒停并提示原因，彻底告别卡死转圈。
- **修复播放页横滑专辑封面时中间闪现下下首歌封面**：为 3 槽位环形轮播新增手势期样式锁与非居中槽位 0ms 隐身防过渡保护，彻底消除回收槽位飞越屏幕中央或旧封面回写问题。

#### 视觉、交互与联动升级
- **Apple Continuity 缤纷液态玻璃「弥音接力」与丝滑 120Hz 音量滑块**：全面重塑双端接力视觉（高饱和彩色图标方块、清晰实心主按钮、悬浮不裁切顶部标签栏），重构手机端远程电脑音量条为乐观跟手胶囊滑块（80ms 节流 + 900ms 释放保护锁），彻底告别拖动跳动卡顿。
- **液态玻璃光学材质默认升级为「晶透（Crystal）」**：新安装及仍停留在旧默认「液态」档位的设备自动一次性平滑升级至通透晶透光学材质，保留用户后续手动选择。
- **方向感知弹簧滑切动效**：为双端「弥音接力」与「音质与音效」（含空间音效子标签）全面接入 Apple 方向感知弹簧切换动画，前进右进左出、后退左进右出。
- **「同步档案」升级为双端真累加无损 CRDT 同步**：局域网与 WebDAV 同步均采用按设备独立分片（`own` + `peerShards`）机制，手机与电脑听歌时长、次数、曲目排行精确累加且反复同步零重复计算。

## v2.8.1-beta.1

### 统一 80vh 可下拉「弥音接力」插件抽屉 · PC 家庭无损音乐 NAS · 深浅色 OLED 高对比度重构 · 毫秒精准接力

#### 本次亮点
- **安卓「弥音接力」100% 融入统一插件底部抽屉**：在扩展中心点开「弥音接力」现已与其他手机插件完全一致，直接以 80vh 圆角可下拉关闭的底部抽屉呈现（保留彩色图标、热更新条与右上角插件管理/卸载/日志入口），彻底取消全屏跳转；内置「接力遥控 / 电脑曲库 / 跨网同步」三段式丝滑切换，播放页快捷入口亦同步升级为同等 80vh 可下拉抽屉。
- **全双端 OLED 深浅色高对比度重构**：全面校准深色模式三级文字、卡片边界、状态徽章与动态取色前景色，彻底消除亮色封面配白字与暗色灰字看不清问题；同步修复测试版通道版本号排序，使此前安装 2.8.0 的设备切换测试通道后即可立刻收到应用内 OTA 更新。
- **PC 变身家庭无损音乐 NAS（免下载直听大碟）**：连上同 Wi-Fi 的电脑后，在「弥音接力 → 电脑曲库」即可直接浏览电脑本地曲库并零缓存无损直连播放，完整支持 FLAC、Hi-Res、WAV 与 DSD64–256 母带以及真实专辑封面，进度条秒级拖动零占用手机存储。
- **双端接力毫秒级精准同步**：彻底重构推送与拉回进度链路，推送瞬间定格真实毫秒进度并立即静音源端，目标端直接原子定位起播，解决偶发跳回开头或进度滞后问题；若两端已在播同一首歌则 0 毫秒原地同步。

#### 体验优化
- **双端原生支持 DSD 音频**：手机端与电脑端本地曲库全面支持 DSF、DFF、DSD 无损母带扫描、封面解析与实时软解播放。
- **手势与交互细节统一**：播放页与扩展中心接力抽屉全面接入跟手下拉关闭手势，表单默认折叠，视觉更通透克制。

## v2.8.0-beta.1

### 双端深浅色美学重构 · PC 家庭无损音乐 NAS · 毫秒精准播放接力 · 原生 DSD 双端直解

#### 本次亮点
- **全双端 OLED 深浅色高对比度重构**：全面校准深色模式三级文字、卡片边界、状态徽章与动态取色前景色，彻底消除亮色封面配白字与暗色灰字看不清问题；同时激活 PC 端四档液态玻璃（关闭 / 轻雾 / 液态 / 水晶）光学材质，三栏界面随专辑色晕柔和呼吸。
- **PC 变身家庭无损音乐 NAS（免下载直连听大碟）**：手机连接同 Wi-Fi 电脑后，在「弥音接力 → 电脑曲库」即可直接浏览电脑本地音乐并零缓存无损直连播放，完整支持 FLAC、Hi-Res、WAV 与 DSD64–256 母带以及真实专辑封面，进度条秒级拖动零占用手机存储。
- **双端接力毫秒级精准同步**：彻底重构推送与拉回进度链路，推送瞬间定格真实毫秒进度并立即静音源端，目标端直接原子定位起播，解决偶发跳回开头或进度滞后问题；若两端已在播同一首歌则 0 毫秒原地同步。
- **手机端「弥音接力」回归原生底部抽屉**：统一改为与其他扩展一致的 iOS 26 圆角底部抽屉，内置「接力遥控 / 电脑曲库 / 跨网同步」三段式丝滑切换，告别全屏跳转与冗杂表单；PC 端同步精炼为双分页极简工作台。

#### 体验优化
- **双端原生支持 DSD 音频**：手机端与电脑端本地曲库全面支持 DSF、DFF、DSD 无损母带扫描、封面解析与实时软解播放。
- **桌面端交互与质感精修**：升级侧边栏液态高光活动胶囊、首页海报光影与下载管理四标签工作台，并支持把任意已装 PC 扩展固定到侧边栏一键直达。

## v2.8.0

### 弥音接力双端原生联动 · 零后端无感互控 · 跨网 WebDAV 听歌档案同步

#### 本次亮点
- **App 原生「弥音接力 · MELUNE Connect」零后端双端联动**：与弥音 PC `v2.8.0` 深度原生打通，同一 Wi-Fi 下自动持有组播锁静默发现电脑并通过同账号加盐 SHA-256 / HMAC-SHA256 完成无感握手，无需插件与自建服务器。
- **播放页与迷你条 AirPlay 风格接力弹层**：在全屏播放页底栏及迷你播放条新增多设备联动入口，一键将手机当前队列与毫秒级进度无缝推给电脑继续播放，或一键拉回手机续听，同时支持手机无线遥控电脑播放、切歌、红心收藏与实时音量调节。
- **Android 9–16 局域网安全直连与跨网 WebDAV 同步**：新增严格限定 RFC-1918 私网地址的原生局域网 HTTP 通道（公网依然 100% 强制 HTTPS 零降级），并支持坚果云 / Alist / Nextcloud 跨网 WebDAV 双向 CRDT 同步，手机与电脑听歌时长无损合并。

#### 体验优化
- **前后台省电自适应发现**：App 处于前台时自动低功耗探测同网电脑，退至后台立即释放组播锁与轮询，不额外耗电。
- **双端统一版本号与封面防破图链路**：移动端与桌面端同步进入 `v2.8.0` 周期，歌单拼接封面全链路加入无头防盗链与失效缓存驱逐保护。

## v2.7.4-beta.5

### 液态玻璃光学重塑 · 彻底消除大白边 · 真 iOS 26 柔焦通透质感

#### 本次亮点
- **彻底消除液态通透与极透晶莹的「大白边」**：全档位边框回归超细 0.5px 极淡微线，彻底移除四面生硬实心白边与重复外框；底部抽屉弹窗独立隔离边缘样式，绝不再受胶囊高光污染。
- **苹果级 18–28px 细腻柔焦分级**：重新校准四档模糊半径、饱和折射与底色透明度，滚过专辑封面时呈现干净柔美色晕，既拉开明显档位差距，又不让底层歌名文字打架发脏。
- **全场景统一质感与主题自适应预览**：浅色模式、深色 OLED 模式、全屏播放页圆形流体按钮与设置页实时预览条同步重调，实时预览现已随浅/深主题真实还原底栏折射效果。

#### 体验优化
- **浅色与深色模式光学双校准**：浅色模式改用极淡冷灰微线勾勒清晰轮廓、深色模式采用克制低对比微光边，搭配柔和悬浮阴影呈现自然层次感。
- **全屏播放页按钮通透度升级**：降低红心、循环、更多及横屏等圆形玻璃按钮的边框亮度并改用柔化内微光，消除暗底上的刺眼亮白硬圈。
- **设置页主题自适应玻璃预览**：替换高饱和斜纹背景为浅/深双主题柔和封面色晕画布，右侧新增暗底流体按钮预览区，切换档位即见真实观感。

## v2.7.4-beta.4

### 液态玻璃 4 档光学重塑 · 歌单详情页人机重排 · 全链路灵动轻弹动效

#### 本次亮点
- **液态玻璃取消滑块，升级 4 档光学预设**：改为「关闭 / 轻盈磨砂 / 液态通透 / 极透晶莹」四档手动精调材质，同步根据档位动态淡出底部实色遮罩，让底栏与悬浮播放条真正呈现出通透折射与亮边高光层次。
- **歌单详情页布局更顺手合理**：移除播放按钮下方杂乱的次级胶囊栏，自建歌单标题右侧直接内联编辑铅笔按钮，并在首行歌曲正上方新增「总数 · 排序 · 歌单内搜索 · 批量管理」紧凑工具条。
- **全链路 iOS 26 灵动轻弹动效**：全面精调底栏胶囊滑块、分段控件、迷你条切歌过渡、播放页红心跃动与播控微推反馈、批量复选框以及左边缘返回手势的速度自适应落位，丝滑跟手且零闪烁。

#### 全新体验
- **4 档液态玻璃材质与高对比实时预览**：在「偏好设置 → 外观与体验」中通过四段式胶囊切换，实时预览四档透光反差；旧版滑块数值将在更新后自动平滑迁移至最接近档位。
- **歌单歌曲首行快捷工具条与顶部精简**：顶部导航栏瘦身为「刷新 + 更多」两枚图标，更多抽屉内保留「歌单内搜索」与「编辑歌单信息」，滚到底部同样一键可达。

#### 体验优化
- **交互微动效全面升级**：底栏切换图标新增轻弹关键帧，迷你播放条切歌采用封面与标题同步轻滑过渡，全屏播放页红心收藏与上一曲/播放暂停/下一曲加入细腻阻尼回弹，设置页全部折叠面板接入平滑无重排展开动画。
- **边缘右滑返回手感优化**：左边缘手势返回新增速度自适应落位时长与随拖拽进度渐隐的边缘阴影，轻甩干脆、慢滑跟手。

## v2.7.4-beta.3

### 后台与息屏连播深度根治 · 液态玻璃全局滑块 · 私人 FM 秒切刷新 · 播放页屏幕常亮

#### 本次亮点
- **彻底攻克后台 / 息屏播 1 首或 4–5 首自动停播**：从底层根治曲尾接管失效、前台服务在曲间被系统降级、息屏双轨切歌卡顿与后台 WebView 高耗电被杀等 7 大顽疾，并在后台自动切换单轨原生无缝连播与 35 秒提前预解。
- **液态玻璃强度 0%–100% 全局可调**：在「偏好设置 → 外观与体验」新增单一滑块与实时预览，一键统一调节底栏、悬浮胶囊与播放页磨砂通透度，支持「极简纯色 / 均衡磨砂 / 极透玻璃」三档预设。
- **私人 FM 模式切换即时生效 + 封面/歌词页屏幕常亮**：修复私人 FM 切换模式后不刷新列表的问题并新增「换一批」；新增「仅歌词页 / 封面+歌词」屏幕常亮选项，暂停或退出即自动恢复熄屏省电。

#### 全新体验
- **全局液态玻璃通透度滑块**：可在 0% 至 100% 间自由调节全应用液态玻璃模糊度与高光边缘，兼顾低端机型纯色清晰度与高通透视觉质感。
- **封面页与歌词页屏幕常亮**：在「偏好设置 → 歌词显示与样式」以及播放页「更多」菜单均可一键切换「关闭 / 仅歌词页 / 封面+歌词」，仅在音乐播放且停留对应页面时保持屏幕常亮。
- **零权限后台播放诊断黑匣子**：在「播控通知与后台保活」内新增默认折叠的本地诊断记录面板，记录最近 40 条播放生命周期事件与 Android 11+ 系统杀进程原因，一键复制即可精准排查疑难机型停播。
- **私人 FM「换一批」快捷刷新**：正在收听当前 FM 模式时，点击「换一批」即可立刻拉取全新推荐歌单。

#### 体验优化
- **息屏自动降耗与低功耗保活**：进入后台或息屏后自动静默高频界面刷新、暂停空闲定时器并采用低功耗锁策略，避免触发国产系统后台高耗电查杀；大型歌单改为 1200 首居中窗口即时同步，切歌零盲区。
- **原生多路音源与离线缓存兜底**：纯原生续播器现已优先命中本地音频缓存，并在网络波动时自动执行音质哈希补全、多接口回退与 Doze 瞬断重试。

#### 问题修复
- **修复后台/息屏播 1 首或 4–5 首后自动停止**：修复曲尾自主续播判定被误拦截、刚点播放立即息屏时原生队列尚未同步、VIP 试听片段卡死暂停以及曲间触发系统前台服务限制的问题。
- **修复私人 FM 更改模式不刷新推荐列表**：将实际正在播放的 FM 会话态与预览偏好彻底解耦，切换模式点击播放立即拉取对应新列表，不再误覆盖旧歌标签或必须先清空队列。

## v2.7.4-beta.2

### 纯净标准媒体播控 · 系统通知类别自动瘦身 · 彻底移除灵动岛与实况胶囊冗余

#### 本次亮点
- **彻底瘦身，告别多余通知类别**：完全移除自绘灵动岛、实况胶囊与额外广播接收器，启动后自动清理系统通知管理中残留的历史旧分类，只保留清晰单一的标准播控通知。
- **标准系统媒体播控全面升级**：在纯标准 Android 媒体会话下保留双向红心收藏同步、高清正方形专辑封面自适应压缩与 ColorOS 原生歌词元数据输出。
- **回归稳定 Android 15 工具链**：消除多余权限与横竖屏兼容性隐患，保留独立桌面悬浮歌词与各品牌一键后台保活设置，更轻快稳定。

#### 功能精简
- **彻底移除原子岛 / 灵动岛 / 实况胶囊功能**：下线自绘悬浮岛、非标准实况胶囊通道及设置页相关控制台，拒绝任何自绘假胶囊与不兼容卡片。
- **自动清理历史冗余通知类别**：新版启动后自动注销旧版播控通道与实况胶囊通道，让系统「通知管理 → 类别」一目了然。

#### 体验优化
- **高清封面与原生红心同步**：优化锁屏与通知中心专辑封面压缩比例，确保系统媒体卡片稳定显示封面；支持在锁屏与车载播控中直接点亮或取消红心。
- **ColorOS 原生歌词元数据兼容**：在 OPPO / 一加 / 真我设备上继续按标准媒体会话输出同步歌词。

#### 问题修复
- **修复部分机型通知管理出现多重重复类别的问题**：彻底移除多通道并存导致的分类膨胀。

## v2.7.4-beta.1

### 后台不间断畅听 · 全机型灵动岛与 vivo 原子随身听 · 苹果级过渡动效 · 全新版本日志

#### 本次亮点
- **彻底告别“放着放着自己停了”**：重写跨品牌后台连播与纯原生自主续播引擎，深度攻克 OPPO ColorOS、vivo OriginOS、小米 HyperOS 等系统在后台冻结应用后歌单与私人 FM 隔几首自动停止的顽疾，息屏听一整天依然丝滑连贯。
- **全机型完美灵动岛 & vivo 原子随身听**：同时支持 Android 16/17 系统级实况胶囊（流体云 / 超级岛 / 原子岛 / Now Bar）与覆盖 Android 10–17 的原生挖孔灵动岛，并原生接入 vivo 原子随身听队列浏览与一键切歌。
- **苹果级手势过渡与零闪烁弹窗**：新增二级页面左边缘跟手滑返手势与 Apple 临界阻尼弹簧曲线，同时根治设置页点击「开源合规与免责声明」时的弹窗闪烁问题。

#### 全新体验
- **双引擎智能灵动岛**：Android 16/17 授权系统实况后自动点亮系统胶囊，其余机型无缝启用弥音原生挖孔灵动岛，智能互斥绝不双岛重叠；点击紧凑胶囊可弹性展开带封面、实时歌词、进度条与红心控台的音乐大岛。
- **vivo 原子随身听原生接入**：升级系统媒体库服务，支持在 OriginOS 原子随身听与车载媒体中直接浏览当前队列、最近播放并点播切歌。
- **魅族状态栏歌词与开源歌词桥接**：设置页新增灵动岛可视化控制台，支持胶囊偏移微调、8 秒实时预览、Flyme 状态栏歌词以及第三方歌词插件桥接。
- **左边缘交互式跟手返回**：在歌单、专辑、歌手、排行等二级详情页从屏幕左缘向右轻滑即可实时跟手返回，与单曲左滑菜单互不干扰。

#### 体验优化
- **全新 App Store 风格更新日志**：自动提炼核心亮点卡片与彩色分类标签，隐藏晦涩的工程代码与文件路径，一眼抓准每次更新重点。
- **Apple Music 质感微雕**：升级播放页专辑封面的播放/暂停景深阴影变化、页面切换视差比例与歌曲列表 10px 连续圆角和内缩细线。
- **国产机型后台保活一键引导**：新增机型识别与一键直达电池/后台自启设置入口，配合原生自主续播实现双重防杀保障。

#### 问题修复
- **修复开源合规声明弹窗闪烁**：重构居中弹窗为纯透明淡入淡出，消除在可滚动设置卡片上打开免责声明时的画面抖动。
- **修复跨品牌后台自动停播 6 大根因**：修复切歌序号不同步、双解码器提前数分钟占线断流、来电/导航打断恢复后未续持锁、预加载链接过期与单曲起播失败导致整张歌单卡死的问题。
- **修复私人 FM 后台断档**：提高电台提前补曲水位并支持后台原生自主拉取下一批推荐，息屏听 FM 不再突然静音。

## v2.7.3

### 全站抽屉零闪烁终极架构 · 白色模式 5 大页面浅彩玻璃重构 · 完整平板横竖屏适配 · 旧机插件图标修复 · 本地音乐录音全链路过滤
- **彻底根治底部抽屉上下拖动闪烁 & 松手关闭闪回原尺寸**：
  - [useDraggableSheet.ts](src/composables/useDraggableSheet.ts) 全面重构为 Direct-DOM `requestAnimationFrame`「固定舒适高度 + 纯下拉关闭」防闪烁引擎，废除评论（`78vh`）、个人中心（`88vh`）、插件详情（`80vh`）、加入歌单（`78vh`）、歌词海报（`88vh`）等全部抽屉的 120Hz 手拉改高度重排，彻底消除 Android WebView 闪烁
  - 修复松手触发关闭前重置内联样式导致面板先弹回原尺寸闪一帧的缺陷，关闭时锁定当前拖拽位移直接平滑滑出屏幕底部；移除 `.pt-pane.is-active` 静止态冗余 `translate3d(0, 0, 0)`，并落地自动化防闪烁 CI 永久红线守卫
- **白色模式“大黑块”全面重构（5 大页面统一日/夜双态浅彩玻璃）**：
  - [apple-music.css](src/styles/apple-music.css) 新增 `--ml-hero-*` 日/夜双态编辑头图语义令牌，白色模式采用通透浅彩渐变与深炭墨色字体，深色模式保持暗夜氛围
  - 一次性重构 **档案统计**（[AccountVipSheet.vue](src/components/AccountVipSheet.vue) + [ListeningStatsChart.vue](src/components/ListeningStatsChart.vue) Bento 三卡与热歌排行）、**最近播放**（[RecentPlaysView.vue](src/views/RecentPlaysView.vue)）、**私人 FM**（[PersonalFmView.vue](src/views/PersonalFmView.vue) 三态浅彩黑胶舞台）、**每日推荐**（[DailyRecommendView.vue](src/views/DailyRecommendView.vue)）与 **新歌速递**（[NewSongsView.vue](src/views/NewSongsView.vue)）
- **完整 Apple Music 风格 Android 平板与折叠屏适配**：
  - 原生层解除 [AndroidManifest.xml](android/app/src/main/AndroidManifest.xml) 竖屏锁死，新增 [TabletOrientationPolicy.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/TabletOrientationPolicy.kt)：手机（`sw < 600dp`）保持默认竖屏防误转，平板与折叠屏展开态（`sw >= 600dp`）默认自由横竖屏旋转且退出横屏舞台不强行掰回竖屏
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 新增平板横屏双栏播放舞台（左大封面与完整控台，右常驻 120Hz 逐字歌词 / 待播队列同屏切换）；同步升级平板左侧快速直达边栏、居中限宽底部抽屉与宽屏多列栅格
- **修复部分旧版 Android WebView 手机插件商店图标隐身**：
  - [legacyWebViewCssPlugin.ts](scripts/legacyWebViewCssPlugin.ts) 构建期全局剥离 Tailwind CSS v4 渐变中的 `in oklab` / `in oklch` 插值语法，配合 [pluginUiMeta.ts](src/services/plugins/pluginUiMeta.ts) Chromium 80+ 内联渐变与纯色底色双保险，确保全机型插件商店与精选卡图标清晰可见
- **全链路修通本地音乐录音文件过滤（配套 `melune-local-music@2.5.0`）**：
  - [EchoSystemPlugin.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/EchoSystemPlugin.kt) 全面补齐国产主流 ROM（ColorOS / HyperOS / OriginOS / HarmonyOS）录音目录、中文命名、时间戳命名与 `MediaStore.IS_MUSIC` 判别，并修复「仅扫指定目录」与 SAF 目录跳过排除录音开关的漏洞

## v2.7.3-beta.2

### 抽屉闪烁终极根治与松手防闪回 · 白色模式 5 大页面浅彩玻璃重构 · 旧手机插件图标修复 · 完整平板横竖屏适配
- **彻底根治底部抽屉拖动闪烁 & 修复松手关闭回弹闪一帧**：
  - [useDraggableSheet.ts](src/composables/useDraggableSheet.ts) 全面确立「固定舒适高度 + 纯下拉关闭」防闪烁铁律，废除评论（`78vh`）、个人中心（`88vh`）、插件详情（`80vh`）、加入歌单（`78vh`）、歌词海报（`88vh`）等全部抽屉的 120Hz 手拉改高度重排，彻底消灭评论页上拉闪烁
  - 修复松手触发关闭前调用 `clearInlineDragStyles()` 导致面板先弹回原尺寸闪一帧的缺陷，关闭时锁定当前拖拽位移直接平滑滑出屏幕底部
- **修复部分旧版 WebView 手机插件商店不显示图标**：
  - [legacyWebViewCssPlugin.ts](scripts/legacyWebViewCssPlugin.ts) 新增 `stripGradientColorInterpolation()`，在构建期全局剥离 Tailwind CSS v4 渐变中的 `in oklab` / `in oklch` 插值空间语法（解决 Chromium < 111 丢弃渐变背景导致白色图标在白色模式下“白贴白”隐身的问题）
  - [pluginUiMeta.ts](src/services/plugins/pluginUiMeta.ts) 与全站 6 处插件图标入口双保险绑定 Chromium 80+ 标准内联渐变与纯色底色兜底
- **白色模式“大黑块”全面重构（5 大页面统一日/夜双态浅彩玻璃）**：
  - [apple-music.css](src/styles/apple-music.css) 新增 `--ml-hero-*` 日/夜双态编辑头图语义令牌，白色模式采用通透浅彩渐变与深炭墨色字体，深色模式保留暗夜氛围
  - 一次性重构 **档案统计**（[AccountVipSheet.vue](src/components/AccountVipSheet.vue)）、**最近播放**（[RecentPlaysView.vue](src/views/RecentPlaysView.vue)）、**私人 FM**（[PersonalFmView.vue](src/views/PersonalFmView.vue)）、**每日推荐**（[DailyRecommendView.vue](src/views/DailyRecommendView.vue)）与 **新歌速递**（[NewSongsView.vue](src/views/NewSongsView.vue)），并精修听歌统计 Bento 卡片层次
- **完整 Apple Music 风格平板与折叠屏适配**：
  - 原生层解除 [AndroidManifest.xml](android/app/src/main/AndroidManifest.xml) 竖屏锁死，新增 [TabletOrientationPolicy.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/TabletOrientationPolicy.kt)：手机（`sw < 600dp`）保持默认竖屏防误转，平板与折叠屏展开态（`sw >= 600dp`）默认自由横竖屏旋转且退出横屏舞台不强行掰回竖屏
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 新增平板横屏双栏播放舞台（左大封面与完整控台，右常驻 120Hz 逐字歌词 / 待播队列同屏切换）；同步升级平板左侧快速直达边栏、居中限宽底部抽屉与宽屏多列栅格

## v2.7.3-beta.1

### 抽屉上下拖动零闪烁重构 · 档案统计 Apple Music Replay 美学升级 · 本地音乐录音全链路强过滤（`melune-local-music@2.5.0`）
- **根治「音效与音质」「评论」「个人中心」上下拖动抽屉 100% 闪烁**：
  - [useDraggableSheet.ts](src/composables/useDraggableSheet.ts) 彻底重构为 Direct-DOM `requestAnimationFrame` 零重渲染拖拽引擎（拖动全程 0 次 Vue 重渲染）；多档位抽屉（评论 `78vh ↔ 90vh`、个人中心 `60vh ↔ 92vh`、加入歌单）改为真实 `height` 切档，固定高度抽屉（音效与音质、更多菜单、智能解灰）锁死上拉防露黑边并以 `margin-bottom` 丝滑下拉关闭，彻底消除 Android WebView 上 `transform: none ↔ translate3d` 导致的 GPU 表面升降级黑闪，同时顺带修复评论页 `78vh` 态底部输入框被平移截断的问题
  - [apple-music.css](src/styles/apple-music.css) 移除 `.pt-pane.is-active` 静止态的冗余嵌套 `translate3d(0, 0, 0)` 并为 `.lg-scrim` 增加 `overflow: hidden`，全站 6 大高频抽屉全部直连 `setSheetEl`
- **个人中心「档案统计」Apple Music Replay 旗舰升级**：
  - [AccountVipSheet.vue](src/components/AccountVipSheet.vue) 顶部重做为头像柔光渐变「个人音乐名片」大气头卡，重排核心听歌时长 / 乐龄 / 等级三栏高对比指标与舒展社交底栏
  - [ListeningStatsChart.vue](src/components/ListeningStatsChart.vue) 新增顶部 Bento 概览三卡、渐变高光柱状图，以及带前三名奖牌徽标与播放占比进度条的热歌 Top 5 榜单
- **全链路修通本地音乐录音文件过滤（`melune-local-music@2.5.0`）**：
  - [EchoSystemPlugin.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/EchoSystemPlugin.kt) 全面补齐国产主流 ROM（ColorOS / HyperOS / OriginOS / HarmonyOS）录音目录（`Record`、`call_rec`、`Music/Recordings`、`通话`/`语音` 等）与包含式文件名规则（`标准录音`、`新录音`、`会议录音`、纯时间戳录音及 `MediaStore.IS_MUSIC` 辅助判别）；修复「仅扫指定目录」与 SAF 文件管理器目录跳过 `excludeRecordings` 的漏洞
  - 升级官方插件 `melune-local-music@2.5.0`：新增前端缓存/展示层即时双保险过滤、全模式常显排除录音开关、「按文件夹」自动隐藏已屏蔽录音目录，并在目录详情内新增「一键屏蔽此目录」操作

## v2.7.2

### 全新 4 标签音频工作台 · 内置 7 大云端歌曲音效与空间卷积 · 常驻听歌识曲悬浮球 · 弱网自愈与连播修复 · 全仓防闪烁架构治理 · 全站 Apple Music 视觉重构
- **4 标签统一音频工作台 & 内置 7 大歌曲音效（原声 / 伴奏 / 人声 / 钢琴 / 骨笛 / 尤克里里 / 唢呐 / DJ）**：
  - 全新 [AudioEffectSheet.vue](src/components/AudioEffectSheet.vue) 整合「诚实音质校验条 + 歌曲音效 / 空间音效 / 响度与过渡 / 10 段均衡器」，严格校验 Hi-Res / 无损真实可用性，杜绝虚标音质与误唤解灰插件
  - 内置酷狗原厂云端分轨与双轨 MKV 原地零缓冲秒切（原 `melune-karaoke` 插件正式退役），支持跨切歌、上一首与息屏连播无缝保持；补齐 512 点对数扫频 EQ 净空保护、干声侧链防炸与脉冲静音裁剪，彻底杜绝多项音效叠加互相干扰
  - 新增 10 段均衡器 + `.irs/.wav` 空间卷积引擎（覆盖歌手音效、54 品牌耳机专属与 1200+ 创作者音效市场）
- **常驻可控后台听歌识曲悬浮球（`melune-audio-match@2.0.1`）**：
  - 支持待机零占麦吸附屏边，单击即刻启停后台识曲、双击直达应用识曲面板、长按轻确认防误关，内置三重 Android 14+ 前台拉回兜底，刷短视频识曲一气呵成
- **自动连播修复 & 弱网防卡死自愈体系**：
  - 修复息屏 Doze 场景自动切歌卡死（GitHub #1）及音效切换期间状态永久锁死问题，全链路补齐 OkHttp / JS / 原生服务绑定超时看门狗
  - 新增轻量无打扰离线胶囊、慢加载就地重试以及网络恢复后播放页、首页、排行榜、新歌、每日推荐、评论与热搜自动自愈
- **全仓架构级根治 Android WebView 闪烁 & 永久 CI 防护门禁**：
  - 原生 Window 与 WebView 底层画布色动态跟随明暗主题与播放页状态，消除浅色模式深蓝闪底；保留流光背景 GPU 纹理不销毁并空闲预热播放页抽屉，消除点击「音效与音质」「评论」瞬间的闪屏
  - 对齐全局弹窗/抽屉过渡时长、清除动画期间临时 `will-change` 装拆、移除居中弹窗 `scale3d` 缩放、补齐全站弹窗 `appear` 并清零全仓 `translate3d` 滑块，同时引入自动化 CI 防闪烁门禁测试
  - 开源与免责声明弹窗在设置页查阅时升级为柔和「完成」关闭体验（首次安装或版本更新仍保留强制同意与退出门禁）
- **播放页 78vh 抽屉统一 & 歌词顶栏减法 & 全应用 Apple Music 视觉重构**：
  - 播放页五大抽屉（评论详情 / 音效与音质 / 加入歌单 / 智能解灰 / 更多菜单）全面对齐 Apple Music `78vh` 基准线；歌词顶栏移除「词轴」按钮并收纳至「更多」菜单底部，插件中心支持弹窗叠加不强退与返回自动还原浏览位置
  - 首页新增 55 个官方排行榜与新歌速递（GitHub #2 / #3），重做独立私人 FM 电台页（4 模式 + 44 风格电台）、Apple 原生风设置页，并全面升级每日推荐、新歌速递、最近播放、排行榜、评论、搜索与音乐库页面视觉质感

## v2.7.2-beta.6

### 全仓架构级防闪烁根治 & CI 门禁 · 播放页 78vh 抽屉高度统一 · 歌词顶栏减法收纳词轴 · 全应用 Apple Music 编辑风视觉统一
- **全仓架构级根治 Android WebView 闪烁（覆盖播放页、开源声明及全站弹窗）**：
  - [EchoSystemPlugin.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/EchoSystemPlugin.kt) 在 `setStatusBarStyle` 中同步更新 Android Window 与 WebView 底层画布色（浅色模式 `#FFFFFF`、深色/播放页 `#0D0D10`），彻底消除浅色模式下 Skia 瓦片重建透出深蓝 `#0B1336` 导致的刺眼闪烁
  - [FluidCoverBackground.vue](src/components/FluidCoverBackground.vue) 暂停流光背景时保持前台 GPU 图层不销毁（移除 `.fluid-bg.paused .orb` 的 `will-change: auto`），联动 [App.vue](src/App.vue) 在播放页展开 `350ms` 后空闲预热音效/评论/更多三大抽屉，彻底消灭点击「音效与音质」「评论」瞬间的重绘闪屏与冷加载跳闪
  - [apple-music.css](src/styles/apple-music.css) 全局对齐 `lg-modal` / `lg-dialog` / `am-toast` / `am-dock-slide` / `am-slide-*` 的父子过渡时长，清除全部动画期间临时装拆的 `will-change`，并移除 `lg-dialog` 在长文滚动卡片上的 `scale3d` 缩放；同时为全站 18 处弹窗/抽屉补齐 `<Transition ... appear>`，并彻底清零全仓残留的 `pt-seg-thumb + translate3d` 滑块（覆盖评论、搜索、歌词海报与歌手页）
  - [ComplianceDisclaimerModal.vue](src/components/ComplianceDisclaimerModal.vue) 已同意后从设置页查阅时升级为柔和「完成」关闭按钮与遮罩轻点关闭，首次安装或版本更新仍严格保留强制同意与退出门禁
  - 新增全仓自动化防闪烁 CI 静态门禁测试，永久拦截上述反模式回潮
- **播放页抽屉高度阶梯统一（Apple Music 78vh 黄金基线）与评论抽屉重构**：
  - [SongCommentsSheet.vue](src/components/SongCommentsSheet.vue)（`78vh` 首开 / `90vh` 可上拉）、[AudioEffectSheet.vue](src/components/AudioEffectSheet.vue)（`78vh`）、[AddToPlaylistSheet.vue](src/components/AddToPlaylistSheet.vue)（`78vh` / `90vh`）、[UnblockSourceSheet.vue](src/components/UnblockSourceSheet.vue)（`78vh`）与 [SongActionSheet.vue](src/components/SongActionSheet.vue)（`max-h-[78vh]`）全面对齐 `78vh` 视觉基线
  - [SongCommentsSheet.vue](src/components/SongCommentsSheet.vue) 顶部双灰条重构为清爽 Apple 下划线主导航（`详情 / 评论`）+ 轻量排序滤镜胶囊（`推荐 / 最热 / 最新 / 热词`），并补齐断网恢复自动重拉
- **歌词顶栏减法 & 「词轴」优雅收纳**：
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 从歌词页顶栏彻底移除「词轴」按钮及浮动条，顶栏保持极简清爽
  - [SongActionSheet.vue](src/components/SongActionSheet.vue) 全面升级为设置页同款 `28×28` iOS 语义色圆角图标徽章，并在底部为当前播放歌曲收纳独立的「词轴（歌词时间偏移）」校准卡片
- **全应用视觉短板页面统一 Apple Music 编辑风美化**：
  - [DailyRecommendView.vue](src/views/DailyRecommendView.vue)、[NewSongsView.vue](src/views/NewSongsView.vue) 与 [RecentPlaysView.vue](src/views/RecentPlaysView.vue) 统一升级为与私人 FM 同源的动态封面柔光 + 三叠专辑卡片编辑头图舞台，并补齐弱网重试与联网自愈
  - [RankingsView.vue](src/views/RankingsView.vue) 新增顶部 2 列官方精选大海报墙、前三名色阶标注与弱网自动恢复
  - [SearchView.vue](src/views/SearchView.vue) 与 [LibraryView.vue](src/views/LibraryView.vue) 升级为无闪烁下划线搜索结果页签、前三名奖牌热搜榜卡与细腻描边阴影质感歌单网格

## v2.7.2-beta.5

### 分段切换零闪烁 · 音效面板层级重构 · 识曲悬浮球极速一键流 · 弱网防卡死自愈 · 插件中心无缝往返 · 设置与私人 FM 双页重做
- **彻底消除分段控件切换闪烁与整页闪屏**：
  - [useDraggableSheet.ts](src/composables/useDraggableSheet.ts) 在弹窗静止归位时移除常驻 `translate3d(0, 0, 0)`，消除 Android WebView 嵌套 GPU 合成表面重分配导致的整页闪帧
  - [SegmentedControl.vue](src/components/SegmentedControl.vue)、[AccountVipSheet.vue](src/components/AccountVipSheet.vue) 与 [apple-music.css](src/styles/apple-music.css) 为滑块引入纯不透明底色 `--seg-thumb-bg`、绘制边界隔离（`contain: layout paint style; isolation: isolate`）与无层升降级抖动的平滑定位动画
- **「音效与音质」顶部视觉层级分离 & 解除歌曲音效锁死**：
  - [AudioEffectSheet.vue](src/components/AudioEffectSheet.vue) 将「音质」改造为与下方卡片严丝合缝对齐的独立轻质卡片条，下方「歌曲音效 / 空间音效 / 响度与过渡 / 均衡器」升级为清爽 Apple 风格下划线文字导航栏，告别双灰条叠压错位
  - 移除歌曲音效 8 宫格切换期间的永久禁用锁，支持直接改点其他音效或「原声」即时抢占覆盖，慢加载超 `2.5s` 就地提供取消按钮
- **识曲悬浮球「返回」彻底修通与「极速一键流」操作逻辑升级（`melune-audio-match@2.0.1`）**：
  - [AudioMatchOrbManager.kt](android/app/src/main/java/com/xhd2005/puretone/audio/AudioMatchOrbManager.kt) 与 [AndroidManifest.xml](android/app/src/main/AndroidManifest.xml) 实现 `ActivityManager.appTasks.moveToFront()`（`REORDER_TASKS`）+ Android 14+ BAL `PendingIntent` 显式放行 + `REORDER_TO_FRONT` 三重拉回兜底，联动 [MainActivity.kt](android/app/src/main/java/com/xhd2005/puretone/MainActivity.kt) 与 [App.vue](src/App.vue) 切回应用直达听歌识曲面板
  - 优化交互细节：待机圆球支持单击即刻识曲、双击回应用、长按弹出轻确认气泡（防误关）；识曲胶囊全热区可拖拽；识别结果卡支持点歌名回应用及「收藏 → 已收藏 ✓」即时反馈
- **彻底根治弱网与切音效永久卡死 + 轻量无打扰弱网自愈**：
  - [player.ts](src/stores/player.ts) 改用独立 `songEffectOpSeq` 彻底修复 `applySongEffect()` 在切回原声/中途切歌时 `trackSeq` 递增导致 `songEffectSwitching` 永久锁死在「正在切换云端音轨…」的 Bug，补齐 `12s` 单次硬超时与取消机制
  - [EchoHttpPlugin.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/EchoHttpPlugin.kt)、[echoHttp.ts](src/native/echoHttp.ts)、[EchoPlayerPlugin.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/EchoPlayerPlugin.kt)、[echoPlayer.ts](src/native/echoPlayer.ts) 与 [kugouEngine.ts](src/services/kugou/kugouEngine.ts) 全链路补齐 `callTimeout`、JS 硬超时看门狗、服务绑定超时必达回调与设备注册快超时兜底
  - 新增 [network.ts](src/stores/network.ts)，配合 [App.vue](src/App.vue)、[MiniPlayerPill.vue](src/components/MiniPlayerPill.vue)、[NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 与 [HomeView.vue](src/views/HomeView.vue) 提供仅离线极细状态条、慢加载 `>2.5s` 就地提示与一键重试，以及 `online` 联网恢复自动自愈
- **插件中心无缝往返与滚动位置保持**：
  - [plugins.ts](src/stores/plugins.ts)、[AccountVipSheet.vue](src/components/AccountVipSheet.vue)、[PluginHubTab.vue](src/components/PluginHubTab.vue) 与 [App.vue](src/App.vue) 支持弹窗型插件叠加在插件中心上方不强退、全屏页插件返回后自动恢复插件中心及原页签与滚动位置
- **设置页（Apple 原生精致风）与私人 FM（沉浸唱片电台风）双页视觉重做**：
  - [SettingsTabPanel.vue](src/components/SettingsTabPanel.vue) 升级顶部 3 卡可视化主题预览、2 卡强调色选择、全页统一 `28×28` iOS 语义色圆角图标徽章，并将语言与歌词样式收口为精致折叠摘要行
  - [PersonalFmView.vue](src/views/PersonalFmView.vue) 重构为动态封面柔光三叠黑胶唱片舞台、轻盈推荐偏好三卡与按分类配色的风格电台网格，严格保持切模式/偏好不自动开播

## v2.7.2-beta.4

### 音质真实度与解灰修复 · 内置 EchoMusic 歌曲音效 · 4 标签统一音频工作台 · DSP 防干扰加固 · 常驻可控识曲悬浮球
- **修复虚标 Hi-Res / 无损与误触发解灰插件**：
  - [urlResolver.ts](src/services/playback/urlResolver.ts) 严格依据 `/privilege/lite` 目录去重校验单曲各档音质真实可用性（补充 EchoMusic `_errno=6` `mediastore` 二次探测与 `fileSize / duration` 真实码率验真），杜绝 `128k`/`320k` 误标无损/Hi-Res 及全长官源被误判为 60s 试听片段而误唤解灰插件
  - 音质条按单曲真实支持情况自动置灰并禁用不可用档位，官方低档顺延始终优先于第三方解灰
- **内置 EchoMusic 同款 7 大歌曲音效 & 退役 `melune-karaoke` 插件**：
  - [kugouEngine.ts](src/services/kugou/kugouEngine.ts) 彻底移除 KTV 翻唱匹配路由 `/audio/accompany/matching`，统一改用酷狗原厂 `magic_*` 云端分轨（优先匹配 `relate_goods` 专用音效哈希，伴奏/人声共享 `magic_acappella` 双音轨 MKV 实现 0ms 原地秒切）
  - [EchoPlaybackService.kt](android/app/src/main/java/com/xhd2005/puretone/player/EchoPlaybackService.kt) 与 [player.ts](src/stores/player.ts) 将 `variantId` 与 MKV 音轨索引原生并入双轨加载与预加载队列，7 大歌曲音效跨切歌、上一首与息屏自动连播全程无缝保持，零原声闪切；旧 `melune-karaoke` 插件正式退役并在升级时自动清理
- **4 标签统一音频工作台 & 设置页单入口收口**：
  - [AudioEffectSheet.vue](src/components/AudioEffectSheet.vue) 重构为「诚实音质条 + 一键恢复纯音 + 歌曲音效 / 空间音效 / 响度与过渡 / 均衡器」4 标签工作台；将歌曲过渡、输出响度增强、音量防炸保护与播放渐入收纳回「响度与过渡」，并将 10 段均衡器滑杆低调折叠至预设下方按需展开
  - [SettingsTabPanel.vue](src/components/SettingsTabPanel.vue) 移除重复音频引擎卡片，仅保留单一清晰入口直达音频工作台
- **DSP 防互相干扰源码级加固**：
  - [PureToneDspAudioProcessor.kt](android/app/src/main/java/com/xhd2005/puretone/player/PureToneDspAudioProcessor.kt) 与 [audioEq.ts](src/constants/audioEq.ts) 对齐 EchoMusic 8 组 EQ 曲线并引入 512 点对数频率扫描精确 EQ 净空衰减、前级干声 BS.1770-4 响度侧链防抽吸、以及夜听模式旁路额外输出增益保护（标准防炸叠加增益上限 `+2.5dB`）；同步修复 `EchoPlayerPlugin.setEqBands` 参数键兼容问题
  - [ConvolverDsp.kt](android/app/src/main/java/com/xhd2005/puretone/player/ConvolverDsp.kt) 新增 EchoMusic 脉冲静音裁剪（消除梳状滤波与首帧延迟）、FFT 频域峰值共振限幅（`<= +6dB`）与 4 声道 True-Stereo `.irs` 支持
- **酷狗概念版风格常驻可控识曲悬浮球（`melune-audio-match@2.0.0`）**：
  - 新增原生 [AudioMatchOrbManager.kt](android/app/src/main/java/com/xhd2005/puretone/audio/AudioMatchOrbManager.kt)（待机零占麦吸附屏边，高辨识度渐变声波球体支持拖动贴边与长按隐藏；单击立即启停后台识曲，识别成功后浮窗内一键播放、收藏或继续识曲）
  - [AudioMatchForegroundService.kt](android/app/src/main/java/com/xhd2005/puretone/audio/AudioMatchForegroundService.kt) 新增原生 500ms 采音心跳唤醒桥接，保障刷短视频等切后台场景声纹比对稳定送达

## v2.7.2-beta.3

### 体验精简与布局重做 · 独立私人 FM 页面 · 空间音效减负 · 榜单分类与 Toast 遮挡修复
- **修复排行榜分类标签乱码与全局 Toast 遮挡播放条**：
  - [kugouEngine.ts](src/services/kugou/kugouEngine.ts) 与 [RankingsView.vue](src/views/RankingsView.vue) 改用酷狗官方 `classify` 字段映射中文榜单分组（热门榜 / 地区榜 / 特色榜 / 全球榜 / 曲风榜），彻底消除 `tx6_bj_kmr` 机房名乱码
  - [App.vue](src/App.vue) 全局 Toast 胶囊上移至顶部安全区悬浮展示，彻底不再遮挡底部 MiniPlayer 播放条与操作栏
- **理顺「音效与音质」与设置页职责边界 & 空间音效重做**：
  - [SettingsTabPanel.vue](src/components/SettingsTabPanel.vue) 回归低频播放引擎设置（歌曲过渡 / 输出响度增强 / 音量防炸保护 / 播放渐入），并将防炸保护档位「均衡」更名为「标准」避免与「均衡器」混淆
  - [AudioEffectSheet.vue](src/components/AudioEffectSheet.vue) 精简为「顶部紧凑音质条 + 均衡器 / 空间音效」双栏；空间音效去除外层卡片嵌套、未开启时隐藏无效滑块，耳机专属改为顶部搜索 + 单行横滑品牌条（支持一键展开全部 54 品牌）与下方双列型号网格
- **首页双卡紧凑对称 & 重做独立私人 FM 页面（`/fm`）**：
  - [HomeView.vue](src/views/HomeView.vue) 恢复顶部双卡紧凑舒适比例（`142px`），去掉私人电台卡片右上角挤占文字的「切模式」按钮，与左卡「每日精选」交互完全对称（点卡片进详情、点右下角播放键直接播）
  - 新增独立二级页 [PersonalFmView.vue](src/views/PersonalFmView.vue)（替代旧弹窗），清晰分为「个性漫游」与「风格电台」两栏，切换模式和推荐偏好仅更新预览与偏好保存，点击明确「开始播放」按钮或风格电台卡片时才切歌
- **精简锁屏歌词方案**：
  - 移除高权限、易受系统限制的自建伪锁屏 Activity 与设置页冗余开关，静默保留零干扰的 `MediaSession` 标准完整歌词元数据上报

## v2.7.2-beta.2

### 自动连播修复 · 主页榜单与新歌 · 私人 FM 模式切换 · 双轨锁屏多行歌词 · 空间音效与后台听歌识曲
- **修复「播完一首歌后经常无法自动播放下一首」（GitHub #1）与待播队列拖动闪烁**：
  - [EchoPlaybackService.kt](android/app/src/main/java/com/xhd2005/puretone/player/EchoPlaybackService.kt) 修复息屏 Doze 场景 `premature_eof` 误判与恢复超时死锁、副解码器预加载失败自动顺延剔除坏歌，并在 [player.ts](src/stores/player.ts) 改为切歌/自动前进后同步即时补齐 8 首原生预加载队列及坏歌自动跳过保护
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 待播清单拖动重构为 Direct-DOM rAF 位移 + 2 帧原子提交，彻底消除 120Hz 重绘与回流闪烁
- **主页去重 + 新增 55 个官方排行榜与新歌速递（GitHub #2 / #3），私人 FM 升级 4 模式 + 44 风格电台**：
  - [HomeView.vue](src/views/HomeView.vue) 保留顶部双海报大卡并移除下方重复每日推荐横滑列表，新增「排行榜」与「新歌速递」分区（未登录也可直接浏览），配套 [RankingsView.vue](src/views/RankingsView.vue)、[RankDetailView.vue](src/views/RankDetailView.vue) 与 [NewSongsView.vue](src/views/NewSongsView.vue)
  - 新增 [PersonalFmSheet.vue](src/components/PersonalFmSheet.vue)，复用 EchoMusic 交互规范支持「红心 / 小众 / 速览 / 电台」4 模式、「口味 / 风格 / 探索」3 推荐池、44 个风格/场景电台及「不喜欢」切歌
- **伴唱风控修复与纯云端精简（`melune-karaoke@3.2.0`）**：
  - [kugouEngine.ts](src/services/kugou/kugouEngine.ts) 为伴奏与魔法音轨注册独立匿名标准设备身份（`kugou.device.std.v1`），彻底消除 `bj_tx_event` 安全验证弹窗；修复 [VerificationModal.vue](src/components/VerificationModal.vue) 长事件 ID 文本溢出
  - 彻底移除原生 `TimeDomainVocalRemover.kt` 本地消音模块，升级 `melune-karaoke@3.2.0` 为纯云端伴奏/多轨音效体验
- **空间音效 4 分区零闪烁重做 & 听歌识曲后台插件化（`melune-audio-match@1.0.0`）**：
  - 重构 [AudioEffectSheet.vue](src/components/AudioEffectSheet.vue) 为固定 `78vh` 单滚动零闪烁面板，修复歌手音效头像失效域名，补全全部 54 个耳机品牌检索与 1200+ 创作者「音效市场」（推荐/最热/最新/搜索/分页 + [SpatialEffectRepository.kt](android/app/src/main/java/com/xhd2005/puretone/player/SpatialEffectRepository.kt) 多地址回退下载）
  - 修复听歌识曲权限键名错误，新增 Android 麦克风前台服务 [AudioMatchForegroundService.kt](android/app/src/main/java/com/xhd2005/puretone/audio/AudioMatchForegroundService.kt)（通知栏常驻 + 可选悬浮胶囊 + 结果推送），并重构为按需启用的官方插件 `melune-audio-match@1.0.0`
- **本地音乐内嵌专辑封面（`melune-local-music@2.4.0`）与双轨锁屏多行歌词**：
  - [EchoSystemPlugin.kt](android/app/src/main/java/com/xhd2005/puretone/plugins/EchoSystemPlugin.kt) 扫描本地音频时自动提取并缓存 FLAC/MP3/M4A 内嵌专辑封面（同步支持通知栏与桌面组件展示），升级 `melune-local-music@2.4.0`
  - 推出双轨锁屏歌词：自动通过 `MediaSession` 上报完整 LRC 协议字段（`lyricInfo` / `LYRICS_WHOLE`），并在 [SettingsTabPanel.vue](src/components/SettingsTabPanel.vue) 新增可选原生毛玻璃多行锁屏歌词页 [LockscreenLyricsActivity.kt](android/app/src/main/java/com/xhd2005/puretone/ui/LockscreenLyricsActivity.kt)

## v2.7.2-beta.1

### 云伴奏音轨修复 · 播放页重构 · 10 段均衡器与空间音效 · 听歌识曲
- **修复酷狗伴奏/人声/魔法音轨失效与音轨映射错误**：
  - [kugouEngine.ts](src/services/kugou/kugouEngine.ts) 新增标准 Android `/song/url/magic` 签名路由，解决伴奏、人声分离及钢琴/骨笛/尤克里里/唢呐/DJ 音色因平台签名差异被拒绝的问题；修正 `magic_acappella` 双音轨顺序（Track 0 为「伴奏」、Track 1 为「人声」），并在 [EchoPlaybackService.kt](android/app/src/main/java/com/xhd2005/puretone/player/EchoPlaybackService.kt) 按音轨 `Format.label` 精确匹配选轨
- **统一播放页插件入口与无打扰视觉呈现（`melune-karaoke@3.1.0`）**：
  - 移除 [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 底部横条，将「无损」旁的状态微标设为仅在开启时展示的不可点击只读提示，并与底部栏对齐扩展插件单色图标注册协议（最多 2 枚图标，激活时底部呈现极简白点）
  - 升级 `melune-karaoke@3.1.0` 为三列直达圆角方格面板并移除技术术语，保留本地消音兜底微调
- **全新三标签声音工作台：10 段均衡器 + `.irs/.wav` 空间卷积音效**：
  - 重构 [AudioEffectSheet.vue](src/components/AudioEffectSheet.vue) 为「基础 / 均衡器 / 空间音效」三标签页，去除重复伴唱卡片
  - 均衡器升级至 10 频段（31Hz～16kHz）独立滑块 + 8 款风格预设；新增 [ConvolverDsp.kt](android/app/src/main/java/com/xhd2005/puretone/player/ConvolverDsp.kt) 与 [SpatialEffectRepository.kt](android/app/src/main/java/com/xhd2005/puretone/player/SpatialEffectRepository.kt)，支持歌手音效、耳机专属匹配、本地 `.irs/.wav` 导入及 0%–100% 强度平滑调节
- **搜索栏听歌识曲**：
  - 在 [SearchView.vue](src/views/SearchView.vue) 搜索栏右侧新增听歌识曲波形入口，配合 [AudioMatchModal.vue](src/components/AudioMatchModal.vue) 与原生 8kHz 录音采集 [AudioMatchRecorder.kt](android/app/src/main/java/com/xhd2005/puretone/audio/AudioMatchRecorder.kt) 自动分档识别周边音乐并支持一键试听与收藏

## v2.7.1-beta.6

### 减负瘦身 · 云伴奏重构 · 设置精简
- **移除端侧 ONNX 模型链路，安装包瘦身 & 零发热**：
  - 彻底移除 `onnxruntime-android:1.32.0`、`OnnxVocalSeparator.kt`、`MixedRadixFft.kt`、`SpectralVocalRemover.kt`、`android:largeHeap="true"` 与 `ai-training/`，杜绝后台分离耗时与手机发烫
  - 新增零 FFT、零分配 3 频段 Linkwitz-Riley 4 阶（LR4）时域实时消音引擎 [TimeDomainVocalRemover.kt](android/app/src/main/java/com/xhd2005/puretone/player/TimeDomainVocalRemover.kt)，作为离线/无官方伴奏源曲目的轻量兜底
- **`melune-karaoke@3.0.0` 官方云伴奏 + 魔法音色重构**：
  - 对接酷狗官方伴奏匹配接口（`/audio/accompany/matching`）与魔法音色接口（`/song/url`，支持双轨 `acappella` 原唱/伴奏瞬切、钢琴、骨笛、尤克里里、唢呐、DJ），通过 Media3 `TrackSelectionOverride` 与无缝音轨切换实现纯正官方伴奏
  - 更新播放页 `NowPlayingSheet` 与音效面板 `AudioEffectSheet`，直接展示云伴奏/本地 DSP 实时状态
- **精简插件生态 & 设置页 4 分组重构**：
  - 下线与软件本体功能重叠的 `melune-sleep-timer`（`melune-registry.json` 精简至 9 个插件），并在 `usePluginsStore().hydrate()` 中自动清理历史残留安装
  - 拆分 `SettingsTabPanel.vue` 为「外观与体验」「播放与歌词」「存储与系统」「更新与关于」4 组，去掉重复音效设置改以单一入口直达 `AudioEffectSheet`
  - 修复 `outputGain` 等分段按钮文本溢出与切换闪烁（`SegmentedControl` 文本截断、移除常驻 `will-change` 与跳高提示文本），同步精简 `messages.ts` 三语设置文案
- **资料库「我喜欢的」快捷播放顺序修复**：
  - [LibraryView.vue](src/views/LibraryView.vue) `playFavoritesQuick()` 改为校验快照新鲜度并在全量拉取后统一按 `'newest'`（最近收藏优先）排序从第 1 首起播，与歌单详情页顺序完全一致

## v2.7.1-beta.5

### 关键修复与重构
- **24/32-bit 无损 FLAC DSP 全格式接管 & 真·强力实时去人声**：
  - [PureToneDspAudioProcessor.kt](android/app/src/main/java/com/xhd2005/puretone/player/PureToneDspAudioProcessor.kt) 新增 `C.ENCODING_PCM_24BIT` 与 `C.ENCODING_PCM_32BIT` 64-bit Double 链路支持，解决部分 24-bit 无损 FLAC 歌曲播放时被拒接/旁路导致伴唱消音完全无效的问题
  - [SpectralVocalRemover.kt](android/app/src/main/java/com/xhd2005/puretone/player/SpectralVocalRemover.kt) 升级为 **自适应中置硬切（Direct Adaptive Center Null）**，拉满即对 `110–7800 Hz` 人声带中置深切至 `-42 dB`，摆脱伴奏/混响干扰下的漏声痛点并保持无电颤音与低音完整度
- **AI 超清流式低内存重构（根治 OOM 闪退 & 提速）**：
  - [OnnxVocalSeparator.kt](android/app/src/main/java/com/xhd2005/puretone/player/OnnxVocalSeparator.kt) 与 [AndroidManifest.xml](android/app/src/main/AndroidManifest.xml) 启用 `android:largeHeap="true"`，重构解码与分块推理为**全流式磁盘 PCM + 流式 WAV 写出**（JVM 堆峰值从 `~420 MB` 降至 `< 22 MB`）；显式关闭 ONNX 无限增长 Arena 内存池、尝试开启 ARM64 `XNNPACK`、优先直接复用 Media3 `SimpleCache` 本地音频缓存免重下，分离完毕立即释放原生模型会话内存并兜底捕获 `OutOfMemoryError`
  - 新增端侧真实推理耗时与实时率（`RTF`）遥测，点按「AI 超清」时先自动保持实时消音不冷场，分离完毕原地无缝切入
- **无遮挡播放页微标交互 & `melune-karaoke@2.1.0` 一屏重构**：
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 移除底栏白色麦克风大方块，改在 **`无损 FLAC` 旁新增同款极简磨砂「伴唱」微标**；轻点微标在最底部 44px 底栏原地无遮挡切换控制条（开关 + 连续滑块 + AI 超清 + ⚙设置 + 收起），绝不挡住歌名、歌手、红心和进度条
  - **`melune-karaoke@2.1.0`** 重塑为简洁「原唱 / 实时伴奏 / AI 超清」三态 A/B 瞬切、实测耗时/RTF 看板与折叠式「高级音效与播放页显示」抽屉

## v2.7.1-beta.4

### 新特性与核心强化
- **`action-list` 插件区块渲染补齐 & 官方插件零缺席防回归守卫**：
  - [PluginPanelRenderer.vue](src/components/PluginPanelRenderer.vue) 正式新增 `action-list` 面板组件支持（兼顾亮/暗色液态玻璃样式与 Chromium 80+ CSS 兼容）；同步发布 **`melune-karaoke@2.0.1`**，修复旧版面板缺少模型下载按钮的问题，可直接 1 键下载 `UVR_MDXNET_KARA (28.3 MB)` / `UVR-MDX-NET-Inst_Main (50.3 MB)`
  - 新增 Vitest 自动化守卫，自动扫描所有官方插件发射的 `type` 区块名并校验渲染器 100% 覆盖
- **无模型实时 STFT 伴奏消音深度增强（保持零电颤音）**：
  - 针对真实流行混音人声与伴奏重叠特性，重构 [SpectralVocalRemover.kt](android/app/src/main/java/com/xhd2005/puretone/player/SpectralVocalRemover.kt) 相干性软膝映射曲线（`cohEff = ((C - 0.16) / 0.52).coerceIn(0, 1)`），Center 门限下潜至 `0.015` 并加强 `280–4500 Hz` 人声共振峰侧声混响衰减，显著消除“人声仍清晰残留”痛点
- **全曲库离线副歌高潮识别 + BPM 分析**：
  - 扩展 `TrackLoudnessStore` 与 [TrackAcousticProbe.kt](android/app/src/main/java/com/xhd2005/puretone/player/TrackAcousticProbe.kt)，在不阻塞播放的前提下对本地音乐、已缓存音频及解灰音源自动扫描 15%–85% 能量曲线，定位 22–32s 副歌高潮段落（`climaxStartMs` / `climaxEndMs`）与精准 BPM
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 在在线高潮接口返回 `null` 或无 Hash 的本地曲目上自动无缝回退至离线声学剖析，全面点亮进度条副歌高亮与 `✨ 跳转副歌`
- **自研 / 本地 `.onnx` 模型导入 + 轻量模型蒸馏脚手架 `ai-training/`**：
  - `OnnxVocalSeparator` + `EchoPlayerPlugin` 新增 **自定义本地 `.onnx` 模型导入**（Android SAF 文件选择器安全拷贝并即时通过 ONNX Runtime 校验 `[1, 4, dim_f, dim_t]` 张量形状，支持任意自研或 FP16 量化压缩模型即插即用）
  - 仓库新增开源 `ai-training/` 目录，提供基于 PyTorch 的 `MeluneKaraokeLite`（~1.8M 参数）教师-学生蒸馏脚本、多分辨率 STFT 损失及一键 FP16/INT8 ONNX 压缩导出工具

## v2.7.1-beta.3

### 新特性与重构
- **实时 STFT 频域去人声 & 端侧 ONNX AI 超清伴奏双引擎（配合 `melune-karaoke@2.0.0`）**：
  - 全新 `MixedRadixFft` + `SpectralVocalRemover` **2048 点 75% 重叠自适应 STFT 去人声引擎**：逐频点追踪主唱声像、结合相位相干性与时频联合平滑软维纳掩码，彻底消除旧版固定 `L-R` 带来的 **「电颤音/水下抖动」**，停止错误放大 `Side` 混响尾音并在 `280–4500 Hz` 共振峰抑制残余回声，底切收紧至 `100 Hz` 杜绝低沉男声漏音并保护底鼓瞬态
  - 集成微软 **`onnxruntime-android:1.32.0` (`arm64-v8a`)** 与 `OnnxVocalSeparator` 端侧 AI 分离引擎：支持在插件面板内通过国内多路镜像按需下载官方开源模型 **轻量极速版 `UVR_MDXNET_KARA` (28.3 MB)** 或 **全消和声版 `UVR-MDX-NET-Inst_Main` (50.3 MB)**；点按「AI 超清」后台无感分离并在**当前播放毫秒原地无缝热切入**近似原版伴奏的纯净音轨，支持 300 MB LRU 缓存复用与一键清理
- **参考 Apple Music Sing 重塑播放页伴唱交互（彻底移除「导唱」）**：
  - 移除进度条下方突兀的大红圆胶囊，恢复统一风格的 `无损 FLAC` + `跳转副歌` 同款磨砂微标
  - [NowPlayingSheet.vue](src/components/NowPlayingSheet.vue) 底栏新增与歌词/评论/音效风格完全统一的 **24px 单色麦克风图标 + 白亮激活态**；轻点呼出 **Apple Music Sing 液态玻璃悬浮条**，提供「原唱开关 + 连续人声消除滑块 + AI 超清芯片」一键协同
  - 彻底移除多余「导唱留声」，插件面板精简为「纯伴奏控制 / AI 超清引擎 / STFT 频段微调」三大清晰模块，仍保留「在播放页底栏显示伴唱图标」独立显隐开关
- **默认 `+2.5 dB` 输出响度增强 & `-11 LUFS` 平衡调优（追平酷狗音乐音量）**：
  - `PureToneDspAudioProcessor` 新增 35ms 无爆音 **输出响度增益（`原声 0dB / 标准 +2.5dB / 洪亮 +4.5dB / 强劲 +6dB`）**，默认启用 **`+2.5 dB`（受 `-0.2 dBFS` 软限幅保护绝不破音）**，选 `0dB + flat` 依然保留 100% Bit-Perfect 原始直通；并将「防炸音量平衡」平衡档由 `-14 LUFS` 调优至 **`-11 LUFS`**

## v2.7.1-beta.2

### 修复
- **真机伴唱消音 & 均衡器 / 响度提升 0 效果根因修复**：
  - 修复 Jetpack Media3 `DefaultAudioSink` 启用 `.setEnableFloatOutput(true)` 时，高分辨率解码格式跳过自定义 `audioProcessorChain` 导致自研 `PureToneDspAudioProcessor` 被完全旁路的底层漏洞；改由 `PureToneDspAudioProcessor` 统一承接全链路 64-bit Double 高精度信号处理并稳定输出至混音器
  - 修复 `EchoPlayerPlugin.setVocalRemovalConfig` 首次未绑定后台服务时静默丢弃伴唱配置，及双解码队列（`A/B Deck`）切换时可能漏同步伴唱 DSP 参数的问题
  - 放宽伴唱中心消人声带宽（默认 `130–7500Hz`、新增 **强力消音 `100–9000Hz`**），并增强 **5 档听感均衡器** 频响曲线与 Live 现场中侧（M/S）立体声展宽（带 `-0.3 dBFS` 透明防破音限幅）
- **应用内更新进度条卡 2% & 懒加载浮层首开同步修复**：
  - 修复 `App.vue` 异步懒加载重构后 `UpdateModal` 等 9 个模态抽屉首次弹出时 `watch(open/info)` 缺少 `{ immediate: true }` 导致的进度条停滞与初始状态漏挂载问题
  - 原生下载器新增 `Accept-Encoding: identity`、`expectedSizeBytes` 字节兜底推算（解决国内加速镜像分块传输无 `Content-Length` 卡滞）、实时下载速率（`MB/s`）及 **取消下载** 按钮
- **横屏 3D 封面墙与沉浸工作台彻底消除闪烁**：
  - 修复横屏时 `FluidCoverBackground` 在透明舞台后方持续渲染 8 颗超大 `124vw` 光球造成 Android WebView 显存瓦片 cache 溢出的问题：横屏切为超轻量单层静态渐变底布，竖版改用紧凑 `vmin` 尺寸并在切至后台/非封面页自动释放合成提示
  - [LandscapeStudioStage.vue](src/components/LandscapeStudioStage.vue) 进度条改用零重排 `transform: scaleX(...)` 渲染；[CoverFlowStage.vue](src/components/CoverFlowStage.vue) 消除高频内联 `:ref` 抖动、将脉冲指示点移出 3D 旋转盒并用零矩阵中心平卡彻底杜绝像素撕裂与闪烁

### 体验优化与插件升级
- **伴唱顺手调节 & 播放页快捷按钮可自定义隐藏**：
  - 播放页进度条右侧 `伴唱` 胶囊一键直达 62% 轻量调节抽屉，原唱 / 导唱留声 / 纯伴奏与频段切换更顺手
  - `melune-ext/v1` 新增 `ctx.ui.getPlayerShortcutVisible()` / `setPlayerShortcutVisible()` 协议，用户可在 **伴唱消音 v1.0.1 / 音源解灰 v1.3.0 / 封面视界 v3.1.0** 插件面板内随时隐藏或恢复播放页上的对应快捷按钮
- **防误操作批量下载保护（配合 `melune-song-download@1.1.0`）**：
  - 移除歌单详情顶栏一键整单下载按钮及插件内「歌单整单批量下载」面板；保留手动多选勾选下载，并在勾选超过 5 首时弹出 Liquid Glass 二次确认抽屉

## v2.7.1-beta.1

### 新特性
- **「伴唱消音」原生分频 DSP 官方扩展（`melune-karaoke@1.0.0`）**：
  - 原生 Kotlin 32-bit float `PureToneDspAudioProcessor` 新增 **Stage 0 4 阶 Linkwitz-Riley M/S 分频消人声引擎**：将输入立体声分频为低频保护带、中央人声消除带与超高频泛音带，仅对人声频段做中心相消（`strength` 0–100% + **原唱 / 导唱留声 58% / 纯伴奏 100%** 三档切换），完整保留鼓点贝斯低频与左右声道立体声乐器
  - 支持 4 种人声频段预设（标准均衡 / 男声主频 / 女声高音 / 宽频伴奏）与 +0 / +2.5 / +4.5 dB 低频补偿，35ms 无爆音交叉渐变且双解码队列 (`A/B Deck`) 无缝同步；开启 **Bit-Perfect 独占直通** 或停用/卸载扩展时自动旁路并归零恢复原唱
  - 按需无噪挂载：仅当 `melune-karaoke` 启用后，于播放页进度条居中胶囊栏（一键三态轮切）与音频音效抽屉（三档切换 + 频段微调入口）出现，核心零常驻占用
- **插件三层容器模型与资料库液态玻璃胶囊体系**：
  - 扩展清单协议 `melune-ext/v1` 新增声明式 **`presentation: 'page' | 'sheet'`** 与 **`entrySurface: 'library' | 'home' | 'none'`**，全屏级应用（`melune-local-music@2.3.1`、`melune-song-download@1.0.1`、`melune-playlist-import@2.0.1`）统一直达独立 `/plugin/:id` 页面，轻量工具（`melune-karaoke`、`melune-sleep-timer` 等）打开紧凑半高抽屉
  - 彻底分离 **交互抽屉（`panel`）** 与 **管理抽屉（`manage`）**：半高抽屉（62%–90%）去除底部臃肿管理卡片，仅保留右上角 `···` 进入独立管理页（支持全屏打开、独立热更新、卸载、开发者诊断与双固定开关，且不再重绘长列表面板）
  - 重构 [LibraryView.vue](src/views/LibraryView.vue)：移除硬编码独立大卡片，以零高度按需 **Liquid Glass 扩展胶囊条** 统一承载资料库入口；支持通过「在资料库显示」自由添加或永久隐藏（记住用户的隐藏选择，不再重复强制自动固定）

### 优化与修复
- **全局吸顶返回栏与全屏插件页返回键修复**：
  - 将分散在 8 个页面中的 `.sticky-bar` scoped 规则统一收口至全局 `src/styles/apple-music.css`（真正吸顶且强制安全区避让），[PluginPageView.vue](src/views/PluginPageView.vue) 顶部 `< 返回` 扩大至 ≥44px 热区并提供 `/library` 路由回退兜底，移除重复大标题并修复内容区上下遮挡问题
- **统一跳转路由**：统一首页胶囊、资料库胶囊、插件中心及全局桥接跳转入口，使用 Vue Router 原生栈跳转替代零散 `window.location.hash` 修改，保障安卓物理返回键与页面过渡动效一致

## v2.7.0

### 新特性
- **原生桌面悬浮歌词根因修复与 Liquid Glass / 极简双主题**：
  - 彻底修复 Android 11–17 悬浮窗 `WindowContext` + `ContextThemeWrapper` 挂载、缺权误写 `enabled=false`、`settings.ts` 漏监听开关变更及退居后台 WebView 定时器冻结四大根因
  - 新增 `EchoPlaybackService` 原生歌词时间轴直驱引擎（`setDesktopLyricsTimeline`），后台与息屏场景 160ms 原生二分同步滚动；支持 **液态玻璃（Liquid Glass）/ 极简悬浮** 双主题与「应用内也显示桌面歌词」开关
- **「歌曲下载」官方扩展（`melune-song-download@1.0.0`）**：
  - 原生 Kotlin 64 KB 流式下载 + zero-bloat `AudioTagWriter`（无损内嵌 MP3 ID3v2.3 / FLAC Vorbis 标题、歌手、专辑、封面与逐字歌词，并生成 `.lrc` 伴随文件）
  - 严格按需插件化联动：仅在插件启用后于单曲菜单、歌单详情/多选与曲库页展现下载入口，核心零膨胀
- **横屏舞台与竖版封面视界全面插件解耦（配合 `melune-folia@3.0.0`）**：
  - 主程序回归纯净竖屏播放器；「封面视界 v3.0.0」按需注册 **「居中词轴沉浸台」「2D 自由平铺 Folia 封面矩阵」「2-Layer GPU 零闪烁 3D 封面墙」** 三大横屏模式，停用即隐藏入口与设置并自动退出横屏
  - 竖版「封面视界」重构「歌手」页球面蜂窝网格、底部焦点胶囊直达、单帧时间预算精灵烘焙与动态 `1.5x -> 2.0x` 高清纹理重绘
- **原生 SAF 文件管理器选目录与全屏「本地音乐」（配合 `melune-local-music@2.3.0`）**：支持 `ACTION_OPEN_DOCUMENT_TREE` 选取系统目录并与 MediaStore 混合去重扫描、`/plugin/:id` 全屏插件页、折叠高级抽屉与轻量封面/歌词补全
- **偏好设置、更新日志、作者页与 8 条合规声明重塑**：Settings 重组为分组 iOS 26 卡片、「软件更新」内置当前版本更新日志、独立作者卡片（`melune.eu.cc` / GitHub / `melune-plugins`）与一键「复制环境诊断信息」；免责声明扩展至 8 条并三语同步 README

### 体验优化
- **待播清单触控拖拽排序 & 后台保活健康检查**：右侧 `≡` 触控手柄 + 260ms 非被动长按跟手调整播放顺序，并加强息屏持续播控与 5 首预解析队列续播
- **首包异步分片启动加速**：`App.vue` 非首屏浮层与横屏舞台全量 `defineAsyncComponent` 按需挂载，主入口 JS 体积大幅瘦身

### 移除项
- **移除原生全屏锁屏功能**：彻底移除设置页开关、`MeluneLockScreenActivity` 及熄屏唤醒广播，精简保留全端 5 键系统媒体控制卡片与 4×2 动态取色桌面小组件

## v2.7.0-beta.4

### 新特性
- **原生桌面悬浮歌词根因修复与 Liquid Glass 美化**：
  - 彻底修复 Android 11–17 悬浮窗 `WindowContext` + `ContextThemeWrapper` 挂载、开启时因缺权限误写 `enabled=false`、`settings.ts` 漏监听开关变更、以及退居后台 WebView 定时器冻结导致不滚词的四大根因
  - 新增 `EchoPlaybackService` 原生歌词时间轴引擎（`setDesktopLyricsTimeline`），后台与息屏场景 160ms 原生二分同步滚动；支持 **液态玻璃 / 极简悬浮** 双主题与「应用内也显示桌面歌词」开关
- **「歌曲下载」官方扩展（`melune-song-download@1.0.0`）**：
  - 原生 Kotlin 64KB 流式写入 + 自研 zero-bloat `AudioTagWriter`（无损内嵌 MP3 ID3v2.3 / FLAC Vorbis 标题、歌手、专辑、封面与歌词，并生成 `.lrc` 伴随文件）
  - 主 App 仅在插件启用后按需暴露单曲菜单「下载歌曲」、歌单详情/多选「下载所选」与曲库下载管理入口，核心零膨胀
- **偏好设置、更新与作者页重塑**：Settings 拆分为呼吸感 iOS 26 分组卡片（含 Tinted Squircle 图标）；「软件更新」内置「查看当前版本更新日志」面板；「关于弥音」新增独立作者卡片（`melune.eu.cc` / GitHub / `melune-plugins`）与一键「复制环境诊断信息」

### 体验优化
- **3D 封面墙（Cover Flow）零闪烁 2 层 GPU 卡栈**：重塑为 `.cf-slot`（纯 2D 平移/缩放 + 缓存层级）与 `.cf-tilt` 透视旋转双层架构，去除运行时渐变重建，解决快速滑动与切歌闪烁
- **横屏沉浸台歌词居中**：`LandscapeStudioStage` 开启 `centered` 模式，歌词贴合居中焦点阅读区
- **高帧率竖版封面视界**：时间预算分片精灵烘焙（`2.2ms`/帧最多 2 张）、歌单文字直接烘焙进精灵、拖动期间动态 `1.5x` 渲染并在静止 `120ms` 后重绘 `2.0x` 高清纹理、Direct-DOM 焦点胶囊与 `O(N)` 蜂窝主峰定位
- **合规声明与三语文档同步**：免责声明升级至 8 条完整条款（新增严禁倒卖与 `melune-ext/v1` 插件生态独立免责），`README` 简/繁/英三语文档同步移除已下线全屏锁屏描述并更新至 9 款官方扩展

## v2.7.0-beta.3

### 新特性
- **原生文件管理器（SAF）选目录与全屏本地音乐（配合「本地音乐」v2.3.0）**：支持直接调起 Android 系统文件管理器（`ACTION_OPEN_DOCUMENT_TREE`）选取指定目录并与 MediaStore 混合去重扫描；新增 `/plugin/:id` 全屏插件页路由、紧凑头部（`compact-header`）与折叠高级抽屉，彻底去除列表每行冗余的“配词图”按钮
- **横屏舞台全面插件解耦（配合「封面视界」v3.0.0）**：主包精简回归纯净竖屏播放器，「沉浸工作台」「2×2 封面矩阵」「3D 封面墙」与竖版「封面视界」统一由插件按需注册与开关控制，停用插件即隐藏入口与设置项并自动回到竖屏

### 体验优化
- **零闪烁 3D Cover Flow 显卡直绘重构**：从 2D 竖条纹逐列切片切换为 17 槽位 GPU 合成卡片栈（`perspective(920px)` + `rotateY` + `scale`，彻底去除 `preserve-3d` 与闲置逐帧重绘），解决滑动/播放时高频闪烁与条纹撕裂，支持主卡大尺寸与宽幅扇面参数调节
- **封面视界高帧率精灵池**：竖版「封面视界」（上限 80 张）与横屏 2×2 矩阵（上限 64 张）引入有界离屏 `<canvas>` 精灵池（LRU 淘汰与关闭即释放显存），移除逐帧 `shadowBlur` 并限制 DPR ≤ 2，大幅提升拖拽与惯性滚动帧率
- **冷启动极速分片**：主入口 `App.vue` 14 个非首屏浮层与横屏舞台组件全部改为异步懒加载按需挂载，显著压缩首屏 JS 体积与启动解析耗时

## v2.7.0-beta.2

### 新特性
- **封面视界「歌手」页球面蜂窝重构**：真正对齐 Apple Watch App 网格，纯黑 OLED 极简画布 + `erf` 闭式径向透镜映射，严格零重叠圆形排列，移除遮挡圆片的黑色姓名条，底部单枚悬浮胶囊实时跟随并点击直达中心焦点歌手（配合「封面视界」插件 v2.2.0）
- **本地音乐插件简化重构（更名「本地音乐」v2.2.0）**：回归本地播放核心体验，精简为「本地音乐 | 目录与设置」双页签，默认屏蔽录音与语音杂音目录，移除繁杂的“待识曲”标签体系，将封面与歌词补全降噪为轻量按需辅助能力

### 体验优化
- **横屏 3D Cover Flow 加宽放大**：主封面扩大至最高 `300px`，两侧翼展卡片间距拓宽且支持最多 `center ± 8` 张卡片扇形铺陈，消除横屏宽画面留白感
- **待播清单拖拽排序触控修复**：新增右侧零延迟 `≡` 拖拽手柄（`touch-action: none`），并将整行 260ms 长按迁移至非被动 Touch 事件监听，彻底解决 Android WebView 滚动容器吞噬拖拽手势问题

### 移除项
- **移除原生全屏锁屏功能**：彻底移除设置页开关、`MeluneLockScreenActivity` 及熄屏唤醒广播；锁屏系统媒体播控条（5 键）与桌面悬浮歌词权限检测完整保留

## v2.7.0-beta.1

### 新特性
- 全屏锁屏 UI 重构：全新 iOS 18 呼吸流光双色动态背景、封面环境光晕、毛玻璃歌词胶囊卡、加粗手感进度条与液态玻璃悬浮控制坞
- 待播清单长按拖拽排序：支持列表整行长按 300ms 震动拾取并拖动调整下一首播放顺序，拖拽至边缘自动滚动
- 竖版封面视界歌手蜂窝布局：歌手圆形头像采用 Apple Watch 六边形蜂窝排列与中心鱼眼渐进放大效果，切换「队列 / 歌单 / 专辑 / 歌手」增加 290ms 弹簧跨页入场动画与胶囊滑块
- 横屏 3D 封面舞台（Cover Flow）重构：参考层叠扇形牌堆设计，主封面居中放大、去除地面倒影、侧卡 `16°–26°` 紧密层叠、右下角改为圆形律动徽标，播放静止 3.5 秒自动隐退底部按钮条
- 后台保活健康度检查：在「系统播控」中展示电池无限制放行状态，一键直达电池优化设置

### 体验优化
- 通知中心与锁屏秒切加速：新增 16 首封面 LRU 内存预热缓存，预加载队列同步预解封面，切歌一次原子更新通知无延迟闪烁；歌词更新节流防止系统通知栏限流
- 原生切歌接管：交叉淡入未完成或双碟切换期间连点「下一首」直接由原生端瞬时响应

### 问题修复
- 修复后台/锁屏播放几首后停止自动连播的问题：前瞻预解析队列扩大至 5 首、服务持有播放期 `WakeLock` + `WifiLock`，并在 WebView 休眠兜底触发 EOF 或单曲异常时由原生直接延续播放后续队列
- 本地识曲插件目录重构：原生扫描与插件设置新增智能音乐过滤模式，默认屏蔽 `Recordings` / `SoundRecorder` / 通话与微信 QQ 语音及铃声，并支持全机音频目录独立勾选与自定义指定路径（配合本地识曲插件 v2.1.0）

## v2.6.4

- 全面优化曲库详情直达、封面视界稳定性、插件切换防报错与交互震动开关
