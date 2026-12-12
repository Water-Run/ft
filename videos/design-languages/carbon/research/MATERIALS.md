# 讲解对象的材料

讲解对象自己的视觉与声音材料，供设计取用（经验规则 F16）。每一项写明取自哪里、怎样取得、取得的日期。这里只记**材料与约束**，不写怎么用——用法由制作方在 README 的「设计」里决定（`docs/roles.md` 第 3 节）。

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| 标志 | 不使用 IBM 与 Carbon 的标志图形；片名用文字「Carbon Design」 | — | 2026-12-06 决定：标志是商标，文字已足够标识对象 |
| 主色、辅色 | Blue 60 `#0f62fe`（`$interactive`、`$button-primary`、`$link-primary`）；灰阶 Gray 100 `#161616` … Gray 10 `#f4f4f4`；White `#ffffff` | `@carbon/colors` `colors.tokens.json`（v11.122.1） | `tools/fetch_tokens.py` 下载并校验，2026-12-06 |
| 主题 | White、Gray 10、Gray 90、Gray 100 四套主题的页面、正文、描边及三级按钮令牌 | `@carbon/themes`（v11.122.1） | 同上；整理进 `src/js/data.js` |
| 字体 | IBM Plex Sans（Light 300、Regular 400、SemiBold 600）、IBM Plex Sans SC（同三档）、IBM Plex Mono Regular；SIL OFL 1.1 | IBM/plex 标签 `@ibm/plex-sans-sc@1.1.0` | `tools/fetch_fonts.py` 下载并校验，2026-12-06；许可文本在 `research/licenses/IBM-Plex-OFL.txt` |
| 字号阶梯 | 12–92 像素共 17 级；类型令牌 heading-01…07、body-01、body-02、code-01；中文取默认字号的 95% | IBM Design Language「Type scale」；Carbon「Type sets」 | 2026-12-06 抓取；数值在 `src/js/data.js` |
| 网格 | 8 像素基本单位；视频画幅 1920×1080、7.5 像素基本单位、30 像素一档、8 栏 | IBM Design Language「2x Grid」；Carbon「2x Grid」 | 2026-12-06 抓取；示意图实测见 `research/lab/out_01_measure_video_grid.txt` |
| 官方示意图 | 2x Grid for video 示意图（1152×648） | IBM Design Language「2x Grid」页 | 下载到 `research/_src/web/2xgrid_video.png`，2026-12-06 |
| 官方部件 | 按钮、文本输入框、标签、表格、通知、标签页、进度条的令牌取值 | `@carbon/themes` `button.tokens.json`、`theme.tokens.json` | 同上 |
| 真实界面或输出的截图（已脱敏） | 无。未截取产品界面，部件按令牌与规范数值重绘 | — | 2026-12-06 决定 |

## 2026-12-12 重做版

- 取色、首次提交与示例数据的回显在 [实验 04](lab/out_04_report.json)。七个示例度数由制作方设定。宽屏与窄屏分别取 S6 的 Large 和 Small 断点。
- 报表标题的字号取 S8 的 heading-04 和 S9 的中文调整表。字体和许可同上。成片用的图形均由矢量代码计算，配乐与音效由程序合成。
- `src/js/data.js` 按当前需要只提取默认三级按钮，透明度作为独立数值保存。完整上游文件仍按取证清单的 SHA-256 校验。

## 策划者对视觉与声音的明确要求

- 2026-12-06：「实现视频:\n设计语言和规范: IBM Carbon\n\n系列视频(落盘文档): 高度遵循对应语言, 成为模仿规范, 包括总体思路和历史等内容, 3-5分钟.」
- 2026-12-06：「在提供给我HTML的节点收尾, 推送仓库. 这个系列视觉设计是唯一的, 所以HTML中视觉唯一, 包括多个关键帧.\n配音也是契合设计语言的, 2个候选即可. 落盘文档」
