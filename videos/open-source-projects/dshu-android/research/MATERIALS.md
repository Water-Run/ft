# 讲解对象的材料

本文件只记录 DSHU / DSHU for Android 的官方视觉材料、原生设计 token、图标来源、许可与素材现状，不写配色方案、版式指令或画面使用方法（见仓库 `docs/guides/research.md` 第 18 行与 F16 约束）。所有材料的取得日期均为 **2026-12-30**（Asia/Shanghai）。

**统一来源与版本：** DSHU 仓库（`https://github.com/Water-Run/deepseek-harness-uncensored`），取证时 HEAD 为 `60d34982652a8b31b15b7a77c2331136bf5af01b`，工作区存在另一会话的未提交改动（其中 `base.css` 的改动仅新增运动曲线/时长变量，下列颜色 token 与 HEAD 一致）。下文未写盘符的路径均相对 DSHU 仓库根目录；`src/media/` 指本片目录下的 `src/media/`。所有图片与 SVG 均用二进制直接复制，未转码、未缩放、未改色，复制后 SHA-256 与原文件一致。

## 品牌、标志与许可约束

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| 官方矢量主图标（已复制） | `src/media/icon.svg`（1024×1024，`viewBox="0 0 1024 1024"`，3,898 字节，SHA-256 `910fc6c321e17f888530ea1a10ef76d09445e78e7a7f1e60bf00aea39efc6da3`）。深底圆角方形底板：矩形 `x=32,y=32,width=960,height=960,rx=224`；背景线性渐变 `#1c202b`（0%）→ `#080a0f`（100%）；底板描边 `#303644`、`stroke-width=2`；鲸鱼轮廓填充 `#fff`（transform `translate(157 261) scale(32.5)`） | `apps/desktop/resources/icon.svg:1-5`（文件存在，已直接复制并覆盖 `src/media/icon.svg`）；`apps/android/README.zh.md:3` 也以该 SVG 作为 Android 文档标志 | 从 DSHU 仓库原样复制，2026-12-30 |
| 标志图形与鲸鱼轮廓来源 | DSHU 图标由鲸鱼轮廓改为黑底；鲸鱼轮廓和上游 DeepSeek Harness 来自 DeepSeek，上游代码及鲸鱼轮廓对应许可文件 `LICENSES/deepseek-harness-MIT.txt`（MIT，Copyright (c) 2026 DeepSeek）。Android 安装包内 Manifest 图标 `@drawable/dshu` 在生成资源中为 PNG（`apps/android/generated/common/res/drawable-nodpi/dshu.png`） | 根 `README.md:398`；`LICENSES/deepseek-harness-MIT.txt:1-12`；`apps/android/app/src/main/AndroidManifest.xml:21`；构建产物目录中的 `dshu.png` | 阅读仓库文件，2026-12-30 |
| 图标 / 代码许可口径 | **合并后的 Android 应用整体按 `GPL-3.0-only` 分发**，DSHU 其余部分保留 `GPL-3.0-or-later`；第三方组件各自保留原许可。因此官方截图与仓库自有代码/设计改动在仓库许可体系下记录；上游鲸鱼轮廓的原始权利另有上述 MIT 许可文本。`apps/android/NOTICES.md` 还列出：Termux 终端组件 `GPL-3.0-only`（上游部分 Apache-2.0 例外），Material Files 改编逻辑与 Android 原生 drawable 图标 `GPL-3.0-or-later`，Sora editor `LGPL-2.1-or-later`，Markwon / Coil / Zip4j / AndroidX / Kotlin `Apache-2.0`，Shiki grammars `MIT` 及各自语法声明 | `apps/android/NOTICES.md:3-20`；`apps/android/README.zh.md:195`；根 `README.md:388,398,408`；`product.json:20` | 阅读官方许可与第三方声明原文，2026-12-30 |
| 品牌命名与商标约束 | 品牌规范说明「DeepSeek Harness」是深度求索公司的注册商标；建议社区关联项目使用缩写「DSH」，避免未经授权把完整「DeepSeek Harness」用于项目命名，避免让用户产生官方背书、合作或授权等误解。本片讲述的对象本身名为 **DeepSeek Harness Uncensored（DSHU）**，其官方口号为 **「更自由的探索未至之境」** | `BRAND_GUIDELINES.zh.md:5-10`；根 `README.md:7,29` | 阅读 `BRAND_GUIDELINES.zh.md` 与 README，2026-12-30 |
| 前端产品图标 SVG 机制 | Web 端共享图标组件 `packages/client/ui-primitives/src/client/icons/index.tsx` 渲染内联 `<svg>`，通过 `<use href="#dsw-icon-...">` 引用由 `ui-theme` 维护的 SVG symbol 精灵图，继承 `currentColor` 与 CSS 变量；组件文件本身无独立第三方许可头，属于仓库 GPL 代码体系（根项目 `GPL-3.0-or-later`）。注意 Android 原生面板 drawable 图标另有 Material Files 来源（见上行 `NOTICES.md:12`） | `packages/client/ui-primitives/src/client/icons/index.tsx:1-24`；`THIRD_PARTY_NOTICES.md:6`；`apps/android/NOTICES.md:12` | 阅读源码与声明文件，2026-12-30 |
| 四模式官方色签 SVG（未复制到 src/media，直接读取来源） | `docs/assets/dshu/swatch-default.svg`、`swatch-security.svg`、`swatch-reverse.svg`、`swatch-writing.svg`：118×26，圆角 `rx=13` 胶囊，左侧白色半透明圆点，文字分别为「蓝 #2563EB」「红 #DC2626」「绿 #15803D」「黄 #A16207」，文字色 `#fff` / 90% 白，字体为 `Segoe UI,Microsoft YaHei,PingFang SC,sans-serif` 与 `Consolas,Menlo,monospace` | 根 `README.md:44-49`；四个 `docs/assets/dshu/swatch-*.svg` 原文 | 直接读取 SVG 文本，2026-12-30 |

## 官方色值

### Web 前端主题变量（`packages/client/ui-theme/src/styles/base.css`、`design-platform.css`、`mode-accent.css`）

以下 `base.css` 行号对当前工作区与 HEAD 的颜色部分一致（`git diff` 已核实未提交改动只在第 65 行后插入运动 token）。

| 材料 | 精确值（浅色 / 深色） | 出处（文件与行号） | 取得方式与日期 |
|---|---|---|---|
| 品牌主蓝与墨色 | `--dsw-brand-blue: #2563eb`，`--dsw-brand-blue-ink: #ffffff` | `packages/client/ui-theme/src/styles/base.css:22-23` | 读取 CSS 原文，2026-12-30 |
| 品牌辅助色（状态/强调体系） | 品牌黄 `--dsw-brand-yellow: #f2b200`（墨色 `--dsw-brand-yellow-ink: #101318`）；品牌红 `--dsw-brand-red: #dc2626`（墨色 `#ffffff`）；品牌绿 `--dsw-brand-green: #15803d`（墨色 `#ffffff`）。注意品牌黄 `#f2b200` 与写作模式强调色 `#a16207` 是两个不同变量 | `base.css:24-29` | 读取 CSS 原文，2026-12-30 |
| 四模式主强调色（浅色 / 深色） | 缺省 standard：`#2563eb` / `#6ea2ff`；网安 security：`#dc2626` / `#f87171`；逆向 reverse：`#15803d` / `#4ade80`；写作 writing：`#a16207` / `#facc15` | `base.css:32-45`；根 `README.md:46-49` 与 swatch SVG 也给出浅色四色（`#2563EB`、`#DC2626`、`#15803D`、`#A16207`） | 读取 CSS 与 README 双重核对，2026-12-30 |
| 四模式按压/悬停深色（浅色 / 深色） | standard press：`#1d4ed8` / `#3b82f6`；security press：`#b91c1c` / `#ef4444`；reverse press：`#166534` / `#16a34a`；writing press：`#854d0e` / `#ca8a04` | `base.css:34-47`；`mode-accent.css:40-74` 将各模式 `--dsh-mode-fill` 绑定到对应 accent、`--dsh-mode-fill-hover` 绑定到 press | 读取 CSS 原文，2026-12-30 |
| 中性模式色与标签白 | `--dsw-mode-neutral-fill: #4b5563`，`--dsw-mode-label-ink: #ffffff` | `base.css:52-53` | 读取 CSS 原文，2026-12-30 |
| Web 背景层（浅色 / 深色，经 alias 映射） | `bg-base`：`#ffffff` / `#151517`（`rgb(21,21,23)`）；`bg-layer-1`：`#ffffff` / `#232324`（`rgb(35,35,36)`）；`bg-layer-2`：`#ffffff` / `#2c2c2e`（`rgb(44,44,46)`） | `design-platform.css:177,182-183,353,358-359` 映射至 `neutral-bluish-00 / 950 / 875 / 850`，对应 RGB 定义见 `design-platform.css:56,77,74,73` | 逐条展开 CSS 变量与 RGB 值并换算十六进制核对，2026-12-30 |
| Web 文字色（浅色 / 深色） | 主文字 `label-primary`：`#0f1115`（`neutral-bluish-1000 = rgb(15,17,21)`）/ `#f9fafb`（`neutral-bluish-50 = rgb(249,250,251)`）；次文字 `label-secondary`：`#61666b`（`rgb(97,102,107)`）/ `#cfd3d6`（`rgb(207,211,214)`） | `design-platform.css:262-263,438-439`；RGB 原文见 `design-platform.css:57,65,69,61` | 读取并换算 CSS 变量，2026-12-30 |
| Web 边框色（浅色 / 深色） | `border-l1`：`rgba(0,0,0,0.04)` / `rgba(255,255,255,0.06)`；`border-l2`：`rgba(0,0,0,0.1)` / `rgba(255,255,255,0.12)`；`border-l3`：`rgba(0,0,0,0.12)` / `rgba(255,255,255,0.16)`；`border-l4`：`rgba(0,0,0,0.16)` / `rgba(255,255,255,0.2)`。设置卡片填充 `settings-card-fill` 绑定 `bg-layer-2`，描边 `settings-card-stroke` 绑定 `border-l4` | `design-platform.css:198-202,374-378`；`base.css:92-93` | 读取 CSS 原文，2026-12-30 |
| Web 品牌面板渐变与描边 | 品牌面板文字 `#ffffff`（`neutral-bluish-00`），描边 `#353638`（`rgb(53,54,56)`），面板起止色 `#1b1b1c`（`rgb(27,27,28)`）→ `#0f1115`（`rgb(15,17,21)`） | `base.css:8-11`；`design-platform.css:72,75,57` | 读取并展开 CSS 变量，2026-12-30 |
| 欢迎页渐变背景原色 | 夜间：多层 radial/linear 渐变，原色 `#090a0c`、`#0a0b0e`、`#101114`、`#2a2d32`、`#17191e`、`#0d0f11`、`#070809`、`#15171a`、`#2a2c30`、`#121316`；白天：`#ffffff`、`#f4f5f6`、`#e1e3e5`、`#d6d9dc`、`#e5e7e9`、`#d3d6d9`；欢迎页主按钮 `#f6f6f7`、文字 `#101114` | `packages/client/ui-theme/src/styles/onboarding.css:3-16` | 读取 CSS 原文，2026-12-30 |

### Android 原生面板调色板（Kotlin `Palette` 与 XML 主题）

| 材料 | 精确值（浅色 / 深色） | 出处（文件与行号） | 取得方式与日期 |
|---|---|---|---|
| 原生 `Palette` 基础色 | `paper` `#FFFFFF` / `#151517`；`surface` `#F5F6F7` / `#232324`；`hairline`（分隔线）`#E1E5EE` / `#353638`；主文字 `ink` `#0F1115` / `#FFFFFF`；次文字 `minor` `#61666B` / `#979DA6`；错误 `error` `#B91C1C` / `#FCA5A5` | `apps/android/app/src/main/java/com/dshuai/Design.kt:64-70`（注释说明镜像 `ui-theme/base.css`） | 读取 Kotlin 源码，2026-12-30 |
| 原生 `Palette` 模式色 | security `#DC2626` / `#F87171`；reverse `#15803D` / `#4ADE80`；writing `#A16207` / `#FACC15`；默认 standard `#2563EB` / `#6EA2FF`；强调色上的文字 `onAccent` 浅色为 `#FFFFFF`、深色为 `#0F1115`；选中底色 `selected` 为 paper 混合 accent（浅色比例 0.09、深色比例 0.18） | `Design.kt:71-82` | 读取 Kotlin 源码，2026-12-30 |
| 原生状态辅助色 | `warning` `#D97706` / `#FBBF24`；`warningBg` `#FEF3C7` / `#3A2B12`；`errorBg` `#FEE2E2` / `#3B1B1F`；`success` `#16A34A` / `#4ADE80` | `Design.kt:77-80` | 读取 Kotlin 源码，2026-12-30 |
| Android 窗口、状态栏、弹窗与菜单 XML 色 | AppTheme 背景/状态栏/导航栏均 `#FFFFFF`、强调 `#2563EB`、`fontFamily` = `sans`；DialogLight 背景 `#FFFFFF`、强调 `#2563EB`，DialogDark 背景 `#232324`、强调 `#6EA2FF`；PanelDark 浮层背景 `#2C2C2E`、强调 `#6EA2FF`；亮色面板浮层背景 `#FFFFFF` | `apps/android/app/src/main/res/values/styles.xml:2-31` | 读取 XML 原文，2026-12-30 |
| 原生点击波纹色 | `round()` 设置背景为 `RippleDrawable`，波纹颜色常量 `0x305981CA` | `apps/android/app/src/main/java/com/dshuai/Design.kt:100-108` | 读取 Kotlin 源码，2026-12-30 |

## 字体栈

| 材料 | 值或字体栈 | 出处 | 取得方式与日期 |
|---|---|---|---|
| Web 正文字体栈 | `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif` | `packages/client/ui-theme/src/styles/base.css:54-55` | 读取 CSS 原文，2026-12-30 |
| Web 品牌字体栈 | `'Montserrat'` + 上述正文默认字体栈（`--dsw-font-family-brand`） | `base.css:57` | 读取 CSS 原文，2026-12-30 |
| Web 等宽代码字体栈 | `'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei'` | `base.css:58-59` | 读取 CSS 原文，2026-12-30 |
| Web 正文字号与行高基准 | 默认内容字号 `14px`，基础行高 `24px`；Markdown H1 `21px / 30px`、字重 700；H2 `19px / 28px`、字重 700；H3 `18px / 26px`、字重 700；代码默认字号变量基准 `11px`（`--dsh-code-font-size` 默认 11px） | `packages/client/ui-theme/src/styles/gradient-shadow-text.css:57-90` | 读取 CSS 原文，2026-12-30 |
| Android 原生字体 | XML 主题为 `sans`；普通标签默认字号 14f（sp），按钮最小触控尺寸 44dp；代码编辑器字体 `Typeface.MONOSPACE`、字号 14f、行号开启；二进制/纯文本查看器同样用 `Typeface.MONOSPACE` | `apps/android/app/src/main/res/values/styles.xml:3,15,21`；`Design.kt:113-127`；`CodeView.kt:60-62`；`Viewer.kt:200-204` | 读取 Kotlin/XML 源码，2026-12-30 |
| 终端字体基准 | 默认 `14` sp，可调范围 `8`–`26` sp（`TERMINAL_MIN_FONT_SP` / `MAX` / `DEFAULT`） | `apps/android/app/src/main/java/com/dshuai/TerminalInput.kt:93-95` | 读取 Kotlin 源码，2026-12-30 |

## 圆角、卡片边框、阴影与浮层部件

| 材料 | 精确值或参数 | 出处 | 取得方式与日期 |
|---|---|---|---|
| Web 圆角等级 | `--dsw-radius-xs: 4px`、`sm: 8px`、`md: 12px`、`lg: 16px`、`xl: 20px`、`panel: 28px` | `packages/client/ui-theme/src/styles/base.css:78-83` | 读取 CSS 原文，2026-12-30 |
| 模式设置卡片样式 | `.card`：`border: 0.5px solid var(--dsw-alias-settings-card-stroke)`（即 `border-l4`），`border-radius: var(--dsw-radius-xl)`（20px），背景为 135deg 线性渐变（5% 模式色混卡片底 → 卡片底于 72%）；左侧 3px 内嵌模式色竖条（激活时显示）；激活卡边框为 `color-mix(in srgb, 模式色 48%, border-l2)`、背景模式色占比升至 14%、`box-shadow: none`；模式卡填充映射见第 144–147 行 | `packages/client/ui-agent-preset/src/client/AgentPresetSection.module.css:122-147,154-157`；`base.css:92-93` | 读取 CSS 模块原文，2026-12-30 |
| Web 阴影与浮层发丝描边 | `--dsw-shadow-lv1: 0 2px 4px 0 rgba(0,0,0,0.05)`；`lv2: 0 4px 12px 0 rgba(0,0,0,0.02), 0 2px 8px 0 rgba(0,0,0,0.04)`；`lv3` 含 `0 0 1px rgba(0,0,0,0.2)` 与 `0 12px 32px rgba(0,0,0,0.08)`；elevation 发丝描边统一为 `0 0 0 0.5px var(--dsw-elevation-stroke-color)`（默认 `border-l4`），面板浮层阴影为 `0 3px 8px rgba(0,0,0,0.03)` 加 `0 0 16px rgba(0,0,0,0.02)`；菜单背景模糊 `blur(40px) saturate(150%)` | `packages/client/ui-theme/src/styles/gradient-shadow-text.css:5-20,31-39` | 读取 CSS 原文，2026-12-30 |
| Android 原生圆角与描边 | `View.round(fill, radius = 8, ...)` 默认圆角 8dp；若 `strokeDp > 0`，描边宽度换算为 dp 后至少 1px；原生 `DialogLight` / `DialogDark` 圆角均为 `16dp`；按钮与模式 chip 常用圆角 8–12dp（`FilesPanel.kt:467` 选中项圆角 12dp，`TerminalPanel.kt:672,689` 功能键圆角 10dp、描边 1dp） | `Design.kt:100-108`；`res/values/styles.xml:14,20`；`FilesPanel.kt:467`；`TerminalPanel.kt:672,689` | 读取 Kotlin/XML 源码，2026-12-30 |
| 移动端底部面板部件（`Modal mobileSheet`） | 圆角/位置由 `Modal.module.css` 的 `[data-mobile-sheet-modal]` 控制，底部内边距含 `max(20px, env(safe-area-inset-bottom))`，顶部带拖动把手区域（`data-sheet-drag`），支持下滑手势关闭；激活条件为粗指针且宽 ≤600px 或高 ≤480px | `packages/client/ui-primitives/src/client/Modal.tsx:61-78,104-124`；`Modal.module.css:321-338`；`useMobileSheet.ts:14,61-65` | 读取 TSX/CSS 源码，2026-12-30 |
| 独立文字动作弹窗（随问/旁问/目标） | `TextActionButton`：`variant="outline"`、`size="sm"`、可带激活态；`TextActionDialog`：4 行 `<textarea>`，带取消与主色提交按钮，Ctrl/Cmd+Enter 提交、普通 Enter 换行，`Modal` 参数为 `compactHeight mobileSheet` | `TextActionDialog.tsx:33-41,79-99` | 读取 TSX 源码，2026-12-30 |
| 移动端全屏二级页部件 | 全屏模态头部左侧为左尖括号图标按钮（`IconChevronLeftOutlineRegular size={18}`，类名 `mobileBack`），替代非全屏时的右上角 X 关闭按钮；右侧面板移动端全屏顶栏同样使用 18px 左尖括号图标 | `Modal.tsx:125-136`；`SidebarRight.tsx:393-403`；`SettingsRoot.tsx:182-200` | 读取 TSX 源码，2026-12-30 |

## 已复制到 `src/media/` 的官方图片清单

以下 19 个文件（1 个 SVG + 12 张 Android 官方截图 + 6 张仓库主 README 官方截图）全部原样复制到 `src/media/`；没有任何文件超过 3 MiB（最大的一张为 `side-question.webp`，310,246 字节），因此全部保留。SHA-256 为复制后逐字节比对值。

| 本片文件 | 尺寸（px） | 字节数 | 原仓库路径 | 原图 SHA-256（已核对一致） | 取得方式与日期 |
|---|---|---|---|---|---|
| `icon.svg` | 1024×1024（viewBox） | 3,898 | `apps/desktop/resources/icon.svg` | `910fc6c321e17f888530ea1a10ef76d09445e78e7a7f1e60bf00aea39efc6da3` | 二进制直接复制，2026-12-30 |
| `hero-dark.webp` | 2240×1290 | 61,076 | `apps/android/screens/hero-dark.webp` | `94705ada96cbbcf45b53f7d29e11051a34166e54570059a96b31edaec16d1137` | 二进制直接复制，2026-12-30 |
| `hero-light.webp` | 2240×1290 | 62,904 | `apps/android/screens/hero-light.webp` | `4bb1dc25531b75af929a3b82b0c2ed52aa7d651dd449b420e1fe584faeb8cd65` | 二进制直接复制，2026-12-30 |
| `form-factors-home.webp` | 1880×1120 | 61,202 | `apps/android/screens/form-factors-home.webp` | `bd0ee9c4aea85ff391182f8733bf9f2bfc25b1e58f401908d1c855846cc1545f` | 二进制直接复制，2026-12-30 |
| `form-factors-costs.webp` | 1880×1120 | 109,254 | `apps/android/screens/form-factors-costs.webp` | `1129e51ad095f749a2fc5f99b76473338420cfeb16d8715bff1e62779c6cd72b` | 二进制直接复制，2026-12-30 |
| `three-panels.webp` | 1760×1020 | 38,588 | `apps/android/screens/three-panels.webp` | `0c17b6b17cf0a7fdbb8e2860ddb360e87578f35734751f792da54ebd277fc624` | 二进制直接复制，2026-12-30 |
| `mobile-highlights.webp` | 1760×1020 | 83,406 | `apps/android/screens/mobile-highlights.webp` | `b8b31b7a5bbbb8d1034a9771ee51076b90e6ef07637209b2ac9191c7fda0a1c3` | 二进制直接复制，2026-12-30 |
| `tablet-keyboard-3d.webp` | 1600×900 | 100,174 | `apps/android/screens/tablet-keyboard-3d.webp` | `8ef22d6459a21fd1c834ecbe1c7d4d195f09b73a9d7c081a6fd255843c1a884f` | 二进制直接复制，2026-12-30 |
| `tablet-terminal.webp` | 1440×940 | 111,496 | `apps/android/screens/tablet-terminal.webp` | `b12b0d7e2818ba70e3a42eb4e91a23bca5bbace9a32e4676439d9c92afed744f` | 二进制直接复制，2026-12-30 |
| `tablet-dock.webp` | 1440×940 | 37,056 | `apps/android/screens/tablet-dock.webp` | `f8353e8b38f6013879669f808bda6458e98cbdd6a91020147efef36c0e62a8f5` | 二进制直接复制，2026-12-30 |
| `bootstrap-ink.webp` | 1440×940 | 18,410 | `apps/android/screens/bootstrap-ink.webp` | `b5e6a3e2ebe32be59865a1a3e846cc07386c7fdbe9fd59bb112cbfd40f9f35c1` | 二进制直接复制，2026-12-30 |
| `tablet-modes.webp` | 1440×940 | 53,048 | `apps/android/screens/tablet-modes.webp` | `341ac8c68e62607b446703baf8acac6d6aca7a6b472ba34821bdcaead3369a40` | 二进制直接复制，2026-12-30 |
| `tablet-settings.webp` | 1440×940 | 31,278 | `apps/android/screens/tablet-settings.webp` | `0ec53d94f8bcb365ffbce8f9e67781b6e38d76146c7f3fd40c39c98d104ec7e3` | 二进制直接复制，2026-12-30 |
| `tablet-balance.webp` | 1440×940 | 41,226 | `apps/android/screens/tablet-balance.webp` | `3d85ca3499c8aa22f8941c7660f638b36a867009b1917c44cbcde3e464fd3b3a` | 二进制直接复制，2026-12-31 |
| `tablet-yaml-editor.webp` | 1440×940 | 37,918 | `apps/android/screens/tablet-yaml-editor.webp` | `80fd1832dff94a2d5ff6b7dff500b4b80a19fd213ccb37df0c78f5f9f6d1ea2a` | 二进制直接复制，2026-12-31 |
| `mode-default.webp` | 2240×1460 | 226,664 | `docs/assets/dshu/mode-default.webp` | `c1c0099f974e6c151480337d7794e73014d4f47a93c3e4d7b1f945ab146db5e4` | 二进制直接复制，2026-12-30 |
| `mode-security.webp` | 2240×1460 | 202,542 | `docs/assets/dshu/mode-security.webp` | `e85defa0a8dffe1917e7fd378104ed818e6ac9071864b5a68b9cdfee4776cb88` | 二进制直接复制，2026-12-30 |
| `mode-reverse.webp` | 2240×1460 | 199,498 | `docs/assets/dshu/mode-reverse.webp` | `5ede7ce0e5e5b9d5895fd9629a93430c44385520c9e85962ace545bf222b6ba3` | 二进制直接复制，2026-12-30 |
| `mode-writing.webp` | 2240×1460 | 248,292 | `docs/assets/dshu/mode-writing.webp` | `b7c7b4789f0bad7d2ad5ecd6c1839c3fa8b82648954358611742d0df516f68c7` | 二进制直接复制，2026-12-30 |
| `side-question.webp` | 2240×1460 | 310,246 | `docs/assets/dshu/side-question.webp` | `90faac4c2d2780d6c2a19d85ecc319018e8b7e2d6d366f35a33457796128a311` | 二进制直接复制，2026-12-30 |
| `btw-progress.webp` | 2240×1460 | 173,526 | `docs/assets/dshu/btw-progress.webp` | `e335047eaafd05c2fa8449447f99ef63de2e35eadca4871b8bf71105f7961ff0` | 二进制直接复制，2026-12-30 |

### 官方图片画面内容与出处说明

- 上述 12 张 `apps/android/screens/` 图片均被 `apps/android/README.zh.md` 或项目文档引用：如 `hero-dark.webp` / `hero-light.webp`（第 18–19 行平板与手机组合）、`three-panels.webp`（第 37 行三面板）、`bootstrap-ink.webp`（第 55–56 行首启离线准备进度 87%）、`form-factors-home.webp`（第 72–73 行手机竖屏/平板/手机横屏对比）、`tablet-keyboard-3d.webp`（第 84–85 行，图注说明右上角“中文”表示正在使用输入法，屏幕内容为小米平板 6 Pro 实机截图）。
- `form-factors-costs.webp` 图内标签写明三种形态：`Phone Portrait 手机竖屏 · 图表/流水双标签`、`Tablet Desktop 平板大屏 · 全页左图表·右实时流水`、`Phone Landscape 手机横屏紧凑 · 紧凑双栏·图标轨`。
- `mode-default.webp`、`mode-security.webp`、`mode-reverse.webp`、`mode-writing.webp` 分别对应缺省、网安、逆向、写作四种模式会话截图，官方出处为根 `README.md:58-63,65-79,100-109,114-124`；`side-question.webp` 为旁问独立面板与主线并排的浅色界面截图。

### 敏感信息抽查结果

2026-12-30 使用图像查看工具对以下 **6 张** 已复制截图做人工目检抽查（其余 13 张保持公开仓库原图，未逐张放大 OCR，但均来自项目公开 README 已发布的官方图）：

| 抽查文件 | 看到的账号/路径/数值信息 | 敏感信息结论 |
|---|---|---|
| `hero-dark.webp` | 深色平板首页 + 手机终端，左下角用户昵称 `WaterRun`、充值余额 `¥15.72`，无邮箱、无手机号、无内网 IP、无本机文件系统路径 | 无新增敏感泄露；昵称 `WaterRun` 与余额画面是项目公开 README 官方图已有内容，仅作记录 |
| `three-panels.webp` | 三台手机分别显示文件页（仅 `work` 文件夹）、开发首页和终端首页；底部图注含「Fedora 45 fish · 中文内联输入」，无昵称、邮箱、IP 或绝对个人路径 | 未发现敏感信息 |
| `form-factors-costs.webp` | 三种形态的费用面板，会话标题为「一句话解释 Linux PRoot 原理」「2026 下半年主流百 B 基模厂商盘点」，公开余额示例约 `¥5.402`、`¥16.13`，统计日期为 2026/12/30；无邮箱、API Key、IP 或个人目录路径 | 无敏感凭据或个人路径；费用与余额为官方示例画面，不能当作本片实测费用 |
| `side-question.webp` | 浅色桌面宽屏，左侧有公开示例工作区名（雾港手记、router-fw、acme-shop、默认工作区），旁问正文为虚构发布说明修改，底部模型名 `DeepSeek-V4.1-Flash Max`、余额 `¥27.64`，无邮箱、IP 或个人目录路径 | 未发现敏感信息 |
| `tablet-keyboard-3d.webp` | 小米平板键盘场景 3D 合成图，终端内显示 `root@localhost`、`Fedora Linux 45 (Container Image) aarch64`、fish 4.9.3、`~` 下 `default-workspace` 缩写路径和 `fastfetch` 硬件信息 | 无个人用户名、个人主机名、邮箱或内网 IP；`root` 为 PRoot 模拟身份、`localhost` 为通用本地主机名。截图中的内存/磁盘数字属于单台设备瞬时值，不作基准数据 |
| `mode-default.webp` | 浅色缺省模式会话页，示例路径只有相对项目文件名（`package.json`、`tests/search.test.mjs`、`src/search.mjs`），余额 `¥27.64`，无昵称/邮箱/IP | 未发现敏感信息 |

**图标/图片文件许可汇总：** 官方截图随仓库发布；仓库其余部分许可为 `GPL-3.0-or-later`（`THIRD_PARTY_NOTICES.md:6`、`根 README.md:408`），Android 组合安装包为 `GPL-3.0-only`（`apps/android/NOTICES.md:3`）。`icon.svg` 的鲸鱼轮廓来源及上游 MIT 文本见上文「品牌、标志与许可约束」，DSHU 在其基础上做了黑底图标改动。

## 策划者对视觉与声音的明确要求

- 2026-12-30 任务指令原话要点：提取真实官方色值（背景、文字、品牌蓝/绿、四模式颜色）、字体栈、圆角、卡片边框样式，记录图标 SVG 来源与许可；`MATERIALS.md` 只写材料，不写怎么用，不写配色方案或版式指令。已按此边界记录。

## 标志（r9 起）

| 文件 | 来源 | 许可与归属 | SHA-256 |
|---|---|---|---|
| `src/media/logo/fedora.svg` | Wikimedia Commons「File:Fedora logo (2021).svg」 | 标为公有领域（简单几何图形）；Fedora 标志是 Red Hat, Inc. 的商标，由 Máirín Duffy 与 Fedora 设计团队设计 | `2a4ffc2f9473c0ea2bfc8d1bcb8fa177069c6c08344521e482072ec47b524ac7` |
| `src/media/logo/android-9-pie.svg` | Wikimedia Commons「File:Android P logo.svg」 | 标为公有领域（简单几何图形）；Google LLC 的商标 | `3cde5e86444b576d127a82749c861bda591e5324a3d6c3f01eea9e0d6dd138c3` |
| `src/media/logo/dshu-brand.svg` | DSHU 仓库 `apps/desktop/renderer/assets/welcome-brand.svg` | 随 DSHU 仓库许可；本片只改了画布范围，并把随系统深浅变化的配色固定为深色底那一套 | `9708693083e45330a138908a2dec7ce5bf27ee3d337f332c0de9bad09aeef88b` |

标志只用来指明所讲的系统与产品，不表示 Red Hat、Fedora 项目或 Google 认可本片。

画面左上角的「模拟器实录」指应用在 Android 模拟器里的真实录屏与截图，不是实体手机；手机、平板和键盘的外形是三维绘制的。「仿真示意」是为讲解画的图。
