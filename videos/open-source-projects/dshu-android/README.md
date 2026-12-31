# DeepSeek Harness Uncensored 现已支持 Android

介绍 DSHU（DeepSeek Harness Uncensored）随 2026.12.31.0 版本加入的 Android 原生支持：PRoot Fedora 45 环境、三个面板、三套自适应 UI 与移动端增强。面向用过或听说过 DSHU、关心手机与平板能否独立承担开发工作的人。中文。

系列：[开源项目](../README.md)。本片的阶段、署名、发布与评分记在 `project.json`，事实依据在 `research/FACTS.md`，文案只在 `src/js/script.js`。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | **已发布并冻结**（2026-12-31，哔哩哔哩 [BV1Yy2xzwETN](https://www.bilibili.com/video/BV1Yy2xzwETN)）。正式片 1920×1080、60 帧、5 分 04 秒，`check.js --final` 全部通过 |
| 下一步，依赖什么 | 只追加发布与反馈记录；成片与制作源码不再改动 |
| 等待策划者的事 | 哔哩哔哩上的实际标题与简介（平台拦截自动访问，未核）；是否另投 YouTube（未核） |
| 本次会话的角色 | 制作方（Claude Opus 5.6，r4：三维机身、界面录像、全片场景与配乐重制、封面）。r2、r3 由 Gemini 4 Neon 制作 |

## 简报

- 目标观众已有的知识：听说过或用过 DeepSeek Harness Uncensored（DSHU）或 DeepSeek Harness（DSH）；知道 Linux、终端、Docker、输入法这些日常概念，不需要了解安卓底层系统调用细节。
- 看完能回答的一个核心问题：DSHU 在 Android 上是怎么做到不 Root、开箱即用跑起来的，它保留了桌面版哪些体验、受哪些限制，又为手机和平板做了哪些原生设计？
- 用哪个具体例子走完解释，关键因果与边界是什么：用「在手机上打开 DSHU，在开发页让智能体写一个脚本，切到终端运行，切到文件页预览和修改，再切到后台跑长任务」这条链路贯穿：Android 应用沙盒限制 → 内置 Termux PRoot 与 Fedora 45 → 三个面板共用主目录 → 三套 UI 按屏幕形态重排 → 保活、环境背景提示、中文/命令输入、备份与内置授权。
- 逐章推进，各章的答案：
  - 开场：DSHU 随 2026.12.31.0 版本正式支持 Android，可在移动设备上更自由也更便携地探索未至之境。
  - 01 PRoot Fedora：Android 是沙盒，DSHU 内置 Termux PRoot 与 Fedora 45 实现标准 Linux 开发环境，免 Root 直接安装可用；大部分桌面能力保留，受限项（桌面操控、Landlock、Frida、Kuna、模拟 root/Docker 等）明确列出；共用同一套 Fedora 使 `dnf` 软件可被智能体直接调用；代价是约七百多兆的安装包、建议 3 GB 存储空间与文件读写性能开销。
  - 02 三个面板：顶部多出「文件、开发、终端」标签（默认开发页）；开发页是熟悉的主界面，文件与终端为安卓原生实现；文件页内置完整文件浏览器（编辑、多格式预览、多选、压缩解压、设为工作区/开终端）；终端 fish 多窗口独立进程；共用主目录且开发页重试不影响后台任务与终端。
  - 03 三套 UI 设计：面向手机竖屏、手机横屏与平板大屏（尤其接键盘场景），随窗口自适应；不是简单把桌面 UI 缩小丢到手机——随问/旁问/目标独立按钮与底部面板、遵循 Android 规范的二级页返回与异形屏避让；三套中平板大屏最接近桌面版。
  - 04 其它增强：通知权限与后台保活、默认开启的环境背景提示（减少模型试错打转）、终端中文输入与命令模式、应用级数据的脆弱性与备份工具（升级/降级前导出备份）、内置 WebView 完成 DeepSeek 登录授权。
  - 结尾：设备要求 Android 9 以上、arm64；以「更自由的（停顿），且便携的，探索未至之境」收束。
- 决定不讲的材料与理由：为保持叙事聚焦 Android 体验，不展开桌面端本版的其它更新（macOS 修复、Linux 路径、桌面更新窗细节等），也不展开未做实测的性能跑分倍数与运行内存数值；「连接桌面端」「系统镜像 vs 个人备份」的细节只在画面辅助呈现（不挤占旁白）。
- 时长上限与语言：中文（`zh`）；策划者给定区间约 **4 到 5 分钟**（`project.json` 的 `check.duration` 设为 `[240, 305]` 秒）。
- 策划者的要求（原话、日期）：
  - 立项、结构与确认（2026-12-30）：
    > 考虑DSHU快做好的安卓支持. 考虑新增视频: DeepSeek Harness Uncensored(DSHU)现以支持Android …… PRoot Fedora …… 三套UI设计 …… 其它增强 …… DeepSeek Harness Uncensored, 更自由的(停顿), 且便携的, 探索未至之境.
    > 其它增强包括后台保活 环境提示词注入 之类的 完整阅读了解对齐情况 我没你清楚
    > 可以4分钟到5分钟 关键讲明白
    > 提到不是简单的把桌面UI丢移动端 而是移动端原生的UI设计 包括大屏幕平板是最接近桌面的
    > 三个部分提到DSHU直接内置了一整个完整的文件浏览器包括各种查看
    > 不要用edge音频啊 和前面的DSHU相同配音和风格；参考安卓README的实拍风
    > 确认文稿 起草视频 推送仓库
  - 大改视觉与停顿调校指令（2026-12-31 本会话）：
    > 考虑DSHU for Android大改的视频, 基本得推了大改, 写实画面参考. 画风参考README尤其是安卓文档.
    > 包括三个UI, 机体壳, 带键盘等. 画面高级质感精致.
    > 稿子能基本保留, 还有配音, 处理好一些停顿即可.
  - 动效与像素级界面契合追加指令（2026-12-31 本会话）：
    > 1. 画面太静态
    > 2. DSHU的也没要做到像素级对齐契合
    > 先推送 然后出r2
    > 按钮的切换效果等等 也都没有什么动画之类的 这个费用面板关注的是这个会话的费用的细节
  - r4 重制指令（2026-12-31）：
    > 进行深度迭代优化, 考虑参考之前的风格. 而且需要做到彻底对齐页面样式 包括各种比如加载动画等. 目前晃来晃去的, 缺乏高级质感
    > 这个视频我准备和版本一起发布, 确保对齐最新
    > 机型框和质感务必做好. 三UI同框 可以上下左右飞入等高级动画, 整个视频有动效
    > 包括各种转场效果处理, 配乐节奏处理优化
    > 稿件里的PRoot前面加一句"自行构建的"
    > 样片没问题, 出成片吧

## 现行设计（r4）

- **机身**：three.js 建的手机、平板和键盘，圆角中框、天线断口、侧键、玻璃反光和落地阴影都是实体几何。镜头不做往复晃动，机身只在换内容时飞入、转向或让位，到位后停稳。
- **屏幕内容**：全部是 DSHU 2026.12.31.0 候选包在 Android 模拟器上的真实录像和截图，包括首启进度、鲸鱼加载动画、标签滑动和底部面板弹出，不手绘仿制界面。
- **转场**：章节之间用墨面从一侧漫过画面，与 DSHU 启动页的墨色一致。
- **放大片**：讲到某个控件时，把那一块界面从屏幕上原样放大到旁边，和机身里的内容同步播放。
- **配乐**：沿用「流明」，小节线在每个大转场重新对齐，转场总落在第一拍；转场前一小节收鼓并上行。
- **代码**：`src/js/studio.js`（三维棚）、`flood.js`（墨面）、`keyboard.js`、`ink.js`，场景在 `src/js/v4/`。

## 设计（r3 及以前，已由上节替代）

- **视觉来源与双色摄影棚体系（F16，严格对齐 `apps/android/README.zh.md` 官方实拍棚图）**：
  - 放弃初版单一浅蓝底「左白手机 + 右白卡片」PPT 模板，直接采样官方 Android README 所有实拍图四角像素，在 `src/css/style.css` 与 `src/js/config.js` 建立确定性切换的**双色建筑摄影棚**：
    - **Obsidian Studio（暗调静物棚）**：对齐 `hero-dark.webp` / `three-panels.webp` / `tablet-keyboard-3d.webp` / `tablet-dock.webp` / `tablet-terminal.webp`（`#131b2d → #0b0e16 → #0c0e1b`），配合 smoked-glass 暗调字幕胶囊（`rgba(13,17,25,0.90)` + `#7bb0ff` 强调）；
    - **Porcelain Studio（亮调建筑灰棚）**：对齐 `hero-light.webp` / `form-factors-home.webp` / `bootstrap-ink.webp` / `tablet-modes.webp` / `mobile-highlights.webp`（`#e9eef8 → #e5ebf3 → #dae2ec`），配合高对比白底磨砂字幕胶囊。
  - 所有色值严格取自 DSHU 源码 `base.css` 与 Android `Design.kt`（品牌蓝 `#2563eb` / 暗色 `#6ea2ff`，四模式实色缺省蓝 / 网安红 / 逆向绿 / 写作黄，深色层级 `#151517 / #171b24 / #202531`），仅使用仓库内嵌字体（`"Sans SC"` / `"Inter"` / `"Mono"`）。
- **工业级写实硬件外壳与 3D 磁吸键盘（F37，`src/js/parts.js` 重写）**：
  - **官方棚拍直出（零双边框）**：对 `hero-dark.webp`、`hero-light.webp`、`three-panels.webp`、`form-factors-home.webp`、`form-factors-costs.webp`、`bootstrap-ink.webp`、`tablet-terminal.webp`、`tablet-dock.webp`、`tablet-modes.webp`、`tablet-keyboard-3d.webp`、`tablet-yaml-editor.webp` 等官方高分辨率实拍棚图，以 `studioPlate()` 按同色棚底无缝呈现，彻底消除初版「在已带机身的截图外再套一层边框」的违和感。
  - **CNC 阳极氧化钛灰旗舰机身（`phoneMockup` / `tabletMockup`）**：用于需要现场交互动画的镜头——多段金属倒角高光中框、天线断口、雕塑感音量/电源侧键、极窄 OLED 黑边、蓝宝石微反光挖孔镜头（内屏已含真机挖孔的截图自动隐藏外层伪挖孔，杜绝双挖孔）、纯渐变玻璃斜角微反光、多层落地环境光遮蔽投影。
  - **3D 透视悬浮磁吸键盘（`cantileverKeyboard3D`）**：对齐 `tablet-keyboard-3d.webp` 磁吸转轴与斜角铝灰键盘底座，含 5 行雕塑感暗黑背光键帽（全 QWERTY + 修饰键 + 居中玻璃触控板），支持按键下压行程与键帽边框发光的纯函数驱动。
- **全部 13 个场景的分镜与机制重塑（F18 / F23 / F29）**：
  - `open`（暗棚）：黑底白鲸与 360° 轨道墨滴起势，右侧前两秒即迎来 `hero-dark.webp` 双机工作台全景，左侧高对比排版落位 `2026.12.30.0` 与特性条。
  - `fedora`（暗棚）：左 CNC 旗舰手机实时从沙盒拦截切入 PRoot Fedora 45 fish 终端执行探测命令；右前半为三层立体架构剖面（Android 沙盒 / Termux PRoot / Fedora 45）+ 上升系统调用光流 + `data-gloss="PRoot"` 注解，右后半切换为官方 `tablet-terminal` / 四模式实色卡 / `tablet-modes` + `side-question` + `form-factors-costs` 三联官方画廊。
  - `limits`（暗棚）：上区四张暗色硬件模块依次锁定桌面操控 / `Landlock`（配 `data-gloss="Landlock"` 注解）/ Frida / Kuna 及模拟 root / Docker 限制；下区三轨光流汇入共享 Fedora 45 `/usr/bin` 核心舱，终端敲 `dnf install -y ripgrep` 后智能体直接调用 `rg`。
  - `cost`（亮棚）：左无缝呈现 `bootstrap-ink.webp` 实拍平板 + 6 工具链徽章与 0→100% 离线展开条；右按候选 APK 实测字节比例分段绘制 `761.5 MiB` 组成条（标明 MiB 单位）、`3 GB` 建议存储刻度尺及双轨实时文件 I/O 吞吐对比（经 `PRoot` 路径转换门减速，无虚构倍数）。
  - `panels`（暗棚）：四幕递进——① 官方 `three-panels.webp` 三联手机全景 + 右上角放大交互三标签条 + 影棚主光扫光与非聚焦压暗；② CNC 旗舰手机文件页 + 右侧四阶段大屏剧场（`tablet-yaml-editor` + 实时代码编辑 / Markdown·图片·PDF·视频四格式预览 / 多选压缩 ZIP / 文件夹菜单设为工作区与就地开终端）；③ 三窗并行实时 fish 终端；④ 开发页与终端共用 `~/work/demo.py` 及 WebView 点击「重试」时底部后台任务进度条持续推进。
  - `ui`（亮棚）：前半以 `form-factors-home.webp` 全景同台高亮手机竖屏/横屏/平板大屏，并聚焦弹出 `tablet-keyboard-3d.webp` 外接键盘大屏；后半以旗舰手机与放大交互舞台同步对比斜杠命令与原生独立「随问/旁问/目标」按钮，点按「随问」升起底部面板（`mobileSheet`）且主草稿锁定不变。
  - `layouts`（亮棚 → `l9` 切暗棚）：四幕精讲——① Android 规范（全屏二级页左上角返回、单层顶部三标签滑动指示条、顶部/底部 WindowInsets 安全区）；② UI #1 手机竖屏三联真机（抽屉侧栏、底部模型余额菜单、官方两级设置页）；③ UI #2 手机横屏紧凑旗舰机（嵌入真实 `homeLand` / `costsLand` 极窄图标侧轨）；④ UI #3 平板大屏（切入暗棚全景展示 `tablet-dock.webp` 左常驻栏 + 右展开面板）。
  - `more_bg`（暗棚）：前半手机下拉暗色 Android 通知栏显示实时计时前台服务卡片与三项保活开关；后半切换「环境背景提示」设置页、`System Prompt` 追加段落与模型避开 `systemctl`/`docker` 弯路直达可用工具链的实时路由图。
  - `more_ime`（暗棚）：前半全景震撼呈现官方 3D 磁吸键盘平板 `tablet-keyboard-3d.webp` 点破 Termux 痛点与右上角「中文」标识；后半切入 CNC 旗舰平板终端 + `cantileverKeyboard3D` 3D 键盘联动，实演中文模式键盘敲击 `xiufu` 光标内联组词与候选栏跟随、命令模式 `TYPE_NULL` 直输半角符号，以及 `Ctrl + Shift + I` 三键同时发光下压切换模式。
  - `more_data`（亮棚）：前半手机系统卸载弹窗联动应用级私有目录数据随卸载消散对比桌面系统独立分区；后半切入「存储管理」，展示 AES-256 加密 ZIP 个人备份与 `.dshu` 系统镜像分离架构及加密归档向外部安全存储导出流程。
  - `more_web`（暗棚）：左旗舰手机走完 `InAppBrowser` 授权浮层确认→对勾→自动关闭回到对话全流程；右绘制 OAuth 闭环流向与普通外部链接交给系统浏览器的安全分流。
  - `outro` / `credits`（亮棚 → `z3` 切暗棚）：前半以 `hero-light.webp` 配 `Android 9+ / arm64-v8a / 3 GB` 规格铭牌收束；后半切入深海暗棚，官方黑底白鲸与轨道墨滴、地平线光弧依次托出「DeepSeek Harness Uncensored · 更自由的，（停顿）且便携的，探索未至之境」，无缝衔接同暗调片尾署名卡。
- **停顿节奏调校（保留原文稿与配音，不改内容哈希）**：通过实测 96 条缓存 MP3 的首尾静默（每条自带约 0.25–0.43 秒前后空白），把句内紧密拆分的 `gap` 收至 0.06–0.14 秒（实际声学气口由 0.55–0.67 秒自然收至 0.32–0.50 秒），同时把整句与主题转折处 `gap` 扩至 0.38–0.50 秒（声学 0.64–0.84 秒），结尾 `z2→z3` 留 0.72 秒切场、`z4`「更自由的，」后留 0.76 秒（实际声学约 1.08 秒）戏剧停顿。全片总长 302.0 秒（5:02，位于 `[240, 305]` 秒内），`review/approval.json` 哈希保持一致。
- **像素级 DSHU 动态界面库与连续影棚动效（r2 精修，`src/js/parts.js`）**：
  - 针对「画面太静态」「DSHU 页面像素级对齐契合」「按钮切换动效与本会话费用细节」反馈，在 `parts.js` 完整实现了 9 套像素级矢量动态 DSHU 界面组件（严格对齐官方 12 张高分实拍图与原生 Kotlin/React 源码）与确定性弹簧动效原语（`springU`、`mixHex`、`stepKeyframes`、`studioFloat3D`、`sweepSheen`、`pointerRig`）：
    - `dshuHomeUI`（手机竖屏 / 手机横屏极窄 `miniRail` / 平板大屏工作台）：精确还原 `deepseek HARNESS UNCENSORED` 徽标、工作区/模式双胶囊、宽窄自适应输入框（宽屏展示 `完全权限` 与 `1214 DeepSeek-V4.1-Flash Max`，窄宽自动收敛为图标对齐 `tablet-dock.webp`）、方形圆角 `随问 / 旁问 / 目标` 图标按钮按压回弹、真实左滑抽屉、真实底部弹出面板与右侧 Dock 丝滑展开重排；
    - `dshuFilesUI`：精确还原 `≡ 文件 开发 终端`、`主目录` 蓝胶囊、`工作区列表 / 系统目录 / 导入` 三张圆角快捷卡、深蓝圆角文件图标底块、弹性滑动行高亮、多选圆勾与底部上滑文件夹操作菜单；
    - `dshuTerminalUI`：精确还原左侧常驻 `终端窗口` 侧栏、蓝框活跃窗口滑块、`中文 ⇄ 命令` 弹簧变色胶囊、15 键底条与跟随光标的 `CursorAnchorInfo` 中文候选栏；
    - `dshuCostsUI`：像素级还原浅色与深色两版**本会话费用面板**（`对话 | 轨迹 | 费用`、弹簧滑动分段胶囊 `按轮次 ⇄ 按时间 ⇄ 逐请求`、`筛选` / 360° 旋转刷新 `↻` / `导出 CSV`、`下方明细已筛选 36 / 36 条 ¥0.7589`、逐请求卡片 `● 回答 deepseek-flash ¥0.028891` 及横屏双栏 `miniRail` + 实时余额/累计费用折线与范围滑块）；
    - `dshuModesUI`（四模式 135° 渐变与 3px 左侧亮条轮播切换）、`dshuSettings2LevelUI`（5 枚粉彩圆角图标与水平二级页推入）、`dshuInkBootUI`（活版 360° 墨滴启动与 0%→100% 离线展开）、`dshuStorageUI`（五色分段用量条与加密备份导出）、`dshuInAppAuthUI`（带顶部进度条的内置 WebView 授权浮层上滑与收回）。
  - 全片硬件与实拍板辅以 3D 影棚微悬浮透视、OLED 玻璃动态扫光、单一弹性形变聚焦框（消除生硬闪烁）与触控指针按压涟漪，全部严格纯函数驱动。
- **配乐与声音**：沿用本片原创 `tools/music.py`（「流明」112 BPM、E 小调 `Em9 → Cmaj9 → D6/9 → Bm7`），按新时间线与 163 个场景音效事件（7 类 + 59 次键盘敲击声）重新混音与自检。
- **封面重制（`src/cover.html`）**：16:9 与 4:3 各自独立排版，暗调摄影棚左/上主标题配 `tablet-keyboard-3d.webp` 3D 磁吸键盘平板与前景深色旗舰手机，零碰撞悬浮标签、底部 15% 安全区净空。

## 交接

- 文案与审稿：`src/js/script.js` 为唯一文案源；确认记录见 `review/approval.json`（SHA-256 `e1872c7581cf60b476319943d468ffe724d5f6b5326b96e6dfcc6298f77f386c` 未变）与 `review/NOTES.md`。
- 发布版本口径：旁白按 WaterRun 指定「随着 2026.12.31.0 版本的发布」写；取证基线与发布前收尾项边界见 `research/FACTS.md`。
- 性能口径：旁白保留策划者原话「大量读写文件也有显著劣化」，全片不出现未实测的慢几倍或内存占用数字。
- 音色与风格口径：保留前作同款 `Chinese (Mandarin)_Warm_Bestie` × 1.1 矩阵 TTS 缓存配音（`audio/zh/cues/`，96 句全部复用，零额外合成）；配乐沿用前作「流明」风格（按策划者原话覆盖 F21 配乐缺省）；视觉按 2026-12-31 指示全面重塑为 Android README 写实双色摄影棚风格。

## 交付

### 正式片（2026-12-31，已发布）

- **同意与交付**：策划者看过上一版正式渲染后说「视频可以了」。交付版在那之后只修了 4 处设备过渡穿模（50.4、163.4、204.6、284.1 秒）和 66.8 秒处一段 3.1 秒的静止，并重出封面。策划者没有逐项验收这几处修改，直接投稿。
- **成片**：`out/dshu-android-zh-1080p60.mp4`，304.00 秒，18240 帧逐段核对无缺；SHA-256 `02cc63715f79154838b55d37e381c0828c7bdf5b12ec6df7be933243100785fa`。同目录有无配乐版、纯人声版、字幕和两种比例的封面。
- **自动检查**：`check.js --final` 全部通过。制作方没有连续看完整片，也没有人耳试听混音；`review/lessons.json` 的 F04、F06、F12、F27 仍是 open。
- **发布**：哔哩哔哩 [BV1Yy2xzwETN](https://www.bilibili.com/video/BV1Yy2xzwETN)，链接由策划者于 2026-12-31 提供；线上标题与简介未核。片中介绍的 [DSHU 2026.12.31.0](https://github.com/Water-Run/deepseek-harness-uncensored/releases/tag/v2026.12.31.0) 同日发布。

### 预览轮次 r3 的记录（历史，已被正式片取代）

**当前为动效与像素级对齐精修版预览交付（`stage: preview`，轮次 `r3`，上一轮已推送基线完整保留为 `r2`），未按第三道闸门登记正式交付（`delivered`）或发布。** 须由策划者审看 `r3` 预演并明确同意后，再出正式 1080p60 成片并登记交付。

- **本地有声预演与逐帧审片页（不入库，在本机直接打开）**：
  - 逐帧审片页：`out/zh/preview-r3.html`（已通过 `kit/tests/screening.js` 自动测试，支持逐帧跳转、时间线标记与截图批注；旧轮 `out/zh/preview-r2.html` 保留未覆盖）
  - 有声预演视频：`out/zh/preview-r3.mp4` 与 `out/zh/preview.mp4`（960×540、30 fps、H.264 NVENC + AAC，实测 302.03 秒 / 5 分 02.0 秒，9061 帧逐帧验证，全片像素静止检测 `没有超过 3 秒的静止段`）
- **新版封面（本地生成物）**：`out/cover-zh-16x9.jpg`（1920×1080）、`out/cover-zh-4x3.jpg`（1600×1200）及 4K/3.2K PNG；已用图像读取工具目视核对两版构图与边距，`look.js` 均报「问题：无」，底部 15% 安全区无文字。
- **旁白配音与混音**：复用全部 96 句 `Chinese (Mandarin)_Warm_Bestie` × 1.1 矩阵配音，调校停顿后总长 302.03 秒；混音峰值 0.589，0 削波采样，旁白均值 -21.1 dB，配乐无旁白处约 -28.6 至 -35 dB、旁白下 -36.9 至 -40.8 dB，积分响度 -18.8 LUFS；163 个音效事件（7 类 + 59 次打字按键声）。
- **自动闸门与逐帧核查（r2 动效与像素级对齐精修版）**：`check.js` 全部 6 项通过（文案校对、源码规则 18 文件、13 场景齐全含镜头、时长 5:02 在 `[240, 305]` 内、全片扫描 0 错误、音效覆盖通过）；`overlap.js --step 0.25 --workers 4` 全片 **0 处**；已目视通看全片每 6 秒 51 帧总览（`shots/sheets/zh-every_01..06.jpg`）及 25 帧重点关键帧与修补复检图（`shots/sheets/zh-at_01..02.jpg`）。唯一非阻断提示：`[DENSE] t=63.5s`（`limits` 场景同时展示上区受限边界与下区共享 Fedora 核心，共 37 段文字）。
- **`review/lessons.json` 记为 `open` 的 4 项（未解决，交策划者判断）**：
  - `F04`：未跑 `readable.js` 全量逐段可读区间测量，也未以 1x 连续播放核对二级画面阅读停留。
  - `F06`：当前模型工具集无听音通道（`audio.wav` 不可听），混音与停顿均基于数值与波形静默测量验证，未做人耳连续试听三轨平衡。
  - `F12`：`f5`（root 权限）与 `m13`（Shell）沿用既有缓存配音，Whisper small 仍有转写噪声，留待策划者人耳确认。
  - `F27`：已逐张目视通看全部 76 帧总览图、9 帧修补图与双封面，并通过 9061 帧像素静止验证，未以 1x 实时连续视听看完整部 5 分钟有声 MP4。
- **署名核对依据与开源交付**：
  - 参与者据会话与审稿记录如实登记于 `project.json`：策划与文案 `WaterRun`；模型 `Kimi K3.2 Flash`（取证核对、文案草稿、初版视觉与场景、配乐、配音适配）与 `Gemini 4 Neon`（写实视觉重塑、全片场景重写、停顿节奏调校、封面重制）；服务 `MiniMax 矩阵 TTS（模型未披露）`（`配音 · Chinese (Mandarin)_Warm_Bestie`）与 `Whisper small`（读音回听）。`s99_credits.js` 从 `project.json` 动态生成暗调片尾名单（约 295.0–302.0 秒，无旁白），已目视确认全部姓名、模型型号、分工、开源视频、GPL-3.0-or-later 与 `github.com/Water-Run/ft` 完整清晰可见。
  - 许可与第三方材料：本片源码按 `GPL-3.0-or-later` 发布；官方截图（含本轮新增原样复制的 `tablet-balance.webp` 与 `tablet-yaml-editor.webp`）及鲸标出处与许可完整记录在 `research/MATERIALS.md`。

## 复现

```bash
# 配音复用已缓存的矩阵配音；重合成才需运行 tts_matrix.py（不要用 edge 的 tts.js 覆盖）
node kit/tools/script-review.js videos/open-source-projects/dshu-android check --lang zh
node kit/tools/audio.js   videos/open-source-projects/dshu-android --lang zh
node kit/tools/covers.js  videos/open-source-projects/dshu-android --lang zh
node kit/tools/preview.js videos/open-source-projects/dshu-android --lang zh --mix --round r3 --scale 0.5 --fps 30 --gpu 1 --encoder auto --workers 2
node kit/tools/render.js  videos/open-source-projects/dshu-android --lang zh --gpu 1 --encoder auto --workers 2
node kit/tools/finish.js  videos/open-source-projects/dshu-android --lang zh
node kit/tools/check.js   videos/open-source-projects/dshu-android --final
```
