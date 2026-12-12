# 120 秒速通｜Computer Use 是怎么控制你的电脑的？

[XX 秒速通](../README.md) · 中文 · 定长 120 秒。用画到塔台旁的机翼，讲清图像、动作和结果如何往返。

## 状态

2026-12-12，制作方从取证开始制作。WaterRun 已确认机场版中文稿 `449ebc32` 和 V4、M1、B。当前交审的是机场版有声预览 r8，等待 WaterRun 审片意见。先前的候选页和预览留作历史记录。r6 有位图闪失，勿用作预览。

本机同目录打开 `out/zh/preview-r8.html` 或 `out/zh/preview-r8.mp4`。1280 × 720，15 帧/秒，共 1800 帧，音视频各 120.000 秒。[三维模型和建模说明](../../../kit/models/airliners/README.md)可供别的项目单独使用。补完机翼的无字实验图在 `out/lab/finished.png`。正式片和封面尚未制作。

## 简报

WaterRun 于 2026-12-12 指定

> ComputerUse 是怎么控制你的电脑的？
> 转为速通片, 120秒
> 开始实现

同日补充

> 模拟的场景包括使用超控画图软件画画等
>
> 偏技术一点

同日审片选择

> Computer Use · 中文稿 397e2ad5\
> 选择 V4、M1、B
> 实现Preview

随后明确确认「确认中文稿 397e2ad5，按 V4、M1、B 制作有声 Preview」。

2026-12-12 继续修订，以机场版替换最初的帆船画面，依次收到以下指示。

> 画的画改成一架机场起飞的737, 停机坪还有747
>
> 确认机场版 449ebc32，继续做有声 Preview
>
> 飞机画的很不像 好好改改 画风也优化减少AI味
>
> 看看737和747的真实照片参考. 不要文字写在上面
>
> 不要使用Computer Use

本轮继续收到以下要求，机场版已确认的文案维持不变。

> 画的还是很不像. 参考图片, 737和747的全部角度, 完整优化
>
> 要让人一眼看得出来737和747的水平 这两个飞机本身就很有辨识度 比如你那个机头 这啥啊
>
> 不止是机头, 只是机头都非常不像了, 是整个飞机的全面相似度优化
>
> Computer Use中的动画 也加入(出场的对应部分): CodeX ComputerUse的蓝色边缘和Computer Use鼠标
>
> 建模还不够像啊 再优化
> 有助于后面的 可以落盘仓库做后面参考 比如这两飞机
>
> 737现在好很多了 在优化细节 747这个部分还是很奇怪
>
> 另外737机头还是有一点点不像. 你建模的工作流是什么样的? 这些经验也要落盘以供后来Agent积累

本次没有用 Computer Use 操作真实桌面。查阅照片和本地渲染使用公开网页、命令行及项目自带的无头渲染工具。

沿用原片单的 `computer-use`，由独立片移入速通。标题按公开文档分词写 Computer Use。面向会用鼠标、希望了解软件内部机制的观众。核心问题是模型给出的坐标和动作，怎么变成画板上一笔看得见的线。

| 时间（秒） | 段落 | 这段回答什么 |
|---|---|---|
| 0–24 | open | 机翼为什么出现在塔台旁。先区分模型给动作与程序实际操作的分工，再把范围收窄到网页画板。 |
| 24–52 | scale | 为什么同一串点会落在不同地方。沿着翼根的起笔点，把截图、浏览器和画布的坐标对齐。 |
| 52–78 | draw | 程序怎样按住左键画出四条边。用实际记录的移动事件还原拖动和闭合填色。 |
| 78–98.75 | shift | 坐标比例正确时，截图过时仍然会点偏。画廊用前一段画完的同一幅《起飞》。 |
| 98.75–112.5 | close | 继续点反而取消收藏。回传界面也用来判断什么时候停。 |
| 112.5–120 | outro | 片尾署名和开源信息，无旁白。 |

只讲公开的截图和坐标动作路线。用自制可操作的网页画板，不冒充系统自带画图软件或厂商客户端。浏览器真实执行动作，模型选择的路径留作固定实验输入。没有调用第三方 Computer Use 服务，没有测识别准确率。对照组故意略去尺寸换算。模型训练、读取页面结构和平台权限配置不在这两分钟里展开。

## 设计

从[原画、实拍参考和实验界面](research/MATERIALS.md)取材。737-800 用略仰视的侧前方视角，747-400 用侧前方突出上层客舱，片名卡另用接近正面的机位交代四个进气口。机身不写字、不用航司标志。秒尺和倒计时按系列固定，右上显示当前参照系和坐标。[场景部件](src/js/parts.js)与[初审关键帧](src/design/frames.js)使用同一份[实测数据](src/js/data.js)。

蓝色边缘只标在正在执行动作的窗口上。普通指针用于测量图解和桌面输入，白边蓝指针用于模拟接管。按下时缩放以尖端为轴，点击有落点反馈，交还时收起。两侧同时拖动表示两次实验并列重放。

- A 跟着笔尖走。a2–a7 把同一点的三个位置排成竖列。b1–b5 左侧保留画布，右侧用鼠标按键与移动记录交代线条从哪儿来。收笔前停留在闭合轮廓，松开时填白。
- B 并排对照。a4 比较塔台旁的机翼和接上机身的机翼，c4–c6 比较点中文字与点中按钮。两边共用原始数据，用局部放大指出差别。
- 初审动作研究采用 A，原稿取 53–72 秒，19 秒无声。右侧每一格对应按住左键时的一次移动。插值只让指针连续运动，坐标和事件计数取原始记录。开头提示目标位置，回放时切换到记录值。
- 正片按策划者选定的 B 方向并排对照，音色 V4 为 MiniMax speech-2.8-hd 的 Chinese (Mandarin)_Sweet_Lady，语速 1.06。M1《折线》在 0.25 秒网格上用三、三、二分组的木音回应转折。按下、路径拐弯、松开填色与点偏分别配声。初审中 A 的 19 秒样段仅保留作比较。

## 交接

[事实表](research/FACTS.md)分开列了厂商文档与本地实验。[机场版确认稿](review/script.zh.449ebc32f184d1038428bd150ac882242756507f7c3faf1e2f5727411a2432a9.md)保留初估时长，实际时序按 [script.js](src/js/script.js) 和 [配音计时](src/js/timing.zh.js) 计算。源码入口 [index.html](src/index.html) 已接入六场。[校对与自查](review/NOTES.md)记载轮次、声音选择和待审范围。正式片和封面尚未制作。

## 复现

本片的三张画面素材由 [机场场景](tools/aircraft/model.cpp) 和[机坪](tools/aircraft/apron.hpp)合成。重建时在本片目录执行 `node tools/aircraft/build.cjs`，再按[事实表](research/FACTS.md)重放实验。投影变化会改变翼尖坐标，先复查生成的 `out/aircraft/path.json` 与 [wing.json](research/lab/wing.json) 再同步。只有重做初审候选时才运行下面的试听和关键帧命令，Python 使用仓库环境。试听脚本只读取 b1–b3，依赖本机 MiniMax 配置。

```sh
node ../../../kit/tools/script-review.js . export
python tools/samples.py
python tools/music.py
node tools/frames.cjs --motion
node tools/audition.cjs
node tools/verify.cjs
node ../../../kit/tools/look.js . 58 62 69 --brief
node ../../../kit/tools/overlap.js . --from 53 --to 72 --step 0.25 --workers 1
```

制作有声预览时，先核对人工确认。重做时使用新轮次，不覆盖已交审文件。引擎由工具启动并载入字体、GSAP 和项目数据。预览使用 Chromium Headless Shell，通过本机 CHROME 指定，仅影响本次命令。

```sh
node ../../../kit/tools/script-review.js . check
node ../../../kit/tools/tts.js . --lang zh
node ../../../kit/tools/stats.js .
node ../../../kit/tools/check.js .
node ../../../kit/tools/overlap.js . --step 0.25 --workers 1
node ../../../kit/tools/readable.js . --step 0.1
node ../../../kit/tools/preview.js . --mix --lang zh --scale 0.6666666666666666 --fps 15 --crf 16 --workers 2 --threads 2 --round r9
node tools/check-plates.cjs r9
node ../../../kit/tests/screening.js . --lang zh --round r9
```

本片可编辑源码随项目以 GPL-3.0-or-later 提供。音视频生成物留在本机。尚未进入正式交付或发布阶段。
