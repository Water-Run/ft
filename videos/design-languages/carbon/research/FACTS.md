# 事实出处

Carbon Design（IBM Carbon Design System）。取证日期 2026-12-06（北京时间）。对象版本：Carbon v11（Active），最新发布 v11.122.1（2026-12-03）；IBM 设计语言站点 2026-12-03 更新版；IBM Plex 仓库标签 `@ibm/plex-sans-sc@1.1.0`。

画面与旁白里的每一项事实都要有出处。优先级：亲手做实验取得的数据 > 源码 > 官方文档 > 其他。做法见仓库 `docs/guides/research.md`。原始页面正文与令牌文件存在 `research/_src/`（不入库），这里记地址、日期与校验和。

## 环境与版本

| 项 | 版本 | 获取方式 |
|---|---|---|
| 操作系统 | Windows 11（10.0.26340） | 本机 |
| Node.js | 24.21 | `npm run doctor` |
| Chrome | 158 | 同上 |
| Python | 3.14（仓库 `.venv`） | 同上 |
| ffmpeg | `assets/ffmpeg/bin` | 同上 |
| 语音合成 | MiniMax speech-2.8-hd | 中文旁白与候选试听 |
| 原始材料 | 官方页面正文、GitHub API 返回、令牌文件 | 2026-12-06 抓取，存 `research/_src/web/` 与 `research/_src/tokens/` |

## 出处清单

| 编号 | 出处 | 地址 | 原文留存 | 页面日期 |
|---|---|---|---|---|
| S1 | Carbon · About Carbon | https://www.carbondesignsystem.com/getting-started/about-carbon | `_src/web/carbon-about.txt` | 抓取 2026-12-06 |
| S2 | Carbon · Designing overview | https://www.carbondesignsystem.com/getting-started/designing/overview | `_src/web/c-designing-overview.main.txt` | 抓取 2026-12-06 |
| S3 | IBM Design Language · FAQ | https://www.ibm.com/design/language/help/faq/ | `_src/web/idl-faq.txt` | 抓取 2026-12-06 |
| S4 | IBM Design Language · Principles | https://www.ibm.com/design/language/philosophy/principles/ | `_src/web/idl-principles.txt` | 抓取 2026-12-06 |
| S5 | IBM Design Language · 2x Grid | https://www.ibm.com/design/language/2x-grid/ | `_src/web/idl-2x-grid.txt`、`_src/web/2xgrid_video.png` | 抓取 2026-12-06 |
| S6 | Carbon · 2x Grid overview | https://www.carbondesignsystem.com/elements/2x-grid/overview/ | `_src/web/c-grid-overview.main.txt` | Last updated Sep 25, 2026 |
| S7 | Carbon · Typography overview | https://www.carbondesignsystem.com/elements/typography/overview/ | `_src/web/c-type-overview.main.txt` | Last updated Sep 29, 2026 |
| S8 | Carbon · Type sets | https://www.carbondesignsystem.com/elements/typography/type-sets/ | `_src/web/c-type-sets.main.txt` | Last updated Sep 29, 2026 |
| S9 | IBM Design Language · Type scale | https://www.ibm.com/design/language/typography/type-scale/ | `_src/web/idl-type-scale.clean.txt` | Last updated 03 December 2026 |
| S10 | Carbon · Color overview | https://www.carbondesignsystem.com/elements/color/overview/ | `_src/web/c-color-overview.main.txt` | Last updated Sep 25, 2026 |
| S11 | Carbon · Color tokens | https://www.carbondesignsystem.com/elements/color/tokens/ | `_src/web/c-color-tokens.main.txt` | Last updated Sep 25, 2026 |
| S12 | Carbon · Themes overview | https://www.carbondesignsystem.com/elements/themes/overview/ | `_src/web/c-themes-overview.main.txt` | Last updated Aug 12, 2026 |
| S13 | Carbon · Spacing | https://www.carbondesignsystem.com/elements/spacing/overview/ | `_src/web/c-spacing-overview.main.txt` | Last updated Sep 30, 2026 |
| S14 | Carbon · Icons guidelines | https://www.carbondesignsystem.com/elements/icons/guidelines/ | `_src/web/c-icons-guidelines.main.txt` | Last updated Aug 12, 2026 |
| S15 | IBM Design Language · UI icons design | https://www.ibm.com/design/language/iconography/ui-icons/design/ | `_src/web/idl-ui-icons-design.main.txt` | 抓取 2026-12-06 |
| S16 | Carbon · Motion | https://www.carbondesignsystem.com/elements/motion/overview/ | `_src/web/c-motion-overview.main.txt` | Last updated Aug 12, 2026 |
| S17 | Carbon · Accessibility | https://www.carbondesignsystem.com/elements/accessibility/overview/ | `_src/web/c-a11y-overview.main.txt` | Last updated Sep 25, 2026 |
| S18 | Carbon · Components（Stable 列表） | https://www.carbondesignsystem.com/components/overview/ | `_src/web/c-components.main.txt` | Last updated Aug 18, 2026 |
| S19 | Carbon 仓库 README（v11.122.1） | https://github.com/carbon-design-system/carbon/blob/v11.122.1/README.md | `_src/web/carbon-readme.txt` | 标签 v11.122.1 |
| S20 | Carbon · Release schedule | https://github.com/carbon-design-system/carbon/blob/main/docs/release-schedule.md | `_src/web/release-schedule.txt` | 抓取 2026-12-06 |
| S21 | Carbon v10 站 · Releases | https://v10.carbondesignsystem.com/whats-happening/releases/ | `_src/web/c-v10-releases.main.txt` | Last updated 19 August 2025 |
| S22 | Carbon v10 站 · The v11 release | https://v10.carbondesignsystem.com/whats-happening/v11-release/ | `_src/web/c-v11-release.main.txt` | Last updated 19 August 2025 |
| S23 | Red Dot 文章（carbondesign，Medium） | https://medium.com/carbondesign/carbon-design-system-wins-2022-red-dot-design-award-e200808c33ab | `_src/web/c-reddot.main.txt` | 2022-08-23 |
| S24 | GitHub API · Carbon 首次提交 3abb05a | https://api.github.com/repos/carbon-design-system/carbon/commits/3abb05a | `_src/web/gh-first.json` | 提交 2015-06-10 |
| S25 | GitHub API · Carbon 最新发布 | https://api.github.com/repos/carbon-design-system/carbon/releases/latest | `_src/web/gh-latest.json` | 发布 2026-12-03 |
| S26 | GitHub API · IBM/plex 仓库 | https://api.github.com/repos/IBM/plex | `_src/web/gh-plex.json` | 抓取 2026-12-06 |
| S27 | GitHub API · IBM/plex v0.4.1 | https://api.github.com/repos/IBM/plex/releases/tags/v0.4.1 | `_src/web/gh-plexFirst.json` | 发布 2017-11-11 |
| S28 | GitHub API · IBM/plex `@ibm/plex-sans-sc@1.1.0` | https://api.github.com/repos/IBM/plex/releases/tags/%40ibm%2Fplex-sans-sc%401.1.0 | `_src/web/gh-plexSC.json` | 发布 2024-12-03 |
| S29 | npm registry · @ibm/plex-sans-sc | https://registry.npmjs.org/@ibm/plex-sans-sc | `_src/web/npm-plex-sans-sc.json` | 抓取 2026-12-06 |
| S30 | `@carbon/themes` 令牌文件（v11.122.1） | https://github.com/carbon-design-system/carbon/tree/v11.122.1/packages/themes/tokens/themes | `_src/tokens/<主题>/theme.tokens.json`、`button.tokens.json` | 标签 v11.122.1 |
| S31 | `@carbon/colors` 令牌文件（v11.122.1） | https://github.com/carbon-design-system/carbon/tree/v11.122.1/packages/colors/tokens | `_src/tokens/colors.tokens.json` | 标签 v11.122.1 |
| S32 | IBM Design Language · Color | https://www.ibm.com/design/language/color/ | `_src/web/idl-color.txt` | 抓取 2026-12-06 |
| S33 | IBM Plex 字体文件（`@ibm/plex-sans-sc@1.1.0`） | https://github.com/IBM/plex/tree/%40ibm%2Fplex-sans-sc%401.1.0 | `assets/fonts/`（本机依赖目录，不入库，由 `tools/fetch_fonts.py` 下载并校验）；许可文本 `research/licenses/IBM-Plex-OFL.txt` | 标签 2024-12-03 |

令牌文件由 `tools/fetch_tokens.py` 下载并校验（SHA-256 写在脚本里）：

| 文件 | SHA-256 |
|---|---|
| white/theme.tokens.json | 833121700037abc7562dc6de8ff5f46b248a8e40e35a2dd83f239e6f6f2fea70 |
| g10/theme.tokens.json | ba93eec60a1c98090f4c1bc061927220d37c92c3ae1dfef7b4a83e464c785c52 |
| g90/theme.tokens.json | 22eb96d32c2f2da9445fad08f993511db83feda2bb8c4acf64029f8b6d7a9fce |
| g100/theme.tokens.json | 17bd6a03f52749f4e371df1236039c09acf2773879101403a9b79953ca500e88 |
| white/button.tokens.json、g10/button.tokens.json | ce90032e40bd55d3d74e54217a4e2543f70beef2c739fb3b2471e9fad5012f53 |
| g90/button.tokens.json | bdb52ef295873cff39090ea4cfb52c9da5c75c74869b15c8d4891cc449d89d19 |
| g100/button.tokens.json | c75f068e4e0473c35df53583ed41c7d91bf8b3618903d7e4f1b9b463c966c9b8 |
| colors.tokens.json | 873d4c993d6a0db07aa8d1b56b1ad01838848d6ec40a942df9a56809f569095f |

字体文件由 `tools/fetch_fonts.py` 下载并校验（SHA-256 写在脚本里）：IBM Plex Sans Light / Regular / SemiBold（Version 3.005）、IBM Plex Sans SC Light / Regular / SemiBold（Version 1.000）、IBM Plex Mono Regular（Version 2.004）；许可 SIL OFL 1.1，许可文本 SHA-256 `7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da`。

## 第 3 稿的证据与边界

2026-12-12 重做。下表的句号对应 [第 3 稿](../review/script.zh.715bbc77c55bfecc899a489447a78fedeac36ea89f933993e9ab165bac76d52a.md)。采用 12 月 6 日留存的 v11.122.1 令牌和站点文档，展示的两个主题是 White 和 Gray 100。下方旧稿表保留原取证定位，旧句号不再对应现稿。首次提交的内容与间距的表述以本轮复核为准。

| 句号或画面 | 陈述 | 出处、定位与使用边界 | 核查状态 |
|---|---|---|---|
| o1–o7 | 标题字色固定为 `#161616` 时与 Gray 100 底色重合，改为纯白又与 White 重合。选区给文字和底面另赋色，字仍在 | [实验 04](lab/04_report.js) 独立解引用 S30 与 S31，见[回显](lab/out_04_report.json)的 samples。固定颜色是故意构造的反例，周报、选区和开关均为本片示意，不声称 Carbon 有此故障 | 2026-12-12 实测 |
| o8–o9、b5–b9 | IBM 的设计团队想共用一套系统。IBM 设计语言包括颜色、字号、网格。Carbon 是 IBM 的开源设计系统，把这些规则落实为代码 | S3 FAQ 原因段，S1 首段，S2 Designing overview 关于 design language 和 tokens 的两段 | 2026-12-12 复核留存 |
| a1–a6 | 令牌以角色命名。这里讨论颜色，主题为名字赋值。示例把字面量换成 `$text-primary` | S10 Tokens，S11 主要文字，S12 主题和角色对照。代码画面为属性片段，假定已引入令牌 | 2026-12-12 复核 |
| a7–a11、b1–b4 | White 的主要文字、三级按钮令牌分别为 `#161616`、`#0F62FE`，Gray 100 分别为 `#F4F4F4`、`#FFFFFF`。二者从同一主题独立查值 | S30，S31，实验 04。描边按钮是本片按 `$button-tertiary` 重绘的三级按钮示意，不推广到所有按钮。分工是对 S12 复用机制的演示 | 2026-12-12 实测 |
| b10–b11 | 首次提交 3abb05a 在 2015-06-10，只添加了两行 README，首行标题为 pattern-library | S24 的 parents 为空，files 只有 README.md，stats.additions 为 2，patch 首行是标题。实验 04 验证，画面只摘首行。不能由此声称首次提交了实现代码 | 2026-12-12 复核原始记录 |
| b12–b13 | v11 于 2022-03-31 进入 Active。内联主题允许深色页眉与浅色正文共存 | S20 的 Begin Active 列，S22 的 Inline theming，S10 中 dark UI Shell Header with a light theme page 一例。初次发布另在 2021 年 | 2026-12-12 复核 |
| c1–c4 | 在小屏对宽版作等比缩小，字也缩小。以同一格 21 做比例示范 | 宽度来自 S6 的 Breakpoints。大小对比按 320 ÷ 1056 计算，两枚 21 是放大后的相对比较。整页缩小是反例 | 2026-12-12 复算 |
| c5–c11 | 对分得到 2、4、8、16 栏。Large 起点 1056 px 对应 16 栏，Small 起点 320 px 对应 4 栏 | S5、S6 的 Fluid columns 和 Breakpoints。10 + 6、上下各 4 栏、固定字号是本片的具体选择。重排保留字号，纵向容纳更多行。网格的 8 px 基本单位并不要求所有间距都是 8 的倍数，S13 另有 2、4、12 px | 2026-12-12 复核标准断点表 |
| d1–d5 | Carbon 采用开源字体 IBM Plex，Plex Sans SC 在 2024 年发布 | S7、S26、S28、S29 和 S33 字体实物。Weekly electricity use 是本片示例标题的英译 | 2026-12-12 复核 |
| d6–d11 | 选用 heading-04，默认字号 28 px，行高 36 px。按中文建议 95% 取 26.6 px，行高仍为 36 px | S8 的 heading-04，S9 的 Adjusted scale 确有 26.6。28 × 0.95 = 26.6。两种语言均为单行，本例固定行高与外部间距，所以图表位置不变，不能外推到换行时 | 2026-12-12 复算 |
| e1–e7、图表全片 | 周一至周日依次 18、24、21、36、30、15、12 度。周四最高，比周三多 15 度 | 本片自设教学用例，非实测用电量。实验 04 以同一数组计算峰值下标和相邻差，图、表、强调行、演算、封面图形和音乐动机共用该输入 | 2026-12-12 运行复核 |
| e8–e10 | 表格和按钮是可复用组件，Carbon 提供现成代码 | S18 的 Button、Data table，S1 的 reusable assets，S19 包清单的 React 和 Web Components。两个名字是代码实现举例 | 2026-12-12 复核 |
| e11–e15 | 延续与创造并存。相同主题和组件可用于两种阅读顺序 | S4 第二条原则。选择先看趋势或先核对数字是本片对该原则的应用。结尾并列两版各自的首要内容 | 2026-12-12 复核 |
| 片头、章卡、片尾 | 画面配色、动效曲线、投影层和署名 | S30、S31、S16。等轴分层图取用示例柱高，章卡图案、布局、动作时长是本片创作。人员、模型和许可按 project.json | 2026-12-12 核对数据来源 |

复查时从 S24 取原始 JSON 到 `research/_src/web/gh-first.json`，令牌文件按 `tools/fetch_tokens.py` 获取。先运行 `node research/lab/04_report.js`，再用 `tools/gen_data.py` 重建画面数据。入库的回显已去除个人信息，正常制片可直接用现有 `src/js/data.js`。

## 前两稿取证索引（历史）

下列句号只适用于前两稿，文案已整体替换。

### open

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1–o3 | 三级按钮在浅色主题里是蓝色（`#0f62fe`），在深色主题里是白色（`#ffffff`）；组件代码只写令牌名，颜色由主题给出 | S30 `button.tokens.json`：white、g10 的 `button-tertiary` = `{blue.60}`，g90、g100 = `{white}`；S31 `colors.tokens.json`：`blue.60` = `#0f62fe`，`white` = `#ffffff` | S12「Each theme shares the same variables and roles, with only the value changing for each individual theme.」；S11 令牌表列有 `$button-tertiary` | v11.122.1 | 2026-12-06 已核 |
| o4 | 令牌是按角色起的标识符，跨主题通用 | S10「A token is the role-based identifier that assigns a color. Unlike hex codes, tokens apply universally across themes.」 | S12「Tokens are universal and never change across themes」 | 文档 2026-09-25 版 | 2026-12-06 已核 |
| o5 | Carbon 是 IBM 的开源设计系统 | S1 首段「Carbon is IBM's open-source design system for products and digital experiences.」 | S3 FAQ 同义表述 | | 2026-12-06 已核 |
| o6–o8 | 本片路线：来历 → 网格、字体、色彩 → 拼成界面 | 本片结构，不含外部事实 | — | | — |

### origin

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| a1 | Carbon 的基础是 IBM 设计语言 | S1「Built on the IBM Design Language」 | S23「With the IBM Design Language as its foundation」 | | 2026-12-06 已核 |
| a2 | IBM 设计语言是 IBM 品牌的视觉表达，包括色彩、字号阶梯和网格 | S2「The IBM Design Language is the visual expression of IBM's brand, including color, type scale, the grid, and more.」 | S1「Carbon represents the digital expression of the IBM brand」 | | 2026-12-06 已核 |
| a3 | 2015 年 6 月，Carbon 仓库有了首次提交，内容是说明文件 | S24：提交 `3abb05a`，说明「Initial commit」，2015-06-10T16:26:15Z | — | 单一出处（GitHub 提交记录） | 2026-12-06 已核 |
| a4 | 名字取自碳元素：简单的化合物能构成复杂的结构 | S1「Why the name Carbon? Like the element in nature, Carbon forms complex structures from simpler compounds.」 | — | 单一出处 | 2026-12-06 已核 |
| a5 | 2017 年，IBM 把自家字体 Plex 开源 | S26：仓库建于 2017-10-03，许可 OFL-1.1；S27：首个发布 v0.4.1 于 2017-11-11 | S7「Carbon uses the open-source typeface IBM Plex」 | | 2026-12-06 已核 |
| a6 | 2019 年，第 10 版把网格改成 16 栏 | S21 发布历史表「Carbon v10 — 29 Mar 2019 — Updates assets to IDL v2 — Updates grid to 16 columns」；S20：v10 起始 2019-03-29 | GitHub v10.0.0 发布于 2019-03-29（`_src/web/gh-v10.json`） | v10 站 2025-08-19 版 | 2026-12-06 已核 |
| a7 | 2022 年，第 11 版成为主版本，加入明暗模式 | S20：v11 Initial release 2021-08-06，Begin Active 2022-03-31；S22「Inline theming for light/dark modes.」 | S21「Carbon v11 — Q1 2022」「Adds light/dark mode support」 | | 2026-12-06 已核 |
| a8 | 2024 年，Plex 有了简体中文版 | S28：发布于 2024-12-03，说明「IBM Plex® Sans Chinese SC V1.0 - 2024-11-18」 | S29：npm 包 `@ibm/plex-sans-sc` 创建于 2024-12-03，许可 OFL-1.1 | | 2026-12-06 已核 |
| 画面 | 2022 年红点设计奖（品牌与传播类，界面与用户体验设计） | S23 | — | 单一出处 | 2026-12-06 已核 |

### idea

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| b1–b2 | IBM 的设计团队合在一起，要做一个统一的系统 | S3「IBM Design Language was created as a result of the design teams across IBM coming together as one to create a single, common, unifying system.」 | — | 单一出处（IBM 官方 FAQ） | 2026-12-06 已核 |
| b3–b4 | 设计语言定方向，Carbon 把它写成代码；色彩、字体和间距各有一类令牌 | S2「Carbon translates the design language into code for building digital experiences. This is done through elements such as color tokens, type tokens, and spacing tokens」 | S12 令牌类别：Color、Spacing、Typography、Global | | 2026-12-06 已核 |
| b5–b6 | 原则：要引导，延续和创造必须并存 | S4 第 2 条「In order to guide, continuity and creativity must co-exist in design… Successful systems require both fixed and fluid elements of expression.」 | — | 单一出处 | 2026-12-06 已核 |
| b7–b8 | 成功的系统，既有固定的部分把界面绑在一起，也有流动的部分留给表达 | S4「Successful systems require both fixed and fluid elements of expression.」「The elements that bind all experiences are essential to providing a unified look, feel and tone.」「The innovative ways in which we use these elements delivers distinction and uniqueness.」 | — | 单一出处 | 2026-12-06 已核 |
| b9–b10 | 在 Carbon 里，网格、字号阶梯和令牌就是这样的固定部分 | 本片归纳：把 S2 列出的「color, type scale, the grid」对应到 S4 的「fixed elements」 | — | 归纳，不是原文；文案不声称 IBM 如此表述 | 2026-12-06 已核（归纳） |
| 画面 | Carbon 的五条主张：open、inclusive、modular and flexible、puts the user first、builds consistency | S1 | — | 单一出处 | 2026-12-06 已核 |

### grid

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c1–c2 | 2x 网格的核心是不断除以二；2、4、8、16、32、64 栏 | S5「At the core of the 2x Grid concept is the idea of divisions of two… Dividing your space into 2, 4, 8, 16, 32, or 64 columns」 | S6「The core concept of the 2x Grid is to divide or multiply by two」 | | 2026-12-06 已核 |
| c3 | 产品和网页里，最小的单位是 8 像素 | S5「The 8px mini unit guides everything in both software product and web environments」 | S6「The basic unit of 2x Grid geometry is the 8-pixel square mini unit.」 | | 2026-12-06 已核 |
| c4 | 布局可取基本单位的倍数，间距阶梯另列 | S5「Use the following multiples of your base unit to construct your layout: 1x, 2x, 3x, 4x, 6x, 8x, 10x, 12x」 | S13 间距阶梯 2–160 px | | 2026-12-06 已核 |
| c5–c8 | 视频画幅：基本单位 7.5 像素，30 像素一档，8 栏 | S5 末段「A unique application of the 2x Grid has been derived for the standard 1920x1080 video format… a fundamental mini unit of 7.5px… at 30px intervals. The 8 column structure pictured below will be sufficient for most layouts.」 | `research/lab/out_01_measure_video_grid.txt`：实测示意图为 8 栏、栏距 240、内容宽 120、上下内边距 60、内容高 960、32 个小格 | 示意图宽 1152 px，读数误差约 ±2 px（1920 画幅） | 2026-12-06 已核 |
| c9 | 这部片子的画面排在这张网格上 | 本片自述：关键帧与场景按 `src/js/data.js` 的 `grid.video` 排布 | 审片页关键帧截图 | 设计决定，不是外部事实 | 实现时逐帧核对 |

### type

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| d1 | Carbon 的字体是 IBM Plex，一套开源字体 | S7「Carbon uses the open-source typeface IBM Plex.」 | S26 许可 OFL-1.1；S33 字体文件 | | 2026-12-06 已核 |
| d2–d5 | 字号来自公式：从 12 像素起步，每步加 2 像素，每四步步长再加 2，到 92 像素，共 17 级 | S9 公式 `Xn = Xn-1 + {INT[(n-2)/4] + 1} * 2`（起点 12px）与字号表 12–92 | `research/lab/out_02_type_scale.txt`：按公式计算与页面列出的 17 个字号一致 | | 2026-12-06 已核 |
| d6–d7 | 中文、日文和韩文，字号取默认的 95%，行高不变 | S9「For Chinese, Japanese, Korean, Thai, Devanagari and Arabic experiences, decrease the type's point size to 95% while keeping the same line height as in the default scale.」 | — | 单一出处 | 2026-12-06 已核 |
| 画面 | 类型令牌：heading-01…07、body-01、body-02、code-01 的字体、字号、行高、字重 | S8 各令牌条目 | `src/js/data.js` 的 `type` | | 2026-12-06 已核 |

### color

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| e1–e2 | 色彩靠令牌来管；令牌写的是角色，不是具体的颜色 | S10「Carbon uses tokens and themes to manage color. Tokens are role-based, and themes specify the color values that serve those roles in the UI.」 | S12「Token: A role-based identifier that assigns a value to a theme」 | | 2026-12-06 已核 |
| e3–e4 | `$text-primary` 在浅色主题里是 `#161616`，在深色主题里是 `#f4f4f4` | S30 `theme.tokens.json`：white、g10 = `{gray.100}`，g90、g100 = `{gray.10}`；S31：`gray.100` = `#161616`，`gray.10` = `#f4f4f4` | S12 表格「$text-primary：Gray 100 / Gray 10」 | v11.122.1 | 2026-12-06 已核 |
| e5 | 名字不变，值跟着主题换 | S12「Each theme shares the same variables and roles, with only the value changing for each individual theme.」 | S30 | | 2026-12-06 已核 |
| e6–e7 | 默认四套主题：White、Gray 10、Gray 90、Gray 100 | S12「Carbon provides four themes」；S30 `background` 依次为 white、gray.10、gray.90、gray.100 | S10「The light themes are based on White and Gray 10 backgrounds, and the dark themes use Gray 100 and Gray 90 backgrounds.」 | v11.122.1 | 2026-12-06 已核 |
| e8 | 浅色主题里，白和灰 10 交替铺出层次 | S30：white 主题 `layer-01` = gray.10、`layer-02` = white；g10 主题相反 | S10 分层模型「Colors in the neutral gray palette are layered on top of each other to create depth and spatial associations.」 | v11.122.1 | 2026-12-06 已核 |
| e9 | 深色主题里，每一层亮一级 | S30：g90 的 `layer-01` = gray.80、`layer-02` = gray.70；g100 的 `layer-01` = gray.90、`layer-02` = gray.80 | S10 | v11.122.1 | 2026-12-06 已核 |
| e10–e12 | 小于 24 像素的字对比度至少 4.5 比 1，大字至少 3 比 1 | S10「small text is any size below 24px and requires a 4.5:1 contrast ratio. Large text is anything above 24px and requires a 3:1 contrast ratio.」 | S32 同段 | | 2026-12-06 已核 |
| e13 | 含义不能只靠颜色传达 | S32「Don't rely on color alone to convey meaning.」 | — | 单一出处 | 2026-12-06 已核 |
| 画面 | 调色板与令牌表（`$text-primary`、`$layer-01`、`$button-tertiary`、`$focus` 等在四套主题的取值） | S30、S31 | `src/js/data.js` 的 `palette`、`themes`、`buttons` | v11.122.1 | 2026-12-06 已核 |

### parts

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| f1–f2 | 构件是设计系统的关键积木，系统性复用带来一致；构件是现成的界面部件：按钮、输入框、表格、弹窗 | S18「Components are one of the key building blocks of the design system. Their systematic reuse helps to create visual and functional consistency across products.」 | S1「Carbon is modular and flexible」 | | 2026-12-06 已核 |
| f3 | 目前稳定的有 41 个 | S18 Stable 列表计数 | `research/lab/out_03_components_count.txt`：41 | 截至 2026-08-18（页面更新日期） | 2026-12-06 已核 |
| f4–f5 | 构件共用同一套令牌，换主题时样子一起变 | S12「By using Carbon's tokens, developers can easily customize all of their components by changing a set of universal variables, eliminating the need to modify individual components.」 | S30 按钮令牌在四套主题的取值 | | 2026-12-06 已核 |
| f6–f7 | 动效分两种：日常操作讲效率，重要时刻才放慢、变显眼 | S16「Productive motion creates a sense of efficiency and responsiveness, while remaining subtle and out of the way.」「Expressive motion delivers enthusiastic, vibrant, and highly visible movement. Use expressive motion for significant moments」 | — | 单一出处 | 2026-12-06 已核 |
| f8 | 官方提供 React 和 Web Components 两个版本 | S19 包列表「React components and styles」「Standards-based web components」 | — | 单一出处 | 2026-12-06 已核 |
| f9 | 整套系统以 Apache 2.0 许可发布 | S19「Licensed under the Apache 2.0 License.」 | — | 单一出处 | 2026-12-06 已核 |
| 画面 | 社区维护 Angular、Svelte、Vue | S19「Community-maintained packages are also available for Angular, Svelte, and Vue.」 | — | 单一出处 | 2026-12-06 已核 |
| 画面 | 图标画在 32 像素网格上（2 像素内边距），构件里常用 16 像素 | S15「IBM icons are drawn on a pixel-based grid of 32px x 32px」「The grid contains 2px padding」；S14「Carbon components typically use icons on 16px artboards」 | — | | 2026-12-06 已核 |

### close

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| g1–g5 | 回顾：按钮是 41 个构件里的一个；颜色来自令牌，尺寸落在网格上，文字取自字体阶梯 | 同上各章 | — | | 2026-12-06 已核 |
| g6–g7 | 固定的规则把界面绑在一起，流动的表达留给做产品的人 | S4（见 b9、b10） | — | 单一出处 | 2026-12-06 已核 |
| g8–g9 | 到 2026 年 12 月，主版本 11 的次版本号已经到了 122 | S25：最新发布 `v11.122.1`，2026-12-03；S20：Active 版本每两周发布一个次版本 | S21「ships package minor releases every other week」 | 截至 2026-12-03 | 2026-12-06 已核 |
| g10–g11 | 规则是公开的，任何人都可以使用，也可以参与贡献 | S1「it is made open source for anyone to use and contribute to」「Carbon is open.」 | S19 | | 2026-12-06 已核 |

## 前两稿的补充资料

- 同一套字号阶梯两种用法：产品界面（productive）从 14 像素起、标题固定；网页（expressive）从 16 像素起、标题随屏幕伸缩（S8、S7）。第 1 稿里有这三句，第 2 稿为控制时长删去。
- 社区维护的 Angular、Svelte、Vue 包（S19）。第 1 稿有一句，第 2 稿为控制时长删去。
- 「构件是现成的界面部件」（S18）。第 1 稿有这句定义，第 2 稿删去，靠 f2 的四个例子说明。
- v9 起始于 2018-06-04；v10 于 2024-09-30 停止支持；v12 自 2023-05-25 起处于 Preview（S20）。
- v8（2017-10-26）、v7（2017-03-30）、v6 的版本节点（S21）。
- IBM Plex v1.0.0 发布于 2018-02-21（GitHub API，`_src/web/gh-plexV1.json`）。
- IBM 设计语言的开发代号曾是 Duo（S3）。
- IBM Plex Sans SC 每个字重 29562 个字形（S28）。
- 第 11 版「没有品牌更新，不需要重做产品界面」（S22）。
- 断点与栏数（320/4、672/8、1056/16、1312/16、1584/16）、内边距 16 像素、栏沟 32 像素（S6）。
- 间距令牌 13 级：2、4、8、12、16、24、32、40、48、64、80、96、160 像素（S13）。
- 动效缓动曲线与六档时长 70–700 毫秒（S16）。
- 图标触控目标不小于 44 像素（S14）。
- 无障碍依据 WCAG AA、Section 508 与欧洲标准；视频要有字幕（S17）。
- Carbon Core、Carbon for Products、Carbon for AI 与社区包（S1）。

## 复核

重做稿逐句取证见上表。正式片尚待制作，成片后按 `docs/guides/acceptance.md` 逐句、逐画面再核一遍。
