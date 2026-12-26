# DeepSeek Harness Uncensored 12 月更新汇总：一个月十版进化

DSHU（DeepSeek Harness Uncensored）发版一个月的更新汇总视频：总结从首发版 `v2026.11.23.0` 到 `v2026.12.25.0` 的 10 次版本更新，涵盖破甲内核、上游内核、REA / Kuna 与知识库、实验转正、PowerShell 防误删、全新安装/卸载器与黑化欢迎页、独立更新中心、余额统计、模式拖拽与模型来源提示。中文。

系列：[开源项目](../README.md)。沿用上期首发片 [deepseek-harness-uncensored](../deepseek-harness-uncensored/README.md) 的真实 DSHU 视觉体系与配乐风格（策划者 2026-12-25 明确要求），其余按本片更新内容独立设计。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | **已发布并冻结**（2026-12-26 发布至哔哩哔哩 [BV1YTS5zBEqa](https://www.bilibili.com/video/BV1YTS5zBEqa)，片单与源码已同步归档） |
| 下一步，依赖什么 | 仅保留反馈记录；本地生成物（`audio/`、`out/`、`shots/`、`build/`）可按需执行 `clean.js` 归档校验后清理 |
| 等待策划者的事 | 无 |
| 本次会话的角色 | 准备方 + 制作方（Gemini 4 Neon） |

## 简报

- 目标观众已有的知识：用过或听说过 DeepSeek Harness Uncensored（DSHU）或 DeepSeek Harness（DSH），关心 11 月 23 日首发后一个月内到底升级了哪些核心能力与交互体验。
- 看完能回答的一个核心问题：发布一个月、更新 10 个版本之后，DSHU 从首发版进化到了什么程度？
- 逐章推进：
  - 开场：981 Star 逼近 1K 小目标、一个月 11 个正式版 / 10 次版本更新（总版本时间链条）。
  - 01 核心：破甲内核切换 `dsh-purge Community`（`v1.7.20` → `v1.8.24` 升级 6 次，含 1214 后密集跟进）→ DSH 上游内核 6 次更新（`0.2.2-rc.5` → `0.3.0-rc.5`，带入 Computer Use、远程等）→ REA 内核 4 次更新（`6.9.0` → `7.2.0` + 7.0 引入随包 Kuna `1.1000`）与两大知识库（Seep、PayloadsAllTheThings）→ 提示词优化与主动调用开关、实验性功能转正及移除网安目标保护、`$HOME` 误删事故后的 PowerShell 误删保护。
  - 02 样式和交互：全新鲸鱼黑化安装器与独立卸载器、欢迎页黑水灌满与鲸鱼挣扎动画、双栏独立更新中心 → 余额统计优化（时间范围、虚线指示线、双端可拖动时间条与 1214 消耗观测）→ 模式拖拽排序与新对话默认模式、Linux 桌面能力补齐、空框方向键召回历史提示词、GPT/安全围栏模型检测提示、写作模式等样式打磨。
  - 收尾：全部打包进 `2026.12.25.0`，GitHub Release 下载，标语收束。
- 时长与语言：中文（`zh`），最终实测时长 3 分 27.88 秒（`207.88s`，`check.duration: [120, 240]`）。
- 策划者的要求（原话与日期）：
  - 2026-12-25 立项与开工：
    > 考虑dshu更新介绍视频. 稿件我准备重写. 和我整理更新项和事实等, 比如REA从啥啥版本到啥啥, 更新了多少个版本, 简述内容变更, 等等

    > 多少次这些 要有时间链条之类的效果

    > 开始制作 仿照DSHU原版介绍视频的真实DSHU风格, 以及配乐即可. 提供我Preview
  - 2026-12-26 Preview r1 审片反馈：
    > 样式要完全一致的对齐DSHU真实样式, 而不是你瞎做, 尤其是安装器 欢迎, 绝对一比一复刻(页面可以参考之前为了展现有优化)
    > 模型示例之类的都用最新, 都6.3了还什么5.4
    > Bug很多我不一一列举 自己逐帧检查修复
    > 重叠bug, 跑到外头...
    > 仅跟进 -> 后续计划仅跟进
    > 最后那个1214念的不流畅
    > 深度优化迭代下一版本 本版本推送
  - 2026-12-26 Preview r2 审片与终版封面指示：
    > 怎么还有上古模型啊?Qwen 3什么时候的? GPT-6.3叫GPT-6.3 Astra!联网搜索下吧
    > Star更新了, 现在九百八十多了
    > 这个四连发 不用
    > 修好 直接出成片吧

    > 封面的风格有点类似更新页面那样

  文案为策划者 WaterRun 基于事实清单亲自重写并在会话中确认的终稿（第 2 稿仅按 2026-12-26 指示将 `o2` 同步为实时 `981` Star，见 `review/NOTES.md` 与 `review/approval.json`）；署名记为 `credits.people`「文案：WaterRun」，片尾合为「策划 · 文案」。

## 设计

沿用上期 DSHU 首发片的视觉语言与配乐骨架，面向本片「一个月十版演进」的叙事重新设计全套场景、源码级动效与双比例封面：

- **舞台与材质**：DSHU README 同款浅色渐变舞台（`stagebg` 随当前模式色 `--mc` 变化，叠极细噪点颗粒），窗口为带多层阴影与顶沿高光的浅色玻璃卡片，注解用深色磨砂玻璃，3D 全部采用统一 2600px 透视的 CSS 变换（`check.style.flat: false`）。
- **四条贯穿式「时间链条」**：呼应策划者「多少次这些要有时间链条之类的效果」，为四个版本维度定制发光推进轨道与逐节点点亮动画：
  1. 开场：DSHU 11 个正式版 / 10 次更新主链（`11.23.0 → 12.25.0`）；
  2. 核心-破甲：`原版 MIT e1d8e590` 断链切换 `dsh-purge Community v1.7.20 → v1.8.24`（6 次升级、高亮 1214 发布后密集跟进区间）；
  3. 核心-内核：`DSH 0.2.2-rc.5 → 0.3.0-rc.5`（6 次升级、后续计划仅跟进 rc 稳定线，末尾升出 Computer Use 与远程面板）；
  4. 核心-逆向：`REA 6.9.0 → 7.2.0`（4 次升级、工具数 255 → 288，在 `7.0.0` 节点弹起随包 `Kuna 1.1000`）。
- **1:1 源码级复刻 2026.12.25.0 真实 UI**：直接移植 DSHU 源码实现 `src/js/ink_real.js` 与各场景界面——Windows 安装器 1:1 移植 `apps/desktop/installer/ink.h` 与 `brand.h`；独立卸载器 1:1 移植 `uninstaller-ui.h`；首次启动欢迎页 1:1 移植 `ink-motion.ts`、`ink-flow.ts`、`WelcomeNotice.tsx` 与 `onboarding.css`；双栏独立更新中心 1:1 对齐 `update-card.css` / `update-center.css`；余额页、模式设置页、模型来源菜单/弹窗（最新 `Qwen4-Max`、`GPT-6.3 Astra`、`Claude Sonnet 5.6`）与写作资料配置页 1:1 对齐真实界面。
- **更新中心风格封面（`src/cover.html`）**：按策划者要求复刻 DSHU 更新中心极简双栏视觉，面向小尺寸缩略图做彻底减法——左侧/顶部仅留暗绿径向光晕、同心圆装饰、白色鲸鱼与超大字「更新」，右侧/底部仅留 `2026.12.25.0`、`2026.11.23.0 → 2026.12.25.0` 与「10 次更新 · 11 个正式版」主视觉卡，`16:9` 与 `4:3` 分别独立排布并留足底部 15% 安全区。
- **声音**：沿用上期选定的「流明」（112 BPM，E 小调 `Em9 → Cmaj9 → D6/9 → Bm7`）电子空灵配乐音色，重写 `tools/music.py` 适配本片 9 个场景的起落与章节卡换气；配音沿用 `MiniMax speech-2.8-hd` 的 `Chinese (Mandarin)_Warm_Bestie` × 1.1。

## 复现

```bash
node kit/tools/script-review.js videos/open-source-projects/dshu-2026-12-update check --lang zh
node kit/tools/tts.js     videos/open-source-projects/dshu-2026-12-update --lang zh
node kit/tools/audio.js   videos/open-source-projects/dshu-2026-12-update --lang zh
node kit/tools/covers.js  videos/open-source-projects/dshu-2026-12-update --lang zh
node kit/tools/render.js  videos/open-source-projects/dshu-2026-12-update --lang zh --workers 4 --encoder auto
node kit/tools/finish.js  videos/open-source-projects/dshu-2026-12-update --lang zh
node kit/tools/check.js   videos/open-source-projects/dshu-2026-12-update --final
```

## 交付

### 成片规格与产物（`zh` · 实测取自 `build/finish.zh.json`）

| 产物 | 规格 / 实测指标 | 大小 |
|---|---|---|
| `out/dshu-2026-12-update-zh-1080p60.mp4`（主混音正片） | `1920×1080` `60fps` `h264` + `aac 256k`，`12,473` 帧（`207.88s` / `3:27`），`I=-15.6 LUFS`，`TP=-1.5 dBFS`（增益 `+3.4 dB`） | `95.3 MB` |
| `out/dshu-2026-12-update-zh-1080p60-voice-only.mp4`（仅旁白） | `1920×1080` `60fps`，`I=-15.2 LUFS`，`TP=-1.5 dBFS` | `94.0 MB` |
| `out/dshu-2026-12-update-zh-1080p60-no-music.mp4`（无配乐） | `1920×1080` `60fps`，`I=-15.3 LUFS`，`TP=-1.5 dBFS` | `94.1 MB` |
| `out/dshu-2026-12-update-zh.srt`（外挂字幕） | UTF-8 SRT，与画面字幕同文同步 | `4.3 KB` |
| `out/cover-zh-16x9.jpg` / `cover-zh-16x9-3840x2160.png` | `1920×1080` JPG / `3840×2160` PNG（更新中心左右双栏） | `0.3 MB` / `3.0 MB` |
| `out/cover-zh-4x3.jpg` / `cover-zh-4x3-3200x2400.png` | `1600×1200` JPG / `3200×2400` PNG（更新中心上下重排） | `0.3 MB` / `2.4 MB` |

### 闸门与经验规则结论

- **总闸门**（`node kit/tools/check.js videos/open-source-projects/dshu-2026-12-update --final`）：全部通过（署名登记、文案校对、经验规则复核、源码规则 15 文件、场景齐全 9 场景、时长与节奏 `3:27`、全片扫描 0 错误、片尾名单校验、音效覆盖 83 非打字事件 7 类、交付物校验和/响度/静止/空画面/封面全部通过）；1 条非阻断 `[DENSE]` 提示位于 `t=157.5s`（`mode-settings.webp` 四张真实模式卡片页，保留以 1:1 贴合真实界面）。
- **静止段与空画面**：`≥3s` 静止段（不含字幕条）**0 段**；`blank_check.py` 扫描 `2079` 帧（画面占比中位 `59.5%`，最小 `14.82%`），空画面 **0 处**，稀疏画面 **0 处**。
- **版面与重叠审计**：`overlap.js --step 0.25` 仅余两处刻意悬停的白色下拉菜单（已标 `data-overlap-ok`），0 处意外遮挡；自定义全片 0.5s DOM 溢出/边界审计 `TOTAL UNIQUE LAYOUT ISSUES: 0`。
- **经验规则复核**（`review/lessons.json`，版本 `2026-12-12.2`）：共 37 条，**36 条 `pass`**、**1 条 `n/a`**（F32：本片为版本更新汇总，不含需区分单次实验例与普遍规律的机制实验）、**0 条 `open`**。
- **署名与开源交付**：片尾画面与 `project.json` 完全一致（`策划 · 文案 WaterRun`，`取证 · 事实核对 · 视觉设计 · 场景实现 · 配乐 Gemini 4 Neon`，`配音 MiniMax speech-2.8-hd`，`读音回听 Whisper small`，`许可 GPL-3.0-or-later`，`开源视频 github.com/Water-Run/ft`），全量源码、事实出处、复核记录与复现命令均按 GPL-3.0-or-later 公开入库，无生成物、凭据或本机路径残留。

### 实际看过、听过的范围

- **看过的画面**：逐张高分辨率目视检查 r1（53 帧）与 r2（70 帧）全片每 3–4 秒接触表、29 张重点修补帧、终版改动 5 帧（`o2`/`o5`/`c7`/`x8`/`credits`）、最终编码 `dshu-2026-12-update-zh-1080p60.mp4` 直接解码抽出的 6 个代表时刻帧，以及 16:9 / 4:3 两版终版封面。
- **听过的声音**：分段直听完整条 `out/zh/audio_voice.wav` 旁白（全部 57 句，含 r2 重配 `b4`「1214」与终版重配 `o2`「981 个 Star」），并经 Whisper `small` 全量回听核对无漏字。
- **未覆盖边界**：当前无头环境中未以 1x 实时连续播放完整 `3:27` 成片 MP4 的视听合流，最终观感由策划者 WaterRun 审看后于 2026-12-26 直接发布确认。

## 发布

- **哔哩哔哩**（`zh`）：[https://www.bilibili.com/video/BV1YTS5zBEqa](https://www.bilibili.com/video/BV1YTS5zBEqa)
  - 平台公开标题：`DSHU: 首月 更新汇总(2026.12.26)`（UP 主 `WaterRun`）
  - 实际发布时间：`2026-12-26 10:27:25+08:00`（平台显示时长 `208s`）
  - 简介核实：已说明为 DeepSeek Harness Uncensored（DSHU）一个月更新内容总结，注明视频按 GPL 开源并附仓库地址 `https://github.com/Water-Run/deepseek-harness-uncensored` 与 `https://github.com/Water-Run/ft`
- **YouTube**：未核
- **开源仓库可访问性**：2026-12-26 已实测 `https://github.com/Water-Run/ft` 为公开可访问（`PUBLIC`）。
- **冻结说明**：本片已按 [发布与收尾 · 发布后冻结](../../../docs/guides/release.md#发布后冻结) 冻结，成片、源码、配音与配乐不再改动；后续反馈记入评价与复盘，未经策划者明确要求重做不解冻。
