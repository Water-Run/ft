# 回顾：传统 Office 二进制格式

[Office 底层原理](../README.md) · 第 1 集。给用过 Office、没有读过文件格式规范的观众。

## 状态

2026-12-12，制作方兼准备方。WaterRun 已明确确认中文二稿。当前交审有声预览 r1，105.05 秒，960 × 540、20 帧/秒，包含静默署名。下一步按逐帧意见修改。未出正式片。

本机打开 `out/zh/preview-r1.html`，同目录保留 `preview-r1.mp4`。本轮意见、校对确认和稿本见[校对记录](review/NOTES.md)。

## 简报

两格都写了“蓝厅”，文件里存了几份？

走完旧表里一次文字查找。只读一条记录需要的字段，不展开扇区分配和版本沿革。

中文，预计 1 分 53 秒，含片尾，预算上限 2 分 00 秒。估算依据是稿本时间线，未用试听反推成片长度。

| 章 | 句号 | 讲解路径 | 估算 |
|---|---|---|---|
| open | o1–o7 | 从保存三份文件问到老表里写了几份“蓝厅” | 31.0 秒 |
| stream | a1–a6 | 从复合文件的目录进入工作簿，按长度读记录 | 24.3 秒 |
| index | b1–b6 | 两条单元格记录查到同一份文字 | 25.5 秒 |
| outro | c1–c5 | 回答两格共用一份文字，再引入新版文件包 | 23.0 秒 |
| credits | 静默 | 静默署名 | 9.3 秒 |

留住“报名”这个文件名，收在同一份表换成 Open XML 后的部件清单。

2026-12-12 策划者原话

> 计划实现Office的几期, 包括微软风格的设计和真实Logo等. 几期一起制作, 各期长度不一, 统一, 良好的讲解, 并在各集之中起承转合.

2026-11-09 策划者原话

> Office底层原理第一期是回顾：传统 Office 二进制格式, 简单讲, 然后引入OpenXML. 我Office没你熟悉, 你看看怎么组织剧集.

2026-12-12 策划者对首稿的视觉意见

> 前两集的视觉风格要各不相同, 主要是右侧, 契合对应主题
> 是整体还是微软的基础上 各不相同
> 而不是一个像PPT配色的Excel, 一个Word配色的Excel 莫名其妙
> 先推送 然后深入迭代修改一下

2026-12-12 策划者对五集首尾的要求

> 另外开场要系列的引子 结尾要系列的收场 每个都是个完整的视频 只不过有衔接关系

2026-12-12 策划者原话

> 实现Preview, 我看看

> 确认五集二稿，制作有声预览

## 设计

A 用折角文件和经典桌面窗口打开旧表，沿两条记录查回“蓝厅”。B 横向对齐两条完整记录，只点亮变化的行号和相同的编号。

引子从“保存”起笔。右侧折角纸上的三行位串取自文件头，灰色窗口里只留两个单元格的内容。b3 对齐行号，b5 合到同一条文字。c2 留足读完答案的时间，c3 才切到新文件。

在记录分界上放轻拨音，索引相同时收住。三种编制依次为纸上琴音、轻拨节拍和木管与弦，本集各为 80、100、68 BPM。试听不等于定案。

[关键帧源码](src/design/frames.cjs) 从 [画面数据](src/js/data.js) 读数。IN 和 OUT 分别看引子与收场。A1 和 B1 比开场，A2 对应 b5，B2 对应 b3。图标、字体及授权范围见[材料](research/MATERIALS.md)。重排示意使用微软 Fluent 的色彩层级和留白。应用标识只用来标明讲解对象。

## 动态预览

用文件头做旧式折角图标，把行号、列号和索引逐一反白。让两条记录合到同一项。 预览采用云希 `zh-CN-YunxiNeural`（+10%），原版图标、A 方向开场及按题材穿插的 B 方向对照。以上声音、编排由制作方为本轮选用。逐章配乐见 [score.py](tools/score.py)，动作和音效见 [story.js](src/js/scenes/story.js)。配乐候选和正式时间线分开。

## 复现

- [事实和实验环境](research/FACTS.md) 记录两路证据。用本集 `tools/gen_data.py` 从已存回显生成画面数据，不必重新安装 Office。
- 在仓库根运行 `node kit/tools/script-review.js videos/office-internals/office-binary-formats export --lang zh` 导出当前稿。
- 全套审片页使用[联审脚本](../office-binary-formats/tools/boards.cjs) 构建，步骤见[系列说明](../README.md#本地联审)。网页和试听只在本机生成。模板场景与封面仍为骨架，不作本轮预览。

有声预览在仓库根生成。安装所需字体和工具后，按顺序运行。已交审轮次不覆盖，重做用新轮次名。先用首集 `tools/logos.py` 校验并取得原图，再运行 `prepare.cjs` 写入本集的运行快照。共用的可编辑样式与动作来自首集 `tools/frames.css`、`tools/film/` 和本集 `src/design/frames.cjs`。不再分发微软图标。

```sh
python videos/office-internals/office-binary-formats/tools/logos.py
node videos/office-internals/office-binary-formats/tools/prepare.cjs office-binary-formats
node kit/tools/tts.js videos/office-internals/office-binary-formats --lang zh
node kit/tools/check.js videos/office-internals/office-binary-formats --lang zh
node kit/tools/overlap.js videos/office-internals/office-binary-formats --lang zh
node kit/tools/preview.js videos/office-internals/office-binary-formats --lang zh --mix --round r1 --scale 0.5 --fps 20 --crf 19 --threads 2 --workers 4
node kit/tests/screening.js videos/office-internals/office-binary-formats --lang zh --round r1
```

## 五集连播

本地入口 `out/zh/office-preview.html` 和 `out/zh/office-preview.mp4`。全套 12 分 43 秒，共 15,261 帧。画面沿用分集预览的 H.264 视频流，音频按分集时长拼接为 AAC，保留每集片尾。Excel 在第一轮内部预演后修正了左右栏的显示时序，采用 r2。其他四集均采用 r1。

在所有对应单集预览就绪后，于仓库根生成并检查连播。原始单集预览和同名审片页留在各自目录，用它们记录逐帧意见。

```sh
node videos/office-internals/office-binary-formats/tools/collection.cjs r1 r1 r2 r1 r1
node videos/office-internals/office-binary-formats/tools/check-collection.cjs
```
