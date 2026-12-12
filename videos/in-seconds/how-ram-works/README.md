# 128 秒了解内存是怎么工作的，以及它为什么这么快

在恰好 128 秒内，以单个字母 `'A'`（`01000001`）的读取与改写为线索，面向更广泛的普通观众讲清主内存（DRAM）怎样用「1 个电容 + 1 个晶体管」存储与按行列读取数据，以及它为什么比固态硬盘和机械硬盘快成百上万倍。只做中文。

系列：[XX 秒速通](../README.md)。只遵守系列说明里写明的共同约定，其余按本片的对象设计。本片的阶段、署名、发布与评分记在 `project.json`，事实依据在 `research/FACTS.md`，文案只在 `src/js/script.js`。流程与规则见仓库的 `docs/`。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | 预览 r2（按策划者对 r1 的反馈完成全片对抗复盘、转场与 4 个主场景叙事/Bug 重构，通过全套检查并产出有声预览 `out/zh/preview-r2.mp4`） |
| 下一步，依赖什么 | 等策划者审阅 `out/zh/preview-r2.mp4`：如仍需修改（或决定调整开场 `o2 → oT → o3` 旁白顺序重审文案）则进入下一轮；如确认通过则渲染 1080p 60fps 正式片、双封面并过 `check.js --final` |
| 等待策划者的事 | 审阅第二轮有声预览 `out/zh/preview-r2.mp4`（960×540 · 30fps · 128.00s） |
| 本次会话的角色 | 准备方 + 制作方（`Gemini 4 Neon`，完成取证实验、文案、审片页、全片配音回听、6 场场景实现、128 秒配乐混音、自对抗审查与 r1 预览） |

## 简报

- **目标观众已有的知识**：用过电脑或手机，知道「内存条」和「硬盘」是两样东西、内存断电会丢数据、内存比硬盘快；不假设观众懂电路、缓存层级、十六进制或操作系统虚拟内存。
- **看完能回答的一个核心问题**：内存（DRAM）是怎么存下 0/1 并把指定字节读出来的，以及它凭什么比硬盘快几百到几万倍？
- **用哪个具体例子走完解释，关键因果与边界是什么**：
  - 贯穿例子：在这台电脑（DDR5-5600 + NVMe SSD）上读取字母 **`'A'`**（`0x41` = `01000001`，占 8 个相邻单元），连同紧挨的 **`"ABCDEFGH"`**（8 字节 = 64 位），以及将 `'A'` 就地改写为 `'B'`（仅翻动 2 比特）。
  - 关键因果：1 个微型电容 + 1 个晶体管开关 → 电容漏电须周期补电、断电清空（DRAM 的「动态」）；行号+列号直达网格（随机存取）→ 开行放出电荷会耗光原状态 → 放大器拉成 0/1 并同时回写与锁进「行缓存」→ 64 位宽总线 + DDR 上下沿双传，带来纯电直达与高带宽。
  - 边界：CPU 片内 L1 缓存用 6 晶体管 SRAM（本机实测 1.6 ns），但太贵太大只能做几十 MB；硬盘断电不丢、容量大，却慢成百上万倍；DRAM 以断电即失换来几十 GB 的纳秒级工作台。
- **逐章怎样推进，各章的答案**（本系列无章节卡，按 128 秒定长分 5 段 + 7.5 秒无旁白片尾）：
  1. `open`（0–21 s）：抛出同机实测反差（129 ns vs SSD 112 µs 近 900 倍 vs 机械硬盘半圈 417 万 ns），落片名卡，点明内存是没有转动部件的硅芯片。
  2. `store`（21–45.5 s）：答「怎么存」——芯片内部行列网格、1 电容 + 1 晶体管、`'A'` 占 8 格、电容漏电需几十毫秒补电、断电清空即 DRAM 的「动态」。
  3. `read`（45.5–75 s）：答「怎么读」——行列坐标直达（随机存取）、开整行、破坏性读取由放大器拉成 0/1 并写回、整行留进「行缓存」、按列取出 `'A'` 与相邻字节送往 CPU。
  4. `fast`（75–109.5 s）：答「为什么这么快」及边界——① 纯电直达无机械等待、不像闪存须整块擦除而是按字节就地翻动；② 整行预开在行缓存 + 64 位并行 + DDR 上下沿双传（本机实测 29 GB/s）；对照 6 晶体管 SRAM（L1 1.6 ns，太贵太大）说明定位。
  5. `end`（109.5–120.5 s）：一句总括，合答「怎么工作」与「为什么快」。
  6. `outro`（120.5–128 s）：7.5 秒无旁白片尾名单。
- **决定不讲的材料与理由**：虚拟内存与页表（TLB）、多 Bank Group 交错调度、DDR5 On-Die ECC 与 PMIC、Rowhammer 安全攻击——均为进阶实现，在 128 秒面向大众的入门速通中会大幅拉高认知负担（见 `research/FACTS.md`「没有进入成片的事实」）。
- **时长上限与语言**：恰好 **128.0 秒**（`check.duration: [127.9, 128.1]`），只做中文（`zh`）。
- **策划者的要求（原话、日期）**：
  - 2026-10-20（记自 `videos/catalog.json`）：策划者要求由独立片移入「XX 秒速通」，定长 128 秒。
  - 2026-10-23（系列共同约定，见 `videos/in-seconds/README.md`）：「这个速通系列明确是更加入门, 普及化的, 要低认知负担, 如果用户很有水平那他看的是别的系列, 比如数据库引擎之类的. 面向更广大的群体。」
  - 2026-12-11（本次会话原话）：「计划实现: 128 秒了解内存是怎么工作的，以及它为什么这么快」「提供到: 审片HTML」；审片后定案原话：「温柔学姐 / 硅晶脉动 / 视觉1 / 实现Preview吧」——选定 MiniMax `speech-2.8-hd` `Chinese (Mandarin)_Gentle_Senior`（语速 1.08）、方向 A「硅晶脉动」（128 BPM · D Dorian）、方向 1「阻焊绿板与铜线剖面」（PCB Architectural Blueprint），进入全片实现与 r1 预览。

## 设计

本轮已产出并落盘三套独立视觉方向关键帧源码（`src/design/dir1.html`–`dir3.html`，各含 `title`、`read`、`fast` 3 张 1920×1080 静帧，不沿用系列起点配色，遵循 F16/F21）、三首 60 秒程序合成配乐小样（`tools/audition_music.py`）与五个避开近期已用音色的中文配音试听（`tools/audition_voices.py`），统一汇总至 `out/audition/index.html`（由 `tools/build_audition.py` 生成）：

- **三个视觉方向（比较不同解释方法）**：
  1. `dir1.html` 阻焊绿板与铜线剖面（实物逐级剖切：288 针 UDIMM → 阵列 → 1T1C 剖面 → 64 位金手指；`#0F291E` / `#E5A93B` / `#F5F6F2`）。
  2. `dir2.html` 硅晶显微与白纸图谱（专利电路与 6T SRAM / 1T1C DRAM 物理比例对照；`#F7F8FA` / `#101E33` / `#0052CC`）。
  3. `dir3.html` 示波器与逻辑分析仪（纳秒时间轴四通道实时波形与 DDR 双沿眼图；`#11161B` / `#18C9A4` / `#E8922D`）。
- **三个配乐方向**：方向 A「硅晶脉动」（128 BPM · D Dorian，低/中/高 `-3.0 / -3.1 / -21.1 dB`）；方向 B「微秒圣殿」（96 BPM · F Lydian，`-4.9 / -1.7 / -24.5 dB`）；方向 C「双沿总线」（112 BPM · A Aeolian/C Maj，`-3.7 / -2.4 / -27.0 dB`），均 0 削波。
- **五个配音候选**（MiniMax `speech-2.8-hd`）：`male-qn-jingying-jingpin`（1.08）、`Chinese (Mandarin)_Gentle_Youth`（1.12）、`male-qn-daxuesheng-jingpin`（1.16）、`danya_xuejie`（1.10）、`Chinese (Mandarin)_Gentle_Senior`（1.08）。
- **实际看听与自对抗审查范围**：
  - **配音（亲耳听完）**：5 条候选最终版均已亲耳回听（首轮听出原 v3 `junlang_nanyou` 有平翘舌口音已换 `male-qn-daxuesheng-jingpin` 并提速至 1.16；原 v4 气口偏重已换 `danya_xuejie`；v2 提速至 1.12；全部多音字 `行号/整行/行缓存` 与缩写 `DDR/GB` 读音准确）。
  - **配乐（亲耳听完 + 数值自检）**：3 首 60 秒小样均已亲耳回听并检查三频段占比（首轮 m1 低频 `-2.1/-4.2 dB` 偏重，已回调至 `-3.0/-3.1 dB`，三首均 0 削波）。
  - **关键帧（两轮逐张目视审查 + `look.js` 9/9 通过）**：首轮逐张目视查出并修掉 dir1 折线压字与箭头穿字、dir2 坐标折行与线穿字、dir3 文本碰虚线与右留白偏紧及所有 `<24px` 字号；二轮 `look.js` 9/9 报「问题：无」，且已对二轮 9 张 1080p PNG 逐张目视复看确认全部清晰无误。
- **r1 预览定案实现与自对抗审查（2026-12-11）**：
  - **视觉与 6 场实现**：落盘「阻焊绿板与铜线剖面」样式表 `src/css/style.css`、128 BPM 节拍网格与 32 ms 电容刷新计 HUD（`src/js/config.js`）、实物比例 DDR5 288 针 UDIMM 与 1T1C 复用部件（`src/js/parts.js`）、全部 6 场场景（`s0_open.js`–`s5_outro.js`）及 16:9/4:3 双版式封面 `src/cover.html`。
  - **配音与 128 秒硅晶脉动配乐**：按选定音色 `Chinese (Mandarin)_Gentle_Senior`（1.08×）合成全部 24 条 cue（22 条旁白 + 2 条静默），逐句亲耳回听发现并修复 `f3` 开头停顿；重写 `tools/music.py` 实现 128 秒 D Dorian 硅晶脉动（含 `s5` 断电抽空鼓组低音、`f3` DDR 高八度抬升与片尾纯净 Dm9 收束），混音综合响度 `-18.8 LUFS`、峰值 `0.657`、0 削波、68 个音效事件 / 9 种，并亲耳抽听 4 段关键混音切片。
  - **全套自动检查与目视复核**：`check.js` 全项通过、`margin.js` 24/24 全通过、`overlap.js` 零文字碰撞、`readable.js` 零静态文案超下限（仅两处 `countTo` 滚数动画），两轮逐帧审阅全部 4 张联系表（32 帧），`preview.js --round r1` 渲染 `out/zh/preview-r1.mp4`（3840 帧，0 个 ≥2s 静止段）。详情见 `review/NOTES.md`。
- **r2 自对抗重构与预览迭代（2026-12-12）**：
  - 针对 r1 实际成片抽取 64 帧（每 2 秒一帧）彻底复盘，修复了慢速横切转场腰斩文字、开场片名卡滞留与半屏留空、对数条弱化 873× 差距、`s1_store` 前 4 秒右半屏空白/孤字断行/锯齿点脱轨与红线压字/断电局部亮绿、`s2_read` 提前剧透 `ROW 04` 与行缓存/放大器波形缺标尺/`r6` 8 比特到 8 字节逻辑断层、`s3_fast` 提前堆砌闪存与 DDR/改写 `0` 误用报错红/`f6` 连续 4 秒空柱图表，以及右上角 HUD 进度条贴字脚等问题，并从 `project.json` 移除了未实际运行的 `Whisper small` 署名。
  - 重检结果：`check.js` 全部通过、`margin.js` 24/24 全通过、`overlap.js` **共 0 处碰撞**、`blank_check.py` 0 空画面 / 0 稀疏画面、`preview.js --round r2` 产出 `out/zh/preview-r2.mp4`（0 个 >2.5s 静止段），并从实际 MP4 抽帧 21 帧目视复核无误。详情见 `review/NOTES.md`。

## 交付

尚未进入正式渲染与交付阶段。

## 评价与复盘

尚未发布。

## 复现

```bash
node kit/tools/script-review.js videos/in-seconds/how-ram-works check   # 核对当前稿本的人工确认
node kit/tools/tts.js     videos/in-seconds/how-ram-works               # 合成旁白，更新时间线
node kit/tools/check.js   videos/in-seconds/how-ram-works               # 制作期总闸门
node kit/tools/audio.js   videos/in-seconds/how-ram-works               # 混音
node kit/tools/render.js  videos/in-seconds/how-ram-works               # 渲染
node kit/tools/finish.js  videos/in-seconds/how-ram-works               # 封装成片
node kit/tools/covers.js  videos/in-seconds/how-ram-works               # 封面
node kit/tools/check.js   videos/in-seconds/how-ram-works --final       # 交付前总闸门
```
