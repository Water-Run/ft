# 100秒了解Windows沙盒: 系统自带的便携VM

[XX 秒速通](../README.md) 第 31 集。跟着一个压缩包走进临时的 Windows，再看同一张照片存到两个位置以后，关窗各会留下什么。

## 状态

2026-12-05：正式成片已由策划者发布到哔哩哔哩（见「发布」），交付与发布一起登记；成片与制作源码自此冻结，只追加反馈记录。本轮制作方 Claude Opus 5.5。署名与阶段见 [project.json](project.json)。

渲染依赖本机的 Windows 素材：先在 Windows 11 上运行 `tools/grab-win.ps1`，取得 `src/win/`（不入库）。

## 简报

2026-12-03，策划者原话：

> 添加一个片单:
> 100秒了解Windows沙盒: 系统自带的便携VM
>
> 然后, 实现这个片子, 到出HTML(不用自动打开), 完成后推送. 现代Windows视听觉体验

2026-12-05，策划者原话：

> 迭代一版Windows沙盒的视频, 你可以自主的全面迭代, 包括文案等, 尽可能的优化出Preview

同日确认第 2 稿（「确认，按此稿配音」），音色要求「做HTML我选择」，在选声页上选定「V1 暖声女声」。

看过 preview-r1 后的原话（依次）：

> Windows 11 Windows沙盒 包括壁纸等 都使用真实的 直接从我电脑取得各个素材资源 用真实的 所有
> 稿件要体现历史和简单原理 不用和我确认自己改给我新版本preview
> 原理不是更qian 是现在有点跟不上
> 功能 上手 原理 历史书 ／ 没有书
> 是所有的素材, 能用真的用真的 界面也是仿真的来
> 动画也是Win11风格 界面也是
> 不要用截图 直接取素材 取不到模仿

据此：全片按「功能 → 上手 → 原理 → 历史」四段；素材取本机的真实文件，取不到的按 Windows 11 仿制，不用截图；原理一段放慢、逐步推进；补上历史。这些要求优先于系列与仓库的缺省做法（平涂、自定调色板、只用仓库字体、配乐与音效全部合成），对应的 `check.style` 项为本片关闭，见「设计」。

沿用片单中尚未开工的 Windows 沙盒条目，由原订 128 秒调整为 100 秒，只做中文。面向会复制文件、试装软件，第一次用沙盒的 Windows 用户。核心问题是「怎样试用一个工具，关窗后哪些东西会留下？」标题中的「便携」落在免备镜像、随用随开的体验上。

第 2 稿的路线：开头问试装在哪里；版本、虚拟化、勾选功能、打开；窗口里的 Windows 有自己的内核，却不用另下一份 Windows——共用主机的系统文件、只给会改动的备干净副本，装好约 500 MB；复制进去试装、解出照片，关窗删除，重开全新；最后用配置文件断网、映射文件夹，只读的改不了、可写的关窗后还在，结尾回答「关窗之后留下什么」。内存调度与完整配置语法留给延伸阅读。[事实与出处](research/FACTS.md)

## 设计

第 3 轮（2026-12-05）：**仿真 Windows 11**，200% 缩放的浅色主题，界面文字与真机同大。

- **素材**全部取自本机（[MATERIALS](research/MATERIALS.md)）：默认壁纸、系统与应用的 256 像素图标、Segoe UI Variable 与 Segoe Fluent Icons、`wsb --help` 的输出、系统提示音。截图只作仿制的对照，不上画面。
- **界面**按 Windows 11 仿制：云母与亚克力的半透明底、8px 圆角、窗口投影、居中的任务栏与托盘、深色标题栏的「Windows Sandbox」窗口、深色的关闭确认框（文字照录真机）、经典样式的「Windows 功能」对话框、设置、开始菜单、记事本、终端。
- **动画**用 Windows 11 的动效：窗口从 0.9 倍放大淡入（减速曲线）、关闭时缩小淡出，开始菜单从下方滑上，沙盒启动时先黑屏再出桌面，重启画面是转圈的点。
- **结构**：顶部一排「功能 · 上手 · 原理 · 历史」标签，指示条随段落滑动；右上角是沙盒状态（第几次会话、运行多久、是否断网）。
- **功能**在主机桌面上演：两个来路不明的文件、撒满又收回的担心；片名写在打开的沙盒桌面上；复制进去、装软件、解压出照片并用「照片」打开；关窗弹出确认框、删除；重开只剩虚线空位。
- **上手**：设置里的版本表、固件开关（示意）、「Windows 功能」滚到沙盒并勾选、重启、开始菜单搜索打开、记事本写 .wsb、双击启动（断网、带出文件夹映射到桌面）。
- **原理**放慢，每句一步：先问「为什么碰不到主机」（一个程序想走过去），再给两边各自的内核、硬件虚拟化与中间的墙（程序被挡回）；再问「Windows 从哪来」，划掉「另装一份」，用真实的 .dll/.sys 图标排出主机的系统文件，框选大多数直接共用、会改动的 5 个换成干净副本，拼成映像收进沙盒，给出 30 MB → 约 500 MB；最后演一遍「用过 → 关掉 → 从干净映像重新启动」。
- **收场**（c1）：时间轴收起，开头那两个来路不明的文件回到桌面，放进任务栏上的沙盒，沙盒打开、它们已在里面；片尾是「关于」窗口里的名单，最后光标关上它。
- **历史**：一条时间轴（2018.12 公布 · 2019.02 配置文件 · 2019 1903 · 2022 22H2 · 2024 24H2），讲到的节点下方换上大卡片与版本号，24H2 打开终端照录 `wsb --help`，最后是本机的沙盒应用版本。
- **镜头**不动：屏幕就是一块固定的桌面。原理一段从沙盒窗口里的桌面铺开到全屏，历史与片尾淡入。

为策划者的要求关闭的检查：`check.style` 的 `flat`（Windows 11 的投影、亚克力与开始徽标的渐变）、`no_radius`（8px 圆角）、`palette`（壁纸、图标与系统色）、`fonts`（Windows 字体，界面文字里的「Microsoft」也会被这条规则拦下）。字号、对比度、静止、重叠等其余检查照旧。

**声音**：旁白 V1 暖声女声（MiniMax `Chinese (Mandarin)_Warm_Bestie`）。配乐 `tools/music.py`《开窗》，120 拍/分，四段各自的层次：原理一段收拢、铺底为主。混入三声本机的系统提示音（确认框、删除、重启回来）。程序合成的音效 120 余个。

## 复现

```sh
powershell -ExecutionPolicy Bypass -File videos/in-seconds/windows-sandbox/tools/grab-win.ps1   # 取本机素材到 src/win/（不入库）
node kit/tools/tts.js videos/in-seconds/windows-sandbox
node kit/tools/check.js videos/in-seconds/windows-sandbox
node kit/tools/preview.js videos/in-seconds/windows-sandbox --lang zh --mix --round r3 --scale 0.5 --fps 30
node videos/in-seconds/windows-sandbox/tools/blink.js                         # 一闪而过的元素（可见不到 1.2 秒）
node kit/tools/render.js videos/in-seconds/windows-sandbox --lang zh --gpu 1 --encoder auto --workers 4
node kit/tools/audio.js videos/in-seconds/windows-sandbox && node kit/tools/finish.js videos/in-seconds/windows-sandbox --lang zh && node kit/tools/covers.js videos/in-seconds/windows-sandbox
node videos/in-seconds/windows-sandbox/tools/hudcheck.js                      # 常驻层有没有压住窗口
```

`tools/capture-win.ps1` 截取本机的「Windows 功能」、沙盒窗口与关闭确认框作仿制的对照（会启动一次沙盒，结束时用 `wsb stop` 关掉）。`tools/voice-pick.js` 生成选声页。源码从 [src/index.html](src/index.html) 进入：[parts.js](src/js/parts.js) 是仿 Windows 11 的部件，场景在 `src/js/scenes/`（open 功能、setup 上手、kernel 原理、history 历史与片尾）。本片可编辑材料按 GPL-3.0-or-later 提供；`src/win/` 里的微软素材不在其列。

## 交付

2026-12-05 正式成片（中文），由提交 `ff25dc1` 之后的源码渲染（本节所在的提交即对应源码）。文件在本机 `out/`，不入库：

| 文件 | 规格 | SHA-256 前 16 位 |
|---|---|---|
| `windows-sandbox-zh-1080p60.mp4`（主混音） | 1920×1080、60fps、100.00 秒、−15.6 LUFS、真峰值 −1.5 dBTP | `7504ef8abd25ef43` |
| `windows-sandbox-zh-1080p60-voice-only.mp4`（仅旁白） | 同上 | `bc75b700e1af8c06` |
| `windows-sandbox-zh-1080p60-no-music.mp4`（无配乐） | 同上 | `0e0d586f97e139b1` |
| `windows-sandbox-zh.srt` | 21 条字幕 | `d937e09b35273011` |
| 封面 `cover-zh-16x9`、`cover-zh-4x3`（JPG 与 2 倍 PNG） | 仿 Windows 11，单独排版 | — |

**检查**：`check.js --final` 全部通过（署名、文案确认、经验规则复核、源码规则、场景、时长、全片扫描、片尾名单、音效覆盖、交付物）；成片上 `finish.js` 的静止检测（≥3 秒）与空画面检查均为「无」。制作方另做：`hudcheck.js`（常驻层遮挡 0 组）、`blink.js`（可见不到 1.2 秒的只剩 6 处有意的过渡）、`overlap.js`、逐帧闪烁检测（无闪现帧），并从成片 MP4 抽帧核对片名、关窗确认框、版本表、原理段、收场与片尾名单。

**仍未解决（经验规则记为 open）**：F04、F27 制作方没有以正常速度连续观看成片，只看了静帧；F06 没有试听配乐、音效与混入的系统提示音，只做了数值自检；F12 没有 ASR 回听与人耳核对，多音字（去处、重启、下载、少数、干净、还）与 h2「Windows 10，一九零三版」的读法待策划者听。

**Credit 核对**：依据本会话与 review/NOTES.md 的记录——策划 WaterRun；GPT-6.2 Astra 做首稿取证、文案与审片页；Claude Opus 5.5 做补充取证、第 2、3 稿文案、视觉与场景、配乐与音效；配音 MiniMax speech-2.8-hd · Chinese (Mandarin)_Warm_Bestie。从成片 97.5 秒抽帧核对：名单、分工、「开源视频 · GPL-3.0-or-later」与 `github.com/Water-Run/ft` 完整可见。仅旁白版与无配乐版的片尾画面与主混音版同源（同一 `video.mp4` 封装），未逐个抽帧。

**开源交付与第三方权利**：本片文案、场景源码、配乐脚本、取证与工具脚本按 GPL-3.0-or-later 随仓库提供。画面中的壁纸、系统与应用图标、Segoe UI Variable / Segoe Fluent Icons 字体、雅黑与 Consolas（系统字体）、混入的三声系统提示音是微软的材料，不在 GPL 之内，也不入库：由 `tools/grab-win.ps1` 在 Windows 11 上重新取得，用途与出处记在 [MATERIALS](research/MATERIALS.md)；在成片中用于指明讲解对象（[第三方许可 · 商标](../../../docs/reference/third-party.md#商标)）。再分发成片时这部分按商标与合理使用的规则自行判断。旁白由 MiniMax 合成，发布前按其服务条款确认用途。

## 发布

| 平台 | 链接 | 发布时间 | 标题 | 语言 |
|---|---|---|---|---|
| 哔哩哔哩 | [BV1LBkYzyE48](https://www.bilibili.com/video/BV1LBkYzyE48) | 2026-12-05 19:04:45 | 100秒了解Windows沙盒: 系统自带的便携VM | 中文 |

策划者 2026-12-05 在会话里回报「已经发布」并给出链接；标题、发布时间、UP 主（WaterRun）、所在合集「速通教学」取自该视频的公开页面（2026-12-05 读取），页面显示时长 01:41（成片实测 100.00 秒）。策划者没有另写对成片的意见、直接发布，按 [发布与收尾](../../../docs/guides/release.md#1-交付) 交付与发布一起登记。简介写了仓库地址 `https://github.com/Water-Run/ft`，没有写 GPL-3.0-or-later（成片片尾有）。YouTube：未核。

## 评价与复盘

（待收集）

