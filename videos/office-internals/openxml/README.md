# 引入 OpenXML

[Office 底层原理](../README.md) · 第 2 集。给用过 Office、没有读过文件格式规范的观众。

## 状态

2026-12-12，制作方兼准备方。WaterRun 已明确确认中文二稿。当前交审有声预览 r1，149.45 秒，960 × 540、20 帧/秒，包含静默署名。下一步按逐帧意见修改。未出正式片。

本机打开 `out/zh/preview-r1.html`，同目录保留 `preview-r1.mp4`。本轮意见、校对确认和稿本见[校对记录](review/NOTES.md)。

## 简报

把工作表文件改名，Excel 还能找到它吗？

保留整条定位路径和一次故意断开的副本。暂不讲外部关系、压缩算法和加密文件。

中文，预计 2 分 43 秒，含片尾，预算上限 3 分 10 秒。估算依据是稿本时间线，未用试听反推成片长度。

| 章 | 句号 | 讲解路径 | 估算 |
|---|---|---|---|
| open | o1–o7 | 解压读书会名单，表名和文件名对不上 | 31.6 秒 |
| entry | a1–a9 | 从内容类型和指向辨认部件 | 33.1 秒 |
| sheet | b1–b11 | 按来源区分两个同名编号 | 42.2 秒 |
| rename | c1–c8 | 改名后验证旧地址失效，再修正目标 | 33.9 秒 |
| outro | d1–d3 | 按表名和关系重新读出第一格 | 13.1 秒 |
| credits | 静默 | 静默署名 | 9.3 秒 |

镜头沿修好的关系进入第一格，下一集从这张工作表读出报名人数。

2026-12-12 策划者原话

> 计划实现Office的几期, 包括微软风格的设计和真实Logo等. 几期一起制作, 各期长度不一, 统一, 良好的讲解, 并在各集之中起承转合.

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

A 从金色压缩文件夹中抽出关系文件、工作簿和工作表，跟随两条同号关系。B 在同一份副本上对比旧目标和修正后的目标。

右侧拉链打开后，文件逐页分出。b9 保持关系编号不动，换掉它所属的关系列表和目标。c5 接通路径，d3 落在读出的“蓝厅”。

同一个音型在两个声部接力，断开的目标空一拍。三种编制依次为纸上琴音、轻拨节拍和木管与弦，本集各为 83、103、71 BPM。试听不等于定案。

[关键帧源码](src/design/frames.cjs) 从 [画面数据](src/js/data.js) 读数。IN 和 OUT 分别看引子与收场。A1 和 B1 比开场，A2 对应 b9，B2 对应 c8。图标、字体及授权范围见[材料](research/MATERIALS.md)。重排示意使用微软 Fluent 的色彩层级和留白。应用标识只用来标明讲解对象。

## 动态预览

从压缩包抽出部件，先查包级关系，再查工作簿的关系。 预览采用云希 `zh-CN-YunxiNeural`（+6%），原版图标、A 方向开场及按题材穿插的 B 方向对照。以上声音、编排由制作方为本轮选用。逐章配乐见 [score.py](tools/score.py)，动作和音效见 [story.js](src/js/scenes/story.js)。配乐候选和正式时间线分开。

## 复现

- [事实和实验环境](research/FACTS.md) 记录两路证据。用本集 `tools/gen_data.py` 从已存回显生成画面数据，不必重新安装 Office。
- 在仓库根运行 `node kit/tools/script-review.js videos/office-internals/openxml export --lang zh` 导出当前稿。
- 全套审片页使用[联审脚本](../office-binary-formats/tools/boards.cjs) 构建，步骤见[系列说明](../README.md#本地联审)。网页和试听只在本机生成。模板场景与封面仍为骨架，不作本轮预览。

有声预览在仓库根生成。安装所需字体和工具后，按顺序运行。已交审轮次不覆盖，重做用新轮次名。先用首集 `tools/logos.py` 校验并取得原图，再运行 `prepare.cjs` 写入本集的运行快照。共用的可编辑样式与动作来自首集 `tools/frames.css`、`tools/film/` 和本集 `src/design/frames.cjs`。不再分发微软图标。

```sh
python videos/office-internals/office-binary-formats/tools/logos.py
node videos/office-internals/office-binary-formats/tools/prepare.cjs openxml
node kit/tools/tts.js videos/office-internals/openxml --lang zh
node kit/tools/check.js videos/office-internals/openxml --lang zh
node kit/tools/overlap.js videos/office-internals/openxml --lang zh
node kit/tools/preview.js videos/office-internals/openxml --lang zh --mix --round r1 --scale 0.5 --fps 20 --crf 19 --threads 2 --workers 4
node kit/tests/screening.js videos/office-internals/openxml --lang zh --round r1
```
