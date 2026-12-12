# AMD No! 农机年代的AMD

## 状态

2026-12-12　制作方。第 2 期有声预览 R3 交审，入口为 `out/zh/preview-r3.html`，与同目录同名 MP4 一起使用；R1、R2 保留可回看。R3 是 Claude Opus 5.5 的全片审查与画面修订：打桩机一段换成同价位两组成绩，FX-9590 改为规格表与散热器、整机和时间轴，Zen 的四成目标改为同一时钟下的指令格与功耗格，“两次计时”改为同一比例尺上的两段时长，推土机“多排核心”改为面积示意，片尾名单列出两个模型。逐项与检查判断见[校对记录](review/NOTES.md)。

文案未改：仍是[中文第二稿更名版 c27ac99e](review/script.zh.c27ac99eed98bafe948d55e096a8e4e26217e0e45e59b4bcd636cf03dd50eac7.md)，110 句，配音与时间线沿用，含片尾署名约 07:32。待 WaterRun 审片反馈，未登记正式验收或发布。制作署名 GPT-6.3-Astra（史料核对、文案、视觉设计、配乐、联审页、动画、混音）与 Claude Opus 5.5（全片审查、画面与动画修订、预览）。

## 简报

策划 2026-12-12 指定三个片名，感叹号后保留一个半角空格。

> 片名改成:
> AMD Go! 恐龙年代的AMD
> AMD No! 农机年代的AMD
> AMD Yes! 锐龙年代的AMD

本期片头、片尾和审片页均以 `project.json` 中的片名为准。技术名称与年份保留在片头的年代说明里。原预览 R1 和原轮次批注仍可从 `out/zh/preview-r1.html` 回看。

> 推送 然后开发后两期预览, 每完成一期推送一次, 然后下一期
>
> 确认农机和锐龙两期，依次制作推送

策划 2026-12-12 原话

> 后面的部分太多啦, 别忘记了系列有三期:
> AMD的恐龙年代
> AMD的农机年代
> AMD Yes!--Ryzen, AMD的锐龙年代
>
> 三期连续的. 这样吧, 你直接整好这三期的连续视觉 配乐和文案吧.
>
> 标题也改一下吧, 每个都参考第三个
>
> 在下一个节点先收尾暂停打包推送吧, 额度不是很多

面向经历过电脑城和装机年代的观众。从 8.429 GHz 的短时纪录进入推土机，比较单线程与并行、功耗和产品定价，经过四代农机到旧金山的 Zen 工程样片。最后留下 Ryzen 的名字。 遵照三期连续的要求，以同一条街、买旗舰的钱和渲染一幅图贯穿。Go!、No! 为拟题，不作历史口号。锐龙从「电子发展史」转入本系列，沿用原项目及史料。

> 继续, 完成内容, 片单添加锐龙.
> 完成后做一个合并的HTML, 包括所有的统一设计, 配音配乐等
>
> 每集之间的起承转合处理好
>
> 文案的AI味道还是太重, 最关键的起承转合衔接不好 阅读负担大. 优化一版本, 我准备让其它模型再介入

从短暂的频率纪录讲到一台电脑要过几个夏天。高端桌面缺席的几年，接到另一组人在做的 Zen。旧金山看两台电脑画图，留下记者和新名字。

## 设计与交接

琥珀色线路、履带轮廓、FX 实物与模块分工，落到同一轮多线程成绩。 配乐《八路时钟 · 112 BPM》，沿用 M1 的五度跳进再下行。沿用已选 V1 沉稳男声。第三方照片按原许可，仅本地审片，发布前复核。事实表见 [FACTS](research/FACTS.md)，署名见 [project.json](project.json)。沿用 V1 普通话，按实测时间重排音乐。

三期现连排在「一个电子时代」。[接稿说明](../amd-early/review/HANDOFF.md) 列有篇目、接续和复核范围。片源以本期 [script.js](src/js/script.js) 为准，改动后重导出校对稿。旁白试读由第一期 `tools/auditions.py` 取短段，V1 为 MiniMax speech-2.8-hd 的 Chinese (Mandarin)_Sincere_Adult，语速 1.04。三首原创配乐共享四音动机，按各期场次估时编排。名单只上画面。

### 本期有声预览

开篇接上期的 FX 和铜色包装。奥斯汀的低温测试台与旧金山同频渲染各计一次时间。中间在同一模块内走完取指、整数和浮点路径，再换成两块屏幕，先画一条线程的次序，再给出全核得分。结尾的铜色转为深靛，留给第三期的包装盒。

场景的起止、配音句号和合成音效见 [sequence.js](src/js/sequence.js)。[story.js](src/js/story.js) 编排本期的实物与讲解过程。[parts.js](src/js/parts.js) 和 [press.js](src/js/press.js) 在本片内固定了三部曲共用的绘图部件与本期配色。

在本片目录先运行 `python tools/photos.py`、`python tools/gen_data.py`、`node tools/prepare-film.cjs`，再用 `node ../../../kit/tools/tts.js . --lang zh` 建本地旁白缓存，限流时用环境变量 `LVS_TTS_JOBS=1`。原片段音量检查用 `python tools/voice-levels.py`，仍需实际回听。按仓库规则跑 scan、readable 和 overlap。用 `node ../../../kit/tools/preview.js . --mix --lang zh --round r2 --scale 0.5 --fps 24 --gpu 1 --encoder auto --workers 3 --cq 23 --crf 19` 出预览，同一轮不覆盖。

入口为本片 `out/zh/preview-r2.html` 和同目录同名 MP4。按[逐帧审片规范](../../../docs/reference/tools.md#逐帧审片)提供时间轴、五档双向跳帧、带截图的标记、本机即时保存和含图备份。验证用 `node ../../../kit/tests/screening.js . --lang zh --round r2`。

### 首次联审的本地复现

- 在各期目录用仓库环境运行 `python tools/photos.py` 和 `python tools/gen_data.py`。前者按已登记的原始哈希核对 Commons 照片。
- 下面步骤都在第一期目录 `videos/eras/amd-early/` 运行。仅导出文字用 `node tools/reading.cjs`。已有本地试读则复用，否则用 `python tools/auditions.py` 生成六段短样，需要仓库配置的语音服务。正式配音另待文案确认。
- 依次运行 `python tools/album.py`、`python tools/fonts.py`、`node tools/trilogy.cjs`、`node tools/test-collection.cjs`。使用仓库配置的浏览器、FFmpeg、Node 与 Python，字体子集另需 fonttools 和 brotli。首轮单期页和旧小样脚本留作历史。
- 各期本地入口均为 `out/audition/index.html`，页面嵌入图像、声音和字体。第一期目录下运行 `python tools/pack_review.py` 可生成文案交接包和联审包。生成物不提交。原创源码按 GPL-3.0-or-later 共享，照片、试读和字体按各自许可，见 [素材表](research/MATERIALS.md)。
