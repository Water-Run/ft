# 100秒搞明白SVN: 中心化的代码管理

[XX 秒速通](../README.md) · 中文 · 100 秒

## 状态

2026-12-12，Gemini 4 Neon 接手制作方工作（前期取证、初稿与审片页由 GPT-6.3 Astra 完成）。WaterRun 已选定稿本、画面 A、音色 V5、配乐 M1，并要求将人物改为小张、小林后交付 Preview。当前处于预览迭代阶段（`preview`），已完成 `r1` 有声预览（`out/zh/preview-r1.html` 与 `out/zh/preview-r1.mp4`）及自对抗审查，待 WaterRun 审看反馈。人员与分工见 [project.json](project.json)。

## 简报

策划者 2026-12-12 原话「实现视频 100秒搞明白SVN: 中心化的代码管理」。

策划者 2026-12-12 审片选定与原话：「《100秒搞明白SVN: 中心化的代码管理》 稿本 34afdb167970 · 画面 A · 音色 V5 · 配乐 M1」「先推送. 文案改成小张小林, 你也可以自主修改其它的, 如果有必要的话, 不过总体应该差不多. 提供我Preview.」「之前的Credit GPT-6.3 Astra.」

观众见过网页按钮，知道文件可以在自己电脑上保存，无须会写代码或用版本管理工具。核心问题是，两个人改了同一行，为什么后提交的人没能直接覆盖前一个人的改动？

- 用同一个下载按钮引出两种改法，点明 SVN 用一个中心仓库记录大家提交的版本。
- 从仓库取出两份代码，分清本地保存和提交成功。先提交的一方改了仓库，另一方的文件留在原地。
- 让第二个人直接提交，再更新。亲眼看到文件过期和两种改法不能自动合并分别发生在哪一步。
- 两人商量好按钮文字，解决冲突并重新提交。回看前一版，说明共用一份历史的好处和访问仓库的条件。
- 固定 100 秒，中文，最后 7.5 秒只展示署名。不给命令清单，不展开分支、锁和 Git 比较，时间留给一次完整的协作。

具体实验条件与证据见 [FACTS](research/FACTS.md)。

## 交接

- [实验回显](research/lab/out_01_button.txt) 中的 `stale` 和 `update` 是两次操作。直接提交时小林的文件过期，更新时才出现冲突。右上角仓库版号在这两步都应停在第 2 版，解决冲突也不加一。等到 c5 提交成功才变为第 3 版。实验脚本与画面数据之间由 [gen_data.py](tools/gen_data.py) 连接。
- [唯一文案](src/js/script.js) 和 [导出稿](review/script.zh.34afdb167970a94646a170fdb83496e42b8800b9dd21b73db8aee7c28b656828.md) 对应。证据核查、术语、试听范围和修正见 [审稿记录](review/NOTES.md)。全片目前只有估时，不能拿开场三句连续试听的时长代替逐句配音。
- 取得明确确认后，按实际意见登记稿本及选择。按选定音色更新 `project.json` 的 `tts` 和配音署名，并把 `audio.arrangement` 设为所选的 `m1`、`m2` 或 `m3`。现有 `voices` 是工具的后备配置。先测 b4–c5 的过期、冲突和解决，检查按原速看能否分开三个时刻，再铺开全片。
- 本片用系列起点在本片的隔离构建目录生成，未动共享片单或其他视频。片单仍为计划中，当前不代表实际审稿状态。

## 设计

已按策划者 2026-12-12 选定落地方案：**画面 A（跟着按钮走）+ 音色 V5（`male-qn-jingying-jingpin`，1.06 语速）+ 配乐 M1（两边落笔）**。

- **视觉系统（`src/css/style.css`、`src/js/parts.js`）**：严格沿用方向 A 八色档案蓝图调色板（暖纸色 `#FAF7EE`、深档案蓝 `#142E57`、钢蓝 `#315891`、淡蓝 `#CCDBED`、钴蓝 `#2353AC`、朱红 `#BD3D1D`、暖桃 `#FFD6B6`、纯白 `#FFFFFF`），平涂无圆角阴影。剖开式中心仓库文件柜作为全片贯穿主角，与小张（左）、小林（右）两台工作副本电脑在空间上直接对应「中心化」结构以及 M1 木琴（左）/ 电钢琴（右）的声像呼应。
- **常驻仪表（`src/js/config.js`）**：底部 100 秒进度标尺、左上倒计时与 `SVN` 徽标、右上本集专属「中心仓库版本表」（实时显示 `等待导入 / 第 1 版 / 第 2 版 / 第 3 版` 及 `r1 r2 r3` 槽位与离线不可达态）。在 `stale`、`update`、`conflict`、`resolve` 期间严格停在第 2 版，直到 `c5` 提交成功才跳至第 3 版。
- **六场叙事衔接**：`s0_open`（同改一行悬念 → A1 片名卡 → 共用中心仓库递增版本）→ `s1_copies`（网页按钮 → 导入第 1 版 → 签出两份工作副本与本地保存）→ `s2_commit`（小张提交第 2 版 → 丝滑重排至 A2 英雄双栏 → 小林提交被拒与 `E160028` 文件过期）→ `s3_update`（`svn update` → 对照组不同行自动合并 `G` → 同一行冲突标记 `C` → A3 英雄合并 → 标记解决再提交升至第 3 版）→ `s4_history`（小张同步 → 三版历史回查第 2 版 → 断网可改不可提交 `E170013` → 中心化收束）→ `s5_outro`（深蓝片尾名单与迷你文件柜三版回顾，7.5 秒无旁白）。
- **封面（`src/cover.html`）**：按方向 A 档案蓝图与三版中心仓库文件柜独立排布 16:9 与 4:3 两版，底部留出无字安全区。

## 复现

仓库根目录执行。制作源码按 GPL-3.0-or-later 提供。需要仓库 JS 依赖、字体、Chrome、Python、NumPy、ffmpeg 和 ffprobe。实测回显和 `src/js/data.js` 已保留，重做实验才需要 SVN。试听工具只读取 o1–o3，缺少缓存时通过仓库已配置的 MiniMax 服务生成这三句。

```powershell
$v = "videos/in-seconds/svn"
python "$v/research/lab/01_button.py"
python "$v/tools/gen_data.py"
node kit/tools/script-review.js $v check --lang zh
node kit/tools/tts.js $v --lang zh
node kit/tools/audio.js $v --lang zh
node kit/tools/check.js $v --lang zh
node kit/tools/overlap.js $v --lang zh --step 0.25 --min 0.4
node kit/tools/preview.js $v --lang zh --mix --round r1 --scale 0.5 --fps 30 --gpu 1 --encoder auto --workers 2
node kit/tests/screening.js $v --lang zh --round r1
```

打开本地 `out/zh/preview-r1.html`（同目录附 `out/zh/preview-r1.mp4`）即可逐帧审片与记录意见。正式 1080p60 渲染、封装与封面待预览确认后执行。
