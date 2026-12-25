# DeepSeek Harness Uncensored 12 月更新汇总：一个月十版进化

DSHU（DeepSeek Harness Uncensored）发版一个月的更新汇总视频：总结从首发版 `v2026.11.23.0` 到 `v2026.12.25.0` 的 10 次版本更新，涵盖破甲内核、上游内核、REA / Kuna 与知识库、实验转正、PowerShell 防误删、全新安装/卸载器与黑化欢迎页、独立更新中心、余额统计、模式拖拽与模型来源提示。中文。

系列：[开源项目](../README.md)。沿用上期首发片 [deepseek-harness-uncensored](../deepseek-harness-uncensored/README.md) 的真实 DSHU 视觉体系与配乐风格（策划者 2026-12-25 明确要求），其余按本片更新内容独立设计。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | **预览 r2 已出片并推送**：已按 2026-12-26 审片意见完成 1:1 源码级重绘（安装器、卸载器、欢迎页、更新中心及全套设置页）、最新模型示例更新（GPT-6.3 / Claude Sonnet 5.6）、`b4` 1214 读音重配与全量零溢出修正，`preview-r2.html` / `preview-r2.mp4` 已就绪 |
| 下一步，依赖什么 | 等待策划者 WaterRun 审看 Preview r2 并确认是否进入 1080p 60fps 正式片渲染及署名细节 |
| 等待策划者的事 | 审看 `out/zh/preview-r2.html`（或 `preview-r2.mp4`），并确认片尾是否需补充上期视觉/配乐基础署名（`Claude Opus 5.5`）或另有前置记录 |
| 本次会话的角色 | 准备方 + 制作方（Gemini 4 Neon） |

## 简报

- 目标观众已有的知识：用过或听说过 DeepSeek Harness Uncensored（DSHU）或 DeepSeek Harness（DSH），关心 11 月 23 日首发后一个月内到底升级了哪些核心能力与交互体验。
- 看完能回答的一个核心问题：发布一个月、更新 10 个版本之后，DSHU 从首发版进化到了什么程度？
- 逐章推进：
  - 开场：979 Star 逼近 1K 小目标、一个月 11 个正式版 / 10 次版本更新（总版本时间链条）。
  - 01 核心：破甲内核切换 `dsh-purge Community`（`v1.7.20` → `v1.8.24` 升级 6 次，含 1214 后密集跟进）→ DSH 上游内核 6 次更新（`0.2.2-rc.5` → `0.3.0-rc.5`，带入 Computer Use、远程等）→ REA 内核 4 次更新（`6.9.0` → `7.2.0` + 7.0 引入随包 Kuna `1.1000`）与两大知识库（Seep、PayloadsAllTheThings）→ 提示词优化与主动调用开关、实验性功能转正及移除网安目标保护、`$HOME` 误删事故后的 PowerShell 误删保护。
  - 02 样式和交互：全新鲸鱼黑化安装器与独立卸载器、欢迎页黑水灌满与鲸鱼挣扎动画、双栏独立更新中心 → 余额统计优化（时间范围、虚线指示线、双端可拖动时间条与 1214 消耗观测）→ 模式拖拽排序与新对话默认模式、Linux 桌面能力补齐、空框方向键召回历史提示词、GPT/安全围栏模型检测提示、写作模式等样式打磨。
  - 收尾：全部打包进 `2026.12.25.0`，GitHub Release 下载，标语收束。
- 时长与语言：中文（`zh`），实际成片时长 3 分 27 秒（208.0s，`check.duration: [120, 240]`）。
- 策划者的要求（原话、日期，2026-12-25）：
  > 考虑dshu更新介绍视频. 稿件我准备重写. 和我整理更新项和事实等, 比如REA从啥啥版本到啥啥, 更新了多少个版本, 简述内容变更, 等等

  > 多少次这些 要有时间链条之类的效果

  > 开始制作 仿照DSHU原版介绍视频的真实DSHU风格, 以及配乐即可. 提供我Preview

  - 2026-12-26 Preview r1 审片反馈（原话）：
    > 样式要完全一致的对齐DSHU真实样式, 而不是你瞎做, 尤其是安装器 欢迎, 绝对一比一复刻(页面可以参考之前为了展现有优化)
    > 模型示例之类的都用最新, 都6.3了还什么5.4
    > Bug很多我不一一列举 自己逐帧检查修复
    > 重叠bug, 跑到外头...
    > 仅跟进 -> 后续计划仅跟进
    > 最后那个1214念的不流畅
    > 深度优化迭代下一版本 本版本推送

  文案为策划者 WaterRun 基于事实清单亲自重写并在同日会话中逐字确认的终稿（见 `review/NOTES.md` 与 `review/approval.json`）；署名记为 `credits.people`「文案：WaterRun」，片尾合为「策划 · 文案」。

## 设计

沿用上期 DSHU 首发片的视觉语言与配乐骨架，面向本片「一个月十版演进」的叙事重新设计全套场景与部件：

- **舞台与材质**：DSHU README 同款浅色渐变舞台（`stagebg` 随当前模式色 `--mc` 变化，叠极细噪点颗粒），窗口为带多层阴影与顶沿高光的浅色玻璃卡片，注解用深色磨砂玻璃，3D 全部采用统一 2600px 透视的 CSS 变换（`check.style.flat: false`）。
- **四条贯穿式「时间链条」**：呼应策划者「多少次这些要有时间链条之类的效果」，为四个版本维度定制发光推进轨道与逐节点点亮动画：
  1. 开场：DSHU 11 个正式版 / 10 次更新主链（`11.23.0 → 12.25.0`）；
  2. 核心-破甲：`原版 MIT e1d8e590` 断链切换 `dsh-purge Community v1.7.20 → v1.8.24`（6 次升级、高亮 1214 后四连发区间）；
  3. 核心-内核：`DSH 0.2.2-rc.5 → 0.3.0-rc.5`（6 次升级，末尾升出 Computer Use 与远程面板）；
  4. 核心-逆向：`REA 6.9.0 → 7.2.0`（4 次升级、工具数 255 → 288，在 `7.0.0` 节点弹起随包 `Kuna 1.1000`）。
- **1:1 源码级复刻 2026.12.25.0 真实 UI**：直接移植 DSHU 源码实现 `src/js/ink_real.js` 与各场景界面——Windows 安装器 1:1 移植 `apps/desktop/installer/ink.h` 与 `brand.h`（6 段 54° 拉丝银渐变、4 姿态挣扎鲸鱼、72 点多谐波有机渗黑遮罩、11 路泪滴墨珠抛射与完成态深色切换）；独立卸载器 1:1 移植 `uninstaller-ui.h`（24° 拉丝暗金顶栏与卸载完成页）；首次启动欢迎页 1:1 移植 `ink-motion.ts`、`ink-flow.ts`、`WelcomeNotice.tsx` 与 `onboarding.css`（左入黑水浪潮、4 道高光丝、17 粒飞溅墨滴、波浪液面翻转鲸鱼、矢量拉丝金属 `DSHU` 与径向吞没落定）；双栏独立更新中心 1:1 对齐 `update-card.css` / `update-center.css`；余额页、模式设置页、模型来源菜单/弹窗（最新 `GPT-6.3`、`Claude Sonnet 5.6`）与写作资料配置页 1:1 对齐真实截图。
- **声音**：沿用上期选定的「流明」（112 BPM，E 小调 `Em9 → Cmaj9 → D6/9 → Bm7`）电子空灵配乐音色，重写 `tools/music.py` 适配本片 9 个场景的起落与章节卡换气；配音沿用 `MiniMax speech-2.8-hd` 的 `Chinese (Mandarin)_Warm_Bestie` × 1.1。

## 复现

```bash
node kit/tools/script-review.js videos/open-source-projects/dshu-2026-12-update check
node kit/tools/tts.js     videos/open-source-projects/dshu-2026-12-update
node kit/tools/audio.js   videos/open-source-projects/dshu-2026-12-update
node kit/tools/check.js   videos/open-source-projects/dshu-2026-12-update
node kit/tools/preview.js videos/open-source-projects/dshu-2026-12-update --lang zh --mix --round r1 --scale 0.5 --fps 30
```
