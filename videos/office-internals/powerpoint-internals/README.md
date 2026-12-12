# PowerPoint 的底层是什么样的？

[Office 底层原理](../README.md) · 第 5 集。给用过 Office、没有读过文件格式规范的观众。

## 状态

2026-12-12，制作方兼准备方。WaterRun 已明确确认中文二稿。当前交审有声预览 r1，200.90 秒，960 × 540、20 帧/秒，包含静默署名。下一步按逐帧意见修改。未出正式片。

本机打开 `out/zh/preview-r1.html`，同目录保留 `preview-r1.mp4`。本轮意见、校对确认和稿本见[校对记录](review/NOTES.md)。

## 简报

两页共用母版，怎么只有一个标题跟着动？

只验证标题框的纵向位置，再用页内矩形对照。主题字体、动画和完整的图形语法不挤进这条线。

中文，预计 3 分 42 秒，含片尾，预算上限 4 分 20 秒。估算依据是稿本时间线，未用试听反推成片长度。

| 章 | 句号 | 讲解路径 | 估算 |
|---|---|---|---|
| open | o1–o6 | 共用版式的两页，标题框起初对齐 | 25.5 秒 |
| layers | a1–a15 | 沿第一页找到版式与母版 | 56.8 秒 |
| master | b1–b9 | 母版下移，第一页随动 | 35.0 秒 |
| layout | c1–c7 | 版式另设坐标，第一页再次移动 | 29.7 秒 |
| close | d1–d6 | 矩形和第二页标题都在本页指定位置 | 26.5 秒 |
| end | e1–e9 | 回到系列开场，沿着引用重组整句标题 | 39.3 秒 |
| credits | 静默 | 静默署名 | 9.3 秒 |

把两格地点、三个文字片段和同一句标题收在一起，让“再打开文件”回应开场的“按下保存”。

2026-12-12 策划者原话

> 计划实现Office的几期, 包括微软风格的设计和真实Logo等. 几期一起制作, 各期长度不一, 统一, 良好的讲解, 并在各集之中起承转合.

2026-12-12 策划者对五集首尾的要求

> 另外开场要系列的引子 结尾要系列的收场 每个都是个完整的视频 只不过有衔接关系

2026-12-12 策划者原话

> 实现Preview, 我看看

> 确认五集二稿，制作有声预览

## 设计

A 沿页面、版式、母版寻找位置。B 同时展示两页，保持页面比例和矩形位置相同。

b5 移动母版，b6 只移动首张标题。c5 再揭示版式上的 2 厘米，收尾保留矩形作固定参照。

低音对应母版，较高的短句给版式和页面，收尾回到第一集音型。三种编制依次为纸上琴音、轻拨节拍和木管与弦，本集各为 79、99、67 BPM。试听不等于定案。

[关键帧源码](src/design/frames.cjs) 从 [画面数据](src/js/data.js) 读数。IN 和 OUT 分别看引子与收场。A1 和 B1 比开场，A2 对应 c5，B2 对应 b6。图标、字体及授权范围见[材料](research/MATERIALS.md)。重排示意使用微软 Fluent 的色彩层级和留白。应用标识只用来标明讲解对象。

## 动态预览

标题框按实测坐标移动，短线保持不动。最后汇合三份文件，回答第一集的问题。 预览采用云希 `zh-CN-YunxiNeural`（+6%），原版图标、A 方向开场及按题材穿插的 B 方向对照。以上声音、编排由制作方为本轮选用。逐章配乐见 [score.py](tools/score.py)，动作和音效见 [story.js](src/js/scenes/story.js)。配乐候选和正式时间线分开。

## 复现

- [事实和实验环境](research/FACTS.md) 记录两路证据。用本集 `tools/gen_data.py` 从已存回显生成画面数据，不必重新安装 Office。
- 在仓库根运行 `node kit/tools/script-review.js videos/office-internals/powerpoint-internals export --lang zh` 导出当前稿。
- 全套审片页使用[联审脚本](../office-binary-formats/tools/boards.cjs) 构建，步骤见[系列说明](../README.md#本地联审)。网页和试听只在本机生成。模板场景与封面仍为骨架，不作本轮预览。

有声预览在仓库根生成。安装所需字体和工具后，按顺序运行。已交审轮次不覆盖，重做用新轮次名。先用首集 `tools/logos.py` 校验并取得原图，再运行 `prepare.cjs` 写入本集的运行快照。共用的可编辑样式与动作来自首集 `tools/frames.css`、`tools/film/` 和本集 `src/design/frames.cjs`。不再分发微软图标。

```sh
python videos/office-internals/office-binary-formats/tools/logos.py
node videos/office-internals/office-binary-formats/tools/prepare.cjs powerpoint-internals
node kit/tools/tts.js videos/office-internals/powerpoint-internals --lang zh
node kit/tools/check.js videos/office-internals/powerpoint-internals --lang zh
node kit/tools/overlap.js videos/office-internals/powerpoint-internals --lang zh
node kit/tools/preview.js videos/office-internals/powerpoint-internals --lang zh --mix --round r1 --scale 0.5 --fps 20 --crf 19 --threads 2 --workers 2
node kit/tests/screening.js videos/office-internals/powerpoint-internals --lang zh --round r1
```
