# 128秒搞明白SVN: 中心化的代码管理

[XX 秒速通](../README.md) · 中文 · 128 秒

## 状态

2026-12-12，Gemini 4 Neon 接手制作方工作（前期取证、初稿与审片页由 GPT-6.3 Astra 完成）。WaterRun 选定方向 A、音色 V5、配乐 M1 交付 `r1`（100 秒）后，反馈信息量偏少、留白过多、叙事一般，并明确指示自主重构叙事与片长（100/120/128s）；Gemini 4 Neon 完成 **128 秒 `r2` 全面叙事重构**、Apache Subversion 1.15.0 扩展实测、全片重配重混与 `r2` 预览。2026-12-15 起 MiniMax M4 接手：按两位只读审查的报告修订 4 句旁白并重配，重写部件库、样式与六个场景，出 `r3` 预览；`r3` 终检又发现两处画面瑕疵，修正后重渲染为 **`r4`**。2026-12-24 WaterRun 指出 00:08 的 CVS 缺图注、00:14 有 bug，并要求自行深入迭代；MiniMax M4 修掉六处（CVS 图注、连线压字、纸页裁字与叠字、o3 纸页落点、签出纸页层级），在 Mac mini M4 上渲染出 **`r5`**。同日 WaterRun 要求把 CVS 图注写详细（现在的开发者基本没听说过 CVS）、再自我对抗迭代一轮并先推送；MiniMax M4 先查一手出处把图注改成三行、延长停留到 o3、修掉图注框高溢出，在 Mac mini M4 上渲染出 **`r6`**。r6 预览是 `out/zh/preview-r6.html` 与 `out/zh/preview-r6.mp4`（`preview-r1`–`preview-r5.*` 原样保留）。2026-12-24 WaterRun 答复「确认文案配音，出正式片」；MiniMax M4 改三处源码（HUD 回到系列起点规格、「文件锁」注解改为定义句、倒计时改为整块放大以修掉压住「秒」字），在本机完成正式渲染、封装与封面，出正式成片 `out/svn-zh-1080p60.mp4`（128.000 秒、1080p60、−15.8 LUFS）与仅旁白版、无配乐版、字幕、四张封面；`check.js --final` 通过，37 条经验规则全部有结论（pass 26、n/a 1、open 10）。成片已交 WaterRun 审看。2026-12-24 WaterRun 答复「同意交付，登记并同步片单」，随后给出哔哩哔哩链接（BV1R1Sxz3EfQ，18:01:38 发布），没有另写意见；MiniMax M4 登记交付与发布（`stage` 改为 `released`，填 `delivery` 与 `release`）并同步片单，详见「交付」与「发布」两节。人员与分工见 [project.json](project.json)。

## 简报

- 策划者 2026-12-12 初次指令：「实现视频 100秒搞明白SVN: 中心化的代码管理」。
- 策划者 2026-12-12 审片选定与原话：「《100秒搞明白SVN: 中心化的代码管理》 稿本 34afdb167970 · 画面 A · 音色 V5 · 配乐 M1」「先推送. 文案改成小张小林, 你也可以自主修改其它的, 如果有必要的话, 不过总体应该差不多. 提供我Preview.」「之前的Credit GPT-6.3 Astra.」
- 策划者 2026-12-12 审看 r1 后的重构指令：「另外 文稿你也可以自主优化 现在信息量太少了 导致过多留白. 比如冲突怎么解决 谁解决 SVN的简单历史 和Git区别 都没人带过之类的, 你看着改」「片长自主控制 100s 120s 128s都可以」「叙事很一般 完整的优化优化」
- 策划者 2026-12-24 审看 r4 后的迭代指令：「00:08 CVS应该有图注」「00:14 bug」「随便看两眼就有问题. 自己深入对抗迭代出一版本吧. 使用MacM4的算力」。
- 策划者 2026-12-24 审看 r5 后的迭代指令：「CVS图注更详细点, 现在的开发者基本完全没听说过是什么, 一个开源和没讲没区别」「与此同时再自我对抗审查迭代一轮, 确保消灭Bug. 本版本先推送」。
- 策划者 2026-12-15 授权与后续指令：「自我对抗迭代深入修复SVN的视频」「授权你极高的自主权, 你可以自主的完全修改视频, 不需要询问」；暂停时「额度不足. 暂停, 推送已经完成的半成品」，恢复时「可以继续开发实现视频」。

目标观众见过网页按钮、知道文件可以在自己电脑上保存，无须会写代码或熟悉版本管理工具。全片以 **128 秒**讲清四条主线：

- **痛点与历史（o1–o4）**：从两人同改网页被覆盖的痛点切入，交代 2000 年 SVN 为替代 CVS 发起、2004 年发 1.0、2010 年成为 Apache 顶级项目的来历，引出唯一中心仓库与「怎么防覆盖、冲突归谁解」两大主问题。
- **工作副本与伏笔（a1–a6）**：用同一个 `<button>下载</button>` 走完空库导入 r1、签出`*工作副本*`，并埋下「本机只存当前版本和改动，完整历史留在中心仓库」的架构伏笔，对照两人本地保存而中心仓库未变。
- **拦截与责任归属（b1–b5）**：小张先提交升至 r2，小林基于 r1 直接提交被拒（`E160028` `*文件过期*`），明确规则：**先提交的已落袋，后提交的必须自己来对齐**。
- **冲突解法与溯源（c1–c8）**：小林执行`*更新*`；先给不同行自动合并（`G`）对照，再看同一行`*冲突*`（`C`、7 行三方标记与 `.mine/.r1/.r2` 三份参考文件），明确决定权归后提交的小林；展示「只留一方（`mine-full/theirs-full`）」与「商量合写为`免费下载原图`」两种解法，分清 `svn resolve`（仍为 r2）与 `svn commit`（成 r3），最后小张同步并按 r2 溯源。
- **对比 Git 与立足之道（d1–d7）**：正面对比 SVN（`*中心化*`、断网可改不可提交 `E170013`）与 2005 年 Git（分布式、每人完整镜像、可离线提交）；再以递增整数版本号、单子目录签出与路径权限、以及二进制`*文件锁*`（`svn lock` / `E160039`）实测，收束于「用中心仓库管住秩序与权限，这就是 SVN」。
- **片尾（z1）**：最后 6.5 秒无旁白片尾名单。

具体实验条件、一手出处与逐句核查见 [FACTS](research/FACTS.md)。

## 交接

- [实验回显](research/lab/out_01_button.txt) 由 [01_button.py](research/lab/01_button.py) 实测 Apache Subversion 1.15.0 生成，涵盖主实验（同一行冲突与三份侧文件）、对照组（隔行自动合并 `G`）、不可达库实验（离线 `diff` 可用、提交报 `E170013`）与扩展实验（单子目录 `art/` 签出与 `svn lock` 阻拦提交 `E160039`）；画面数据由 [gen_data.py](tools/gen_data.py) 导出至 `src/js/data.js`。
- [唯一文案](src/js/script.js) 对应当前稿本 [script.zh.3f175e3786e95.md](review/script.zh.3f175e3786e95e49af1bd86396326f08087a8a9581b6a167de29707cc1989635.md)（内容 SHA-256 `3f175e3786e95e49af1bd86396326f08087a8a9581b6a167de29707cc1989635`；`r3` 起改过 o2、a4、c2、c4 四句，已按策划者的授权登记进 `review/approval.json`，未经逐句人工审看）。证据核查、术语、读音实听与各轮自对抗审查见 [审稿记录](review/NOTES.md)。
- 右上角「中心仓库版本表」在 `stale`、`update`、`conflict`、`resolve` 期间严格停在第 2 版，直到 `c7` 正式提交成功才跳至第 3 版，并在 `d2` 断网段切换红字提示。
- 交审预览是 `out/zh/preview-r6.mp4`（960×540、30 fps、3840 帧、128.00 秒，H.264 + AAC）与同名 HTML；`preview-r1.*` 至 `preview-r5.*` 保留供对比。
- 正式成片是 `out/svn-zh-1080p60.mp4` 与仅旁白版、无配乐版、字幕、四张封面（规格与哈希见「交付」）。
- 本会话只修改 `videos/in-seconds/svn/` 目录下文件；登记交付时按策划者选定的方式在独立工作区同步片单，只改本片条目并重新生成 `videos/README.md`、`videos/CREDITS.md`、`videos/in-seconds/README.md`，没有提交别的会话未提交的改动，也没有动其他视频目录。

## 设计

延续策划者选定方案：**画面 A（跟着按钮走）+ 音色 V5（`male-qn-jingying-jingpin`，1.06 语速）+ 配乐 M1（两边落笔）**。

- **视觉系统（`src/css/style.css`、`src/js/parts.js`）**：严格采用方向 A 八色档案蓝图调色板（暖纸色 `#FAF7EE`、深档案蓝 `#142E57`、钢蓝 `#315891`、淡蓝 `#CCDBED`、钴蓝 `#2353AC`、朱红 `#BD3D1D`、暖桃 `#FFD6B6`、纯白 `#FFFFFF`），平涂无圆角阴影、无 Emoji。中心仓库文件柜作为贯穿主角，配合显示 HTML 文字的工作副本电脑、终端条与平涂几何锁具，和 M1 左右声部应答呼应。
- **常驻仪表（`src/js/config.js`）**：底部 128 秒进度标尺、左上倒计时与 `SVN` 徽标、右上「中心仓库版本表」。
- **六场叙事节奏（128.00 秒，旁白 111.2 秒，占片尾以外的 121.5 秒约 92%）**：`s0_open`（0–18.0s）→ `s1_copies`（18.0–40.0s）→ `s2_commit`（40.0–57.5s）→ `s3_update`（57.5–91.5s，M1 在 `c6` 处乐段升调）→ `s4_history`（91.5–121.5s）→ `s5_outro`（121.5–128.0s，6.5 秒无旁白片尾）。
- **封面（`src/cover.html`）**：按方向 A 档案蓝图与三版中心仓库文件柜独立排布 16:9（1920×1080）与 4:3（1600×1200）两版，标示 `128 秒搞明白 SVN`。

## 复现

仓库根目录执行。制作源码按 GPL-3.0-or-later 提供。需要仓库 JS 依赖、字体、Chrome、Python、NumPy、ffmpeg 和 ffprobe。实测回显和 `src/js/data.js` 已保留，重做实验才需要 SVN 命令行。

```powershell
$v = "videos/in-seconds/svn"
python "$v/research/lab/01_button.py"
python "$v/tools/gen_data.py"
node kit/tools/script-review.js $v check --lang zh
node kit/tools/tts.js $v --lang zh
node kit/tools/audio.js $v --lang zh
node kit/tools/check.js $v --lang zh
node kit/tools/overlap.js $v --lang zh --step 0.25 --min 0.4 --workers 1
node kit/tools/readable.js $v --lang zh
node kit/tools/margin.js $v --lang zh
node kit/tools/render.js $v --lang zh      # 1080p60、7680 帧 → out/zh/video.mp4
node kit/tools/covers.js $v --lang zh      # 四张封面
node kit/tools/finish.js $v --lang zh      # 三个 MP4 与字幕 → out/
node kit/tools/check.js $v --lang zh --final
```

预览轮的文件（`out/zh/preview-r1.*` 至 `preview-r6.*`）原样保留供对比，打开 `out/zh/preview-r6.html` 可逐帧审片；正式成片与封面在 `out/` 下，规格与哈希见「交付」。`render.js` 之后要先重跑 `audio.js` 与 `covers.js` 再 `finish.js`：混音、封面与渲染都绑定源码快照，源码改过而记录过期时 `finish.js` 会拒绝封装。

在另一台机器上远程渲染时，渲染脚本要落盘后执行，并让标准输入指向空设备（`bash <脚本> < /dev/null`）：ffmpeg 会从继承的标准输入里读交互命令，脚本经管道喂进去时可能卡死（原因与处理见 [审稿记录](review/NOTES.md) 的 r4 渲染一节）。r5、r6 在 Mac mini M4 的临时工作目录里渲染（r6 复用 r5 的目录，只同步改动的源文件）；macOS 上渲完要查 Chrome 留下的 crashpad / GoogleUpdater 守护进程，它们会让 `render.js` 迟迟不退出（见 [审稿记录](review/NOTES.md) 的 r5、r6 渲染两节）。

## 交付

成片、规格与哈希（数字都在最终编码的文件上测：`ffprobe` 与 `finish.js`）：

| 文件 | 规格 | 字节 | SHA-256 |
|---|---|---|---|
| `out/svn-zh-1080p60.mp4` | zh，128.000 秒，1920×1080、60 fps、7680 帧，H.264 + AAC 48 kHz 立体声，−15.8 LUFS、真峰值 −1.4 dBFS | 35,292,684 | `2a3b83bdd98713644826385a02ac94964413a742ac55d5c4c92f84483e462ad4` |
| `out/svn-zh-1080p60-voice-only.mp4` | 同上，仅旁白 | 34,741,707 | `94b5f13cef96cb158b7c3b1e2a53400b969bc090f69b6ead9a9872a733884069` |
| `out/svn-zh-1080p60-no-music.mp4` | 同上，无配乐 | 35,013,265 | `ea975427ce7068a4a16c2f9b0c6b60b98f27a0ca116840e835af650b382b5ca5` |
| `out/svn-zh.srt` | 30 条字幕 | 2,848 | `7ef01e19b5cd55cae2b051789d6c64a64bc2f3f03a454f5f1085c3dad568ef9c` |
| `out/cover-zh-16x9.jpg` | 1920×1080 | 301,445 | `e740e56a8da2bd1b36f6d37ee385206fde0af96c06a75ab6d85c71349b2ea0de` |
| `out/cover-zh-16x9-3840x2160.png` | 3840×2160 | 313,476 | `db250726572d358d261655cd9579509d9dd99a84555ce500f7a54369e005e028` |
| `out/cover-zh-4x3.jpg` | 1600×1200 | 274,870 | `6f387cc6c4c3dd17802223822f5e053d72e653af103fdb3bb000ab08778f70e6` |
| `out/cover-zh-4x3-3200x2400.png` | 3200×2400 | 262,063 | `88086d91ff5a2013332ec33e1cf33af1c6d9ceb816e7b964a1047b3a566ce557` |

**闸门**：`check.js --final` 全项通过（文案校对、源码规则 11 个文件、6 个场景齐全、时长与节奏、全片扫描、署名登记与片尾名单、交付物）。提示 1 项 `[DENSE]` t=123.0s（片尾名单同时可见 17 段文字），保留。

**记为 open 的经验规则（10 条）**，由策划者决定是否接受：

| 规则 | 为什么交付时没有结论 |
|---|---|
| F04 看得完，也看得懂 | `readable.js` 量到 168 段文字、0 段低于下限；「一步机制做完后的理解时间」要以正常速度连续观看判断，本会话只能看帧 |
| F05 运动解释关系 | `scan.js` 的 ZOOM 0 报错；连续观看代表机制段、与近期两部片子并排比较动作，未做 |
| F06 声音有存在感 | 配乐为本片所写、音效 239 个事件 7 种、三版已封装并测得响度；连续试听三版未做（听不到声音） |
| F12 读音与语义断句 | r3、r4 用 `asr.js` 回听 30 句全部听到；「Git」（d1、d3）与 c4、c5 句末「小林」读音待人耳确认；本轮未跑 `asr.js` |
| F16 视觉取自讲解对象 | 视觉是策划者选定的方向 A 自建体系，没有取自 Subversion 官方材料，也没有做官方页面截图并排比对 |
| F17 配音有精神 | 音色由策划者在审片页选定；成片后连续试听语气未做（听不到声音） |
| F21 每部片子自成一体 | `check.js --final` 的「自成一体」项通过；与近期两部片子并排看关键帧、并排听开头未做 |
| F24 镜头服从内容 | CUT、CAPZONE 0 报错，另量过全片没有带文字的元素伸进字幕条；镜头动作是否抢眼要连续看，未做 |
| F25 画面不被文案捆住 | 有 6 处画面文字与同一时刻的台词意思相同（o4 问题卡、a4 两个标签、b5 两人状态标签、c5「决定权 · 后提交的小林」、c7 两条终端标签、d7 箭头上的「秩序」「权限」）；是 r1 起的版式且 `expect.zh.json` 要求其中几处在场，未改 |
| F30 出现、消失、高亮都有过渡 | 源码走查找到三处即时切换：d6 的 hero.bin 行高亮用类名硬切、右上角版本表槽位与断网/片尾状态即时换类名、终端输出行 0.01 秒出现；未改 |

**成片审查中发现并改掉的**：倒计时放大压住「秒」字（改 `src/js/config.js` 后重渲）、HUD 顶边越过 36px 阈值（改 7 处样式）、「文件锁」注解首句不是定义（改注解文字）、`review/NOTES.md` 里的个人路径（改写）。前三处都改了源码，并重跑混音、封面、渲染、封装与全部检查。

**Credit 核对**：名单所据的记录是本 README「状态」与 `review/NOTES.md` 的各轮记录（GPT-6.3 Astra：取证、文案初稿、审片页、视觉方向设计、配乐小样；Gemini 4 Neon：r1–r2；MiniMax M4：r3 起），与 `project.json` 的 `credits` 一致。核对时刻与结论：主成片 124.0 秒的全分辨率帧上，策划、三个模型与各自分工、配音服务、开源视频 · GPL-3.0-or-later、github.com/Water-Run/ft 完整可读，无人声；仅旁白版与无配乐版的画面流与主成片 MD5 相同，片尾相同。仓库地址 2026-12-24 访问返回 HTTP 200，可公开访问。

**开源交付**：许可 GPL-3.0-or-later，源码地址 <https://github.com/Water-Run/ft>。可编辑内容：`src/`（文案 `script.js`、六个场景、部件库 `parts.js`、样式、封面 `cover.html`、时序 `timing.zh.js`）、`tools/music.py`（配乐）、`tools/gen_data.py`（画面数据）；制作与证据：`research/lab/01_button.py` 与 `research/lab/out_01_button.txt`（实验与回显）、`research/FACTS.md`（逐句出处）、对应版本的 `kit/` 与仓库根的依赖锁；必要音画材料：原配音与词边界数据在 `audio/`（不入库，按 `docs/guides/release.md` 归档保留；在线重合成可能改变时长）；外置材料：无。第三方权利：字体 Noto Sans SC、Inter、JetBrains Mono 为 SIL OFL 1.1（清单与校验和在 `kit/assets.json`），成片里嵌入的是渲染出的画面；画面全部为自绘 SVG/HTML，没有第三方图片或视频素材；旁白由 MiniMax speech-2.8-hd 合成，使用条款由服务方决定；片中提到的 SVN、CVS、Git、Apache 等名称是各自所有者的商标，没有使用它们的徽标。

**源码版本**：渲染所用 `src/` 位于提交 `4753d6f6`（`videos/in-seconds/svn/`）；该提交之后只改过本 README 与 `project.json` 的 `stage`/`next`/`delivery`/`release`，`src/`、`credits`、`titles`、`license` 未变。逐文件哈希快照见 `out/zh/video.json` 的 `sources`。

**实际看过、听过的范围**：本会话只能看帧——最终源码上每 3 秒一帧通看 43 帧（`shots/sheets/zh-every3_01.jpg`–`_05.jpg`）、30 句句末的边距帧、最终 MP4 抽 9 帧与 5 处全分辨率裁片、片尾 124.0 秒全分辨率帧；没有以正常速度连续观看，也听不到声音（主混音、仅旁白版、无配乐版都没有试听）。供人通看的总览图在 `shots/sheets/`。

**制作中的取舍**：
- 准备方（GPT-6.3 Astra）的初稿是 100 秒、24 句；r2 按策划者授权重构为 128 秒、30 句，补上冲突解法、责任归属、SVN 简史与 Git 对比。初稿的视觉方向 A、音色 V5、配乐 M1 保留。
- r3 起制作方按 FACTS 自主改 4 句旁白（o2 删去没有出处的「专管多人协作」、a4 补「和改动」、c2 句首加「如果」、c4「并排」改「依次」）并重配；策划者 2026-12-24 确认文案与配音时没有逐句复述这四句。
- 正式片阶段只改画面与样式，旁白一字未动；倒计时压字修掉后重渲了一次。
- 没有为通过检查放宽阈值、改工具或删检查项：`[DENSE]` 与 `overlap.js` 的 22 处（都在换场擦除的头两帧）保留并写明理由。

**未做或未通过的项目**：
- 上表 10 条 open 的经验规则。
- 线上文件与本地成片没有逐帧核对（只核对了页面上的标题、时长、分辨率、作者与简介）；YouTube 未告知、未核。

## 发布

| 平台 | 链接 | 发布时间 | 平台标题 | 语言 |
|---|---|---|---|---|
| 哔哩哔哩 | <https://www.bilibili.com/video/BV1R1Sxz3EfQ> | 2026-12-24 18:01:38 +08:00 | 128秒搞明白SVN: 中心化的代码管理 | zh |

- **登记依据**：策划者 2026-12-24 答复「同意交付，登记并同步片单」，随后给出这条链接，没有另写意见；按 `docs/guides/release.md` 的「策划者没有另写意见、直接发布了，交付与发布一起登记」，交付与发布一起登记。
- **页面核对**（2026-12-24 读公开页面）：标题、作者 WaterRun（mid 68328330）、单 P、时长 128 秒、1920×1080、简介「SVN: 中心化的代码管理」加仓库地址 <https://github.com/Water-Run/ft>，与本片一致。页面没有语言字段；本片只有中文版，按 zh 记录。
- **未核**：没有逐帧核对线上文件与 `out/svn-zh-1080p60.mp4` 是否同一文件；YouTube 未告知、未核，不写链接。
- **仓库地址**：片尾「开源视频」指向的 <https://github.com/Water-Run/ft> 2026-12-24 访问返回 HTTP 200。
- **片单同步**（2026-12-24）：`videos/catalog.json` 里只改本片条目——`status` 改为 `delivered`，标题与备注改成 128 秒（保留 2026-11-17 策划者原话，补记 2026-12-12「片长自主控制 100s 120s 128s都可以」）；`videos/README.md`、`videos/CREDITS.md`、`videos/in-seconds/README.md` 由 `node kit/tools/catalog.js` 重新生成，与本片目录放进同一个提交。共享片单当时有别的会话未提交的改动（clashsharp 条目与 lua-source、flash、optical 三部的 `project.json`），按策划者选定的方式在基于 `origin/main` 的独立工作区里生成并提交，没有带上别人的未提交改动；那些改动仍原样留在本机工作区，合并后需要重跑 `node kit/tools/catalog.js`。
- **发布后冻结**：成片与制作源码不再改动，只收集反馈。
