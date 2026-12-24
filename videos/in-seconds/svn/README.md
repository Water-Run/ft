# 128秒搞明白SVN: 中心化的代码管理

[XX 秒速通](../README.md) · 中文 · 128 秒

## 状态

2026-12-12，Gemini 4 Neon 接手制作方工作（前期取证、初稿与审片页由 GPT-6.3 Astra 完成）。WaterRun 选定方向 A、音色 V5、配乐 M1 交付 `r1`（100 秒）后，反馈信息量偏少、留白过多、叙事一般，并明确指示自主重构叙事与片长（100/120/128s）；Gemini 4 Neon 完成 **128 秒 `r2` 全面叙事重构**、Apache Subversion 1.15.0 扩展实测、全片重配重混与 `r2` 预览。2026-12-15 起 MiniMax M4 接手：按两位只读审查的报告修订 4 句旁白并重配，重写部件库、样式与六个场景，出 `r3` 预览；`r3` 终检又发现两处画面瑕疵，修正后重渲染为 **`r4`**。2026-12-24 WaterRun 指出 00:08 的 CVS 缺图注、00:14 有 bug，并要求自行深入迭代；MiniMax M4 修掉六处（CVS 图注、连线压字、纸页裁字与叠字、o3 纸页落点、签出纸页层级），在 Mac mini M4 上渲染出 **`r5`**。同日 WaterRun 要求把 CVS 图注写详细（现在的开发者基本没听说过 CVS）、再自我对抗迭代一轮并先推送；MiniMax M4 先查一手出处把图注改成三行、延长停留到 o3、修掉图注框高溢出，在 Mac mini M4 上渲染出 **`r6`**。现交出 `out/zh/preview-r6.html` 与 `out/zh/preview-r6.mp4`（`preview-r1`–`preview-r5.*` 原样保留），待 WaterRun 审看反馈。人员与分工见 [project.json](project.json)。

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
- 本会话只修改 `videos/in-seconds/svn/` 目录下文件，未动共享片单或其他视频目录。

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
node kit/tools/preview.js $v --lang zh --mix --round r6 --scale 0.5 --fps 30 --gpu 1 --encoder auto --workers 2
node kit/tests/screening.js $v --lang zh --round r6
```

打开本地 `out/zh/preview-r6.html`（同目录附 `out/zh/preview-r6.mp4`）即可逐帧审片与记录意见（`preview-r1.*` 至 `preview-r5.*` 已原样保留供对比）。正式 1080p60 渲染、封装与封面待预览确认后执行。

在另一台机器上远程渲染时，渲染脚本要落盘后执行，并让标准输入指向空设备（`bash <脚本> < /dev/null`）：ffmpeg 会从继承的标准输入里读交互命令，脚本经管道喂进去时可能卡死（原因与处理见 [审稿记录](review/NOTES.md) 的 r4 渲染一节）。r5、r6 在 Mac mini M4 的临时工作目录里渲染（r6 复用 r5 的目录，只同步改动的源文件）；macOS 上渲完要查 Chrome 留下的 crashpad / GoogleUpdater 守护进程，它们会让 `render.js` 迟迟不退出（见 [审稿记录](review/NOTES.md) 的 r5、r6 渲染两节）。
