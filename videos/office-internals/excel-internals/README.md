# Excel 的底层是什么样的？

[Office 底层原理](../README.md) · 第 3 集。给用过 Office、没有读过文件格式规范的观众。

## 状态

2026-12-12，制作方兼准备方。WaterRun 已明确确认中文二稿。当前交审有声预览 r2，167.15 秒，960 × 540、20 帧/秒，包含静默署名。下一步按逐帧意见修改。未出正式片。

本机打开 `out/zh/preview-r2.html`，同目录保留 `preview-r2.mp4`。本轮意见、校对确认和稿本见[校对记录](review/NOTES.md)。

## 简报

人数加了一，为什么合计还停在 30？

聚焦地址、类型、共享文字、公式和缓存。只改文件副本，不泛讲公式引擎、依赖图或手动计算设置。

中文，预计 2 分 56 秒，含片尾，预算上限 3 分 40 秒。估算依据是稿本时间线，未用试听反推成片长度。

| 章 | 句号 | 讲解路径 | 估算 |
|---|---|---|---|
| open | o1–o6 | 补报后，到底该摆多少把椅子 | 26.0 秒 |
| values | a1–a17 | 相同的零如何分别读成地点和人数 | 67.0 秒 |
| formula | b1–b10 | 分开读公式和留存结果 | 38.3 秒 |
| report | c1–c5 | 直接改包，再用 Excel 完整重算 | 22.5 秒 |
| outro | d1–d3 | 补齐一把椅子，写出通知的人数 | 13.3 秒 |
| credits | 静默 | 静默署名 | 9.3 秒 |

重算后的 31 人落实成通知里的数字。下一集只给这两个数字加粗。

2026-12-12 策划者原话

> 计划实现Office的几期, 包括微软风格的设计和真实Logo等. 几期一起制作, 各期长度不一, 统一, 良好的讲解, 并在各集之中起承转合.

2026-12-12 策划者对五集首尾的要求

> 另外开场要系列的引子 结尾要系列的收场 每个都是个完整的视频 只不过有衔接关系

2026-12-12 策划者原话

> 实现Preview, 我看看

> 确认五集二稿，制作有声预览

## 设计

A 在 B3 旁边拆开公式与留存结果。B 让同样的两项输入走两次，最后并排看到 30 与 31。

c2 保留两个输入，让旧值停在原地。c5 在完整重算后才将 30 换成 31。

两拍对应两批人数，第三拍在重算完成后出现。三种编制依次为纸上琴音、轻拨节拍和木管与弦，本集各为 85、105、73 BPM。试听不等于定案。

[关键帧源码](src/design/frames.cjs) 从 [画面数据](src/js/data.js) 读数。IN 和 OUT 分别看引子与收场。A1 和 B1 比开场，A2 对应 c2，B2 对应 c5。图标、字体及授权范围见[材料](research/MATERIALS.md)。重排示意使用微软 Fluent 的色彩层级和留白。应用标识只用来标明讲解对象。

## 动态预览

保留 B3 的旧值直到右边完成重算，座位图回到通知人数。 预览采用云希 `zh-CN-YunxiNeural`（+6%），原版图标、A 方向开场及按题材穿插的 B 方向对照。以上声音、编排由制作方为本轮选用。逐章配乐见 [score.py](tools/score.py)，动作和音效见 [story.js](src/js/scenes/story.js)。配乐候选和正式时间线分开。

## 复现

- [事实和实验环境](research/FACTS.md) 记录两路证据。用本集 `tools/gen_data.py` 从已存回显生成画面数据，不必重新安装 Office。
- 在仓库根运行 `node kit/tools/script-review.js videos/office-internals/excel-internals export --lang zh` 导出当前稿。
- 全套审片页使用[联审脚本](../office-binary-formats/tools/boards.cjs) 构建，步骤见[系列说明](../README.md#本地联审)。网页和试听只在本机生成。模板场景与封面仍为骨架，不作本轮预览。

有声预览在仓库根生成。安装所需字体和工具后，按顺序运行。已交审轮次不覆盖，重做用新轮次名。先用首集 `tools/logos.py` 校验并取得原图，再运行 `prepare.cjs` 写入本集的运行快照。共用的可编辑样式与动作来自首集 `tools/frames.css`、`tools/film/` 和本集 `src/design/frames.cjs`。不再分发微软图标。

```sh
python videos/office-internals/office-binary-formats/tools/logos.py
node videos/office-internals/office-binary-formats/tools/prepare.cjs excel-internals
node kit/tools/tts.js videos/office-internals/excel-internals --lang zh
node kit/tools/check.js videos/office-internals/excel-internals --lang zh
node kit/tools/overlap.js videos/office-internals/excel-internals --lang zh
node kit/tools/preview.js videos/office-internals/excel-internals --lang zh --mix --round r2 --scale 0.5 --fps 20 --crf 19 --threads 2 --workers 4
node kit/tests/screening.js videos/office-internals/excel-internals --lang zh --round r2
```
