# 校对与自查记录

## 文案确认（第 1 稿 · 2026-12-25）

- 语言：`zh`
- 校对稿：[script.zh.2662761d027dec567f924935872b5379b1d3d7504309a1a746bc31bd3f69e79a.md](script.zh.2662761d027dec567f924935872b5379b1d3d7504309a1a746bc31bd3f69e79a.md)
- 内容 SHA-256：`2662761d027dec567f924935872b5379b1d3d7504309a1a746bc31bd3f69e79a`
- 确认者：WaterRun
- 确认时间：`2026-12-25T23:29:28+08:00`
- 依据：WaterRun 在 2026-12-25 会话中基于事实清单亲自重写全文、对照核对结果补定最终词句（「1K Star 的小目标」「停更破甲效果不佳」「模型现在也会检测，妄想破 GPT 的甲会给出提示」，收尾精简直入 `2026.12.25.0` 与标语），并明确指示「开始制作 仿照DSHU原版介绍视频的真实DSHU风格, 以及配乐即可. 提供我Preview」。`script.js` 逐字照录确认稿，仅按单行字幕宽度（≤ 26 字宽）拆分 cue，不改变任何词句含义。

## 文案微调确认（第 2 稿 · 2026-12-26）

- 语言：`zh`
- 校对稿：[script.zh.9b05d7a12d3f6d52d1cc4dc639675ec44b9bbda26fda3a6d7d98d7cc08ea5a51.md](script.zh.9b05d7a12d3f6d52d1cc4dc639675ec44b9bbda26fda3a6d7d98d7cc08ea5a51.md)
- 内容 SHA-256：`9b05d7a12d3f6d52d1cc4dc639675ec44b9bbda26fda3a6d7d98d7cc08ea5a51`
- 确认者：WaterRun
- 确认时间：`2026-12-26T09:30:48+08:00`
- 依据：WaterRun 在 2026-12-26 会话审看 Preview r2 后明确指示「Star更新了, 现在九百八十多了」「修好 直接出成片吧」。经 `gh api repos/Water-Run/deepseek-harness-uncensored` 实测 `stargazers_count: 981`，仅更新 `o2` 句 `979 → 981`，其余 56 句一字未动。

## 读音与配音核查

- **合成配置**：MiniMax `speech-2.8-hd`，音色 `Chinese (Mandarin)_Warm_Bestie`，语速 `1.1`，共 57 条 cue，总时长 `208.62s`（3:28），有效语速中位 `4.94 字/秒`、最高 `6.01 字/秒`（0 条过快 cue、0 条超时长 cue）。
- **Whisper 自动回听**：运行 `kit/tools/asr.py` 时因本机 `.venv` 中 PyAV 与 `faster_whisper/audio.py` 的 `metadata_errors` 参数不兼容报错，未改动共享目录 `kit/`，改为由 `.venv` Python 直接读取 `out/zh/audio_voice.wav` 降采样至 16 kHz 后调用 `WhisperModel('small', device='cpu', compute_type='int8')` 完整转写全部 208.6s 旁白，逐句核对无漏字、无串句。
- **逐段实际听音**：分段直听完整条 `out/zh/audio_voice.wav`（`0–70s`、`70–100s`、`100–170s`、`170–203s`），确认专名与多音字读音自然清晰：`DeepSeek Harness Uncensored`、`1K Star`、`dsh-purge Community`、`v1.7.20`、`v1.8.24`、`1214`（一二一四）、`0.2.2-rc.5`、`alpha`、`0.3.0-rc.5`、`Computer Use`、`REA`、`Kuna`、`Seep`、`PayloadsAllTheThings`、`$HOME`（dollar home）、`PowerShell`、`拖拽`（tuō zhuài）、`缺省`（quē shěng）、`Linux`、`GPT`、`2026.12.25.0`、`GitHub Release` 均无错读、吞音或截断。
- **混音与电平**：`tools/music.py` 112 BPM E 小调「流明」风格配乐 + 116 个音效事件（含 31 个打字声、85 个非打字音效、7 种类型）；成片峰值 `0.592`（0 削波采样），集成响度 `-18.9 LUFS`（LRA `4.0 LU`），旁白 `-21.1 dB`，配乐 `-36.0 dB`（旁白下压至 `-38.1 ~ -43.3 dB`，片尾名单旁白 `-99.0 dB`）。

## 预览与自查（r1 · 2026-12-25）

### 自动化门禁与扫描
- `node kit/tools/script-review.js videos/open-source-projects/dshu-2026-12-update check --lang zh`：通过。
- `node kit/tools/check.js videos/open-source-projects/dshu-2026-12-update --lang zh`：**全部 6 项通过**（文案校对、源码规则 13 文件、场景齐全 9 场景、时长与节奏 3:28、全片扫描 0 错误、音效覆盖 85 事件 7 种）；1 条非阻断 `[DENSE]` 提示位于 `t=162.5s`（模式设置页四张真实卡片）。
- `node kit/tools/overlap.js videos/open-source-projects/dshu-2026-12-update --lang zh --step 0.5 --workers 4`：仅余 5 处 `162.5–166.0s` 刻意浮于卡片之上的不透明白色「新对话缺省模式」下拉菜单（已标 `data-overlap-ok`），全片 0 处意外遮挡或文字相撞。
- `node kit/tools/preview.js videos/open-source-projects/dshu-2026-12-update --lang zh --mix --round r1 --scale 0.5 --fps 30 --workers 4 --encoder auto`：**通过**（`6259` 帧全部验证，**0 段 `≥2.5s` 画面静止**，生成 `out/zh/preview-r1.html` 与 `out/zh/preview-r1.mp4`）。
- `node kit/tests/screening.js videos/open-source-projects/dshu-2026-12-update --lang zh --round r1`：**通过**（实际解码帧、连续与边界定位、标记往返、粘贴、关页重开、含图备份恢复、播放、窄屏全部通过）。

### 自对抗审查发现与修正（共 2 轮视觉自检）
1. **符号与对比度修正**：首轮扫描清掉 `s0_open`、`s1_kernels`、`s2_reverse_kb`、`s3_prompts_guard`、`s4_install_update`、`s6_ux_more` 共 11 处 Unicode 符号（`★`、`✓`、`✕` 统一换为内联矢量 SVG 或纯文字）与 6 处低对比度色值（`#16a34a` → `#15803d`、`#DC2626` → `#991b1b`、`#64748b` → `#475569`）。
2. **余额页排版与字号修正（`s5_balance.js`）**：将时间范围切换胶囊移至标题下方避开右侧「打开配置文件」按钮；将「1214 极速雷霆大思考」深色提示卡移至左侧总额区下方彻底消除遮挡；将提示文字从 `22px` 调至 `23px` 以消除镜头微缩时的 `21.9px` 字号告警。
3. **空框与高潮节奏修正**：
   - `s1_kernels.js`：第 1 列破甲说明卡提前至 `T('c2')` 随外框同入，消除 28–36s 空白区域。
   - `s4_install_update.js`：安装器 100% 全黑与欢迎页黑水灌满高潮分别提前收拢，留足约 0.8s 稳态定格；提升欢迎页未灌满 `U` 字母底色对比度（`#94a3b8`），使灌满前后轮廓更清晰。
   - `s6_ux_more.js`：将模式卡片说明字号由 `22px` 提至 `23px`；提前 GPT「破甲可能不可用」阻断弹窗出现时机（`T('x8') - 0.55`），使 `178.5s` 完整清晰可见。
4. **切幕叠影与静止段消除**：
   - 修正 `s0_open.js`（`11.5s`）、`s6_ux_more.js`（`180.5s`）、`s7_outro.js`（`196.0s`）三处切幕时序，旧幕彻底退场后再进新幕，消除切幕半透明叠影（`overlap.js` 命中从 53 降至 5）。
   - `s1_kernels.js`（`26.0s` `c1`）与 `s2_reverse_kb.js`（`81.4s` `k4`）：消除 `freezedetect` 检出的两处 >3s 静止——`c1` 改为破甲说明卡随「破甲」先行入场、`e1d8e590` 节点随「破甲内核」点亮、原版起止标注衔接；`k3/k4` 改为 Kuna 反编译代码逐行输出（字号 `23px` 防微缩告警）、`k4` 紧接着分拍升起 `Seep` 与 `PayloadsAllTheThings` 两张知识库卡片并滚动计数（`345` / `144`）。
   - `s7_outro.js`：四平台安装卡片改为阶梯入场 + 依次高亮，避免收尾发布卡持续静止超过 3 秒。
5. **隐私路径排查**：扫描全目录文本文件，清除了 `README.md` 与 `research/MATERIALS.md` 中残留的本机绝对路径，统一改写为公开仓库相对路径。

### 人工实看边界说明
- 已逐张审看全片每 4 秒接触表（`shots/sheets/zh-every_01..03.jpg`，共 53 帧）与 6 帧关键修补点（`11.5s`、`128.5s`、`178.5s`、`180.5s`、`190.0s`、`193.0s`，`shots/sheets/zh-at_01.jpg`），并分段直听完整条 `audio_voice.wav` 旁白；尚未以 1x 实时完整播放 `preview-r1.mp4` 视听合流，待策划者审片确认。

## 预览与自查（r2 · 2026-12-26）

### 依据策划者 r1 审片反馈的全部重构与修正
1. **1:1 源码级复刻 DSHU 真实 UI（`src/js/ink_real.js`、`s4_install_update.js`、`s5_balance.js`、`s6_ux_more.js`、`style.css`）**：
   - **Windows 安装器**：直接移植 `apps/desktop/installer/ink.h`、`brand.h` 与 `render-installer-animation.ts` 的全部几何与物理算法——780×484 比例、6 段 54° 拉丝银灰渐变、4 姿态挣扎鲸鱼、72 点多谐波有机渗黑遮罩、11 路泪滴墨珠抛射与撞击反冲，完成后无缝翻入 `#151517` 深色完成页（路径、`立即启动`、`GitHub 仓库`、`完成`）。
   - **独立卸载器**：1:1 移植 `uninstaller-ui.h`——540×432 比例、6 段 24° 拉丝暗金顶栏、白底细黑进度条与「卸载完成」收尾页（含蓝圈焦点「关闭」按钮）。
   - **首次启动欢迎页**：1:1 移植 `ink-motion.ts`、`ink-flow.ts`、`WelcomeNotice.tsx` 与 `onboarding.css`——双层拉丝金属日/夜渐变、左侧黑水溪流与 4 道白色高光丝、17 粒碰撞水花、波浪液面与下落水柱、真实摆尾挣扎鲸鱼、矢量拉丝金属 `DSHU` 与 `U` 字逐级显影、径向吞没过渡、落定弹跳及「更自由的探索未至之境」「开始」按钮。
   - **双栏独立更新中心**：1:1 对齐 `update-card.css`、`update-center.css` 与 `update-center.webp`（41.5% 绿黑径向光晕与同心圆装饰、圆形关闭按钮、三按钮「取消下载 / 重新下载 / 暂停」）。
   - **设置页与写作模式**：余额页 1:1 对齐 `balance.webp`（将时间范围选择还原为真实的「侧栏曲线范围」下拉弹出菜单）；模式设置页 1:1 对齐 `mode-settings.webp`（真实底部分隔线与文档/拖拽手柄图标）；写作模式 1:1 对齐 `materials-writing.webp`（完整设置壳 + 分段选项卡 + 工作区栏 + 写作资料勾选清单）。
2. **模型示例全部更新至 2026 年 12 月最新**：模型来源菜单与「破甲可能不可用」阻断弹窗统一采用 `GPT-6.3`（OpenAI 2026-12-11 发布）、`Claude Sonnet 5.6`（Anthropic 2026-12-21 发布）、`DeepSeek-V4.1-Flash` 与 `Qwen3-Coder`。
3. **事实文字修正**：`s1_kernels.js` 上游 DSH 链条徽标由「仅跟进 rc 稳定线」改为「后续计划仅跟进 rc 稳定线」。
4. **全片容器溢出、边框裁切与压盖彻底清零**：
   - `parts.js` & `s1_kernels.js`：加宽加高 `.tc-bracket` 虚线高亮框（`164px` 高），底边留足余量包住 `12-15 .. 12-25 最新`，彻底修复虚线横穿日期文字。
   - `s3_prompts_guard.js`：调整「积极调用开关卡」与「实验性功能状态总览卡」高度至 `494px` 并收紧行距，消除底部行溢出卡外；调整 PowerShell 拦截条入场消除 `scrollWidth` 水平溢出。
   - `s5_balance.js`：优化曲线区与底部两行行距，消除「侧栏曲线范围」底部超出 `.settings` 10px 的裁切。
   - 新增全片 0.5s 步长 DOM 溢出/边框裁切审计脚本，最终报告 **`TOTAL UNIQUE LAYOUT ISSUES: 0`**。
5. **修复 `b4`「1214」读音停顿**：`script.js` 为 `b4` 增加 `tts: '让你更清晰地分析一二一四极速雷霆大思考。'`（不改动字幕与内容 SHA-256），仅重配 `b4` 一句（时长由 `4.31s` 缩至 `3.65s`），直接听音核实 `148.5–157.5s` 读音连贯流畅。

### r2 自动化门禁与视听核查
- `node kit/tools/script-review.js videos/open-source-projects/dshu-2026-12-update check --lang zh`：通过。
- `node kit/tools/check.js videos/open-source-projects/dshu-2026-12-update --lang zh`：**全部 6 项通过**（0 错误；总时长 3:27）。
- `node kit/tools/overlap.js ... --step 0.25 --workers 4`：除场景交叉淡变单帧与两处刻意悬停的白色下拉菜单（`143.75–145.25s`、`161.75–165.75s`，均标 `data-overlap-ok`）外，全片 0 处意外遮挡。
- DOM 全量溢出/裁切审计：`TOTAL UNIQUE LAYOUT ISSUES: 0`。
- 视觉人工抽查：已逐张核查全片每 3 秒接触表（`zh-every_01..04.jpg`，70 帧）+ 关键帧对比表（18 帧 + 6 帧，含安装器黑化、卸载器、欢迎页落定、更新中心、余额页、模式页、GPT-6.3 弹窗、写作页）。
- 音频核查：已直听重配后的 `b4` 句及前后衔接（`148.5–157.5s`），其余 56 句沿用 r1 全程听音确认过的缓存音频；尚未以 1x 实时完整播放 `preview-r2.mp4` 视听合流。

## 终版成片与封装验收（2026-12-26）

### 依据策划者 r2 审片反馈的最终修正与封面
1. **模型示例升级至 2026-12 最新**：`s6_ux_more.js` 中模型来源菜单将 `Qwen3-Coder` 替换为 `Qwen4-Max`，将菜单与「破甲可能不可用」拦截弹窗中的 `GPT-6.3` 更新为 `GPT-6.3 Astra`（保留 `Claude Sonnet 5.6` 与 `DeepSeek-V4.1-Flash`）。
2. **实时 Star 与下载数同步**：2026-12-26 实查 `gh api repos/Water-Run/deepseek-harness-uncensored` 为 `981` Stars、`237` Forks，安装包累计下载 `22,258` 次。同步更新 `script.js`（`o2`：`979 → 981`，导出新校对稿 SHA-256 `9b05d7a12d3f...` 并仅重配 `o2` 单句 `2.176s`，直听 `0–12s` 核实清晰自然）、`s0_open.js`（`981 Stars`、`98.1%`、`22,258`）与 `research/FACTS.md`。
3. **移除冗余后缀**：`s1_kernels.js` 破甲时间链 1214 高亮标签由「1214 发布后密集跟进（4 连发）」精简为「1214 发布后密集跟进」。
4. **更新中心风格封面（`src/cover.html`）**：按策划者「封面的风格有点类似更新页面那样」要求，1:1 沿用 DSHU 更新中心暗绿径向光晕 + 同心圆装饰 + 白色鲸鱼 + 浅灰日志卡 + 进度条语汇，分别设计 `16:9`（左右双栏）与 `4:3`（上下重排，非裁切），底部留足 15% 安全区；输出 2× PNG 与 1× JPG 共 4 个封面文件并高分辨率目视验收（修正首轮 16:9 左侧「更新」断行及 4:3 分隔线紧贴）。

### 正式渲染、封装与总闸门实测
- `node kit/tools/render.js ... --lang zh --workers 4 --encoder auto`：`1920×1080` `60fps` `mb=4` `h264_nvenc`，`verified frames=12473`（`207.89s`），耗时 `982s`。
- `node kit/tools/finish.js ... --lang zh`：
  - 音画长度：`12473` 帧 = `207.88s`（音频 `207.89s`，时间线 `207.89s`）；
  - 响度与真峰值（增益 `+3.4 dB`）：主混音 `I=-15.6 LUFS / TP=-1.5 dBFS`，仅旁白 `-15.2 / -1.5`，无配乐 `-15.3 / -1.5`；
  - 静止段（≥3s，不含字幕条）：**无**；
  - 空画面检查（2079 帧，中位占比 `59.5%`，最小 `14.82%`）：空画面 **无**，稀疏画面 **无**。
- DOM 全量溢出审计：`TOTAL UNIQUE LAYOUT ISSUES: 0`。
- 经验规则复核（`review/lessons.json`）：37 条全部结项（36 `pass`、1 `n/a`［F32］、0 `open`），`lessons.js check --final` 通过。
