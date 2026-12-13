# Computer Use 的截图与点击

2026-12-12 取证，2026-12-13 增测画板的撤销和复核来源。范围限于模型根据截图给出坐标动作、外部程序执行并回传界面的方式。公开文档与本地实测分开认定。

## 对象与解释路径

任务是在同一块网页画板里，撤掉塔台旁误涂的油漆，给离地的 737 近侧机翼上色。用户要求和模型回复为情境示意，讲公开文档的截图与坐标动作路线。先用点击解释谁在操作，拖动时解释坐标为何要换算，再用两条事件数相同而结果不同的记录解释为什么要回传新截图。R8 的画廊实验留存，撤销与收藏是两个不同的按钮。

## 取证环境与出处

| 编号 | 来源、版本与定位 | 复查边界 |
|---|---|---|
| A | [OpenAI，Computer use](https://developers.openai.com/api/docs/guides/tools-computer-use) 的 Preserve state and return observations、Use the computer tool 下的 Execute the requested actions 和 Return the screenshot、Run safely | Responses API 的结构化动作路线，网页以 2026-12-12 查阅版为准。也有执行代码路线。 |
| B | [Anthropic，Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) 的 Quick start、The computing environment、Understand the agent loop、Available actions、Security considerations | computer_toolset_20260801，2026-12-12 查阅。动作和图片的交接由应用处理。 |
| C | [Puppeteer，Mouse](https://pptr.dev/api/puppeteer.mouse) 的 Mouse class、Remarks、Methods 中 click 一项 | 2026-12-12 查阅的 26.1.0 文档。下列本机版本独立核对事件顺序与实际位置。 |
| D | [MDN，Element: click event](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event) 首段、按下与松开的顺序 | 2026-12-12 查阅。仅采用指针在元素内按下并松开的情形。 |
| E | [Microsoft，SendInput](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-sendinput) 开头和 Remarks | 页面更新于 2021-10-13，2026-12-12 查阅。仅作为 Windows 在权限允许时可模拟输入的一个例子。 |
| L | [本地画廊](lab/gallery.html)、[底画](../src/design/airfield.png)、[看图选点](lab/positions.json)、[重放脚本](lab/01_click.cjs) 和 [完整回显](lab/out_01_click.json) | 2026-12-12，Windows 上的独立无头 HeadlessChrome 153.0.8010.12 临时档案，Node v24.21.0、puppeteer-core 25.18.1。本地文件，独立视口 800 × 450，设备缩放系数 1，画廊截图未缩放。 |
| P | [画板](lab/paint.html)、[拖动路径](lab/wing.json)、[重放脚本](lab/00_paint.cjs) 和 [完整事件](lab/out_00_paint.json) | 2026-12-13 复测，与 L 相同的软件和隔离条件。画板网页可视区 1600 × 1000，设备缩放系数 1，截取整幅可视区并缩到 800 × 500，页面无滚动，画布坐标原点在网页的 (124, 52)。 |
| F | [OpenAI，Responses API 参考](https://developers.openai.com/api/reference/resources/responses/methods/create) 的 Computer call → Drag → path | 2026-12-12 查阅。拖动动作可以用一串点的坐标表示。 |
| G | MDN 的 [mousemove 绘图示例](https://developer.mozilla.org/en-US/docs/Web/API/Element/mousemove_event#examples)、[lineTo](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/lineTo)、[fill](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/fill) | 2026-12-12 查阅。按下、移动、抬起、连线和填充。 |

在仓库根目录运行以下命令。两次 --inspect 分别取到画板与画廊的截图。制作会话查看截图，结合自制页面几何选点，分别记入 wing.json 和 positions.json。常规复现直接重放固定的路径和点击。画板导出的 finished.png 是画廊的输入。

```powershell
node videos/in-seconds/computer-use/research/lab/00_paint.cjs --inspect
node videos/in-seconds/computer-use/research/lab/00_paint.cjs
node videos/in-seconds/computer-use/research/lab/01_click.cjs --inspect
node videos/in-seconds/computer-use/research/lab/01_click.cjs
python videos/in-seconds/computer-use/tools/gen_data.py
```

回显中的实际浏览器事件和页面状态来自上面的脚本。实验只验证动作执行，未调用厂商的 Computer Use 接口或测量模型识别率。没有预先查控件位置来驱动鼠标，本轮撤销也从缩小的 unscaled.png 取点，选 (672, 443)，按同一比例放大。选择器只监听事件。R8 用按钮选择器撤销的记录见对应版本。画廊的说明由脚本控制插入，收藏只在页面内存生效。窗口、时间、动作图解属于示意，见 P、L 的同名截图和原始记录。

## 画面对象与边界

WaterRun 于 2026-12-12 指定「画的画改成一架机场起飞的737, 停机坪还有747」。本片自制的机场画面以离地的 737 和停在机坪上的 747 为对象，均作原理示意。机型名称交叉核对[波音机场规划手册目录](https://www.boeing.com/commercial/airports/plan-manuals)的 737 与 747 条目。飞机姿态、位置、涂装及塔台、机场布局均为原创构图，不对应真实机场、航班或事故。没有将插画当作机型尺寸图。上色路径只适用于这幅图。

2026-12-12 核对了[波音 737 NG 的机型资料](https://www.boeing.com/commercial/737ng)、[汉莎的 747-400 数据](https://www.lufthansa.com/gb/en/744)与[多视图和照片](../../../../kit/models/airliners/README.md)。前景取 737-800 离地的姿态，机坪上取 747-400 的前部上层客舱、四个发动机和多组机轮等外形特征。机型名只放画外或画廊界面的说明里。两种机型的部件遮挡由三维几何计算，主画面共用同一台针孔相机。2026-12-13 策划者补充航站楼停机要求，成画共三架 737 和两架 747。左侧紫尾 747、中间青绿尾 737、右侧琥珀尾 737 均为自制配色。见[机位记录](MATERIALS.md#航站楼机位)与 P 的 filled.png，机位为虚构示意。

2026-12-13 上色版。画布坐标原点移到网页 (124, 52)，局部的可见翼根边缘 (516, 308) 对应网页 (640, 360)，缩小后仍为 (320, 180)。[新轨迹](lab/wing.json)从翼根经翼尖、后缘和挂架折角回到原点。13 个位置含起点与重复的终点，按住期间 12 次移动。旧版用四个顶点等分，现在直接发送每次移动的目的地。

[渲染器](../tools/aircraft/model.cpp)分别输出不透明的原画和可见翼面的金属灰材质。画板以闭合路径与笔宽决定圈选范围，金属灰笔刷在机翼区域内同时受翼面选区限制。它保留发动机和挂架的遮挡。近景翼面移除装饰性分缝。选区随这幅画一同制作，不是模型自动识别的结果，也不推断普通画图软件都带这种选区。P 对 960 × 900 画布逐像素核查，预期着色 7,099 像素，实际着色 7,099，漏涂与选区外溢出均为 0。另在两倍尺寸的原画上计数，27,405 个机翼采样点全部被画笔覆盖。抗锯齿导致两个分辨率的边缘样本数量不按整数倍折算。

片内的 ChatGPT 图形是 WaterRun 指定的模型指代符号。使用范围与出处见[画面材料](MATERIALS.md)。此处模拟通用的截图调用过程，未宣称该图标表示使用了某个特定底层模型。上色版重配 6 句，灰色定稿再重配涉及颜色的 3 句，其余沿用。

接管期间的独立指针参考 [OpenAI 的 Codex 说明](https://openai.com/index/codex-for-almost-everything/)和 [OpenAI 的平台说明](https://learn.chatgpt.com/docs/computer-use)。[实机指针图](https://github.com/iFurySt/open-computer-use/blob/main/docs/references/codex-computer-use-reverse-engineering/software-cursor-overlay.md)能看到深灰指针与白边。[MacStories 的体验记录](https://www.macstories.net/notes/openais-new-codex-app-has-the-best-computer-use-feature-ive-ever-tested/)提及指针会随壁纸取色。[Windows 画图示例](https://gigazine.net/news/20260601-codex-windows-computer-use/)的[截帧](https://i.gzn.jp/img/2026/06/01/codex-windows-computer-use/04.png)可辨蓝色操作提示和 Esc 取消。2026-12-12 至 13 日核对。分平台取材重绘，动画属于示意，没有把某个版本的外观或本地网页的运行方法当成所有平台的实现。

## 金属灰版 fc1a797b · 从教你点到替你点

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| 片名、o1–o5 | 画板里的 737 已经离地，上色的一笔落在塔台旁。右下角有撤销按钮。截图问答为虚构对话，借工具还能操作电脑。 | P 的 unscaled 和 paint.html 的 #undo，A 的 Use the computer tool | B 的 Quick start，P 的 undo.clicked | P 的演示画面与 A、B 公开路线，非厂商会话实录 | 2026-12-13 已核 |
| u1–u5 | 这里由程序把任务与截图交给模型。点击动作可携带截图中的 x、y 坐标。 | A 的 Execute the requested actions、Return the screenshot，F 的 Click | B 的 Available actions，P 的 undo.undoAt | 一例，模型决策以固定输入示意 | 2026-12-13 已核 |
| u6–u8、b1 | 程序将撤销按钮内的点从 (672, 443) 换算到 (1344, 886)，通过浏览器模拟左击。按钮收到 mousedown、mouseup、click，错笔消失。 | P 的 00_paint.cjs 与完整回显 undo，paint.html 的 onclick | C 的 click，D 的顺序，P 的 unscaled.png 与 restored.png 不同，后者和 board.png 完全一致 | 本网页，无滚动，按钮内按下并松开 | 2026-12-13 已核 |
| a1–a7 | 回传的图供模型选起点。图上 (320, 180) 是翼根，宽高各减半，所以浏览器起点为 (640, 360)。省略换算会再落到塔台旁。 | A 的 Return the screenshot，P 的 env、screen、drag、points、unscaled | B 的 Size screenshots to fit image limits，P 的两组第一次 mousedown、板上两张截图 | 只限本次比例，画布局部偏移不在旁白展开 | 2026-12-13 已核 |
| b2–b7 | 拖动可用一串点指定。程序换算并按住左键，沿翼面外缘移动 12 次。画板连起相邻两点，抬起时填入选定的金属灰。 | F 的 Drag.path，P 的 events、paint.html 事件处理、edge12.png 和 filled.png | C、G，P 的移动数量与位置校验 | 本画板勾选闭合填色，移动数量排除按下前的定位 | 2026-12-13 已核 |
| d1–d4 | 两次按住时的移动次数相同，结果不同。新截图可以核对机翼已经涂好、塔台旁没有错笔。 | P 的 unscaled 和 events 各 12 次，A 的 Return the screenshot | B 的 Understand the agent loop，P 的 unscaled.png 与 filled.png | 计数是实验值，模型核对为机制示意 | 2026-12-13 已核 |
| d5–d6 | 对话里人按建议操作，在演示中模型发指令、程序执行。 | A 的 Execute the requested actions，P 的 undo 和 events | B 的 The computing environment | 截图路线，未声称所有模型一定会如此操作 | 2026-12-13 已核 |

## 历史稿 449ebc32

以下句号只对应 R8。当时的画布偏移和旧实验数据按 f5bfe2f5 追溯，不能与当前上色版的数据互换。

### open · 机翼为什么出现在塔台旁

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| 片名、o1 | 给《起飞》里的 737 补画机翼时，直接用缩略图上的路径会画到塔台旁的空中。 | P 的 unscaled，out/lab/unscaled.png | P 的 points 对比 drag，B 的 Size screenshots to fit image limits | 仅 P 的故意省略换算对照组 | 2026-12-12 已核 |
| o2–o4 | Computer Use 让模型借助工具操作图形界面。截图路线中模型根据图像和任务发出动作，配套程序执行。 | A 的 Use the computer tool | B 的 Quick start 和 The computing environment | A、B 的截图路线，未声称仅此一种 | 2026-12-12 已核 |
| o5–o6 | 可以调用系统接口模拟桌面上的鼠标，也可以单独向浏览器发输入。这次用的是运行在浏览器里的画板。 | A 的 Execute the requested actions，E 的开头与 Remarks | B 的 The computing environment，C 的 Remarks，P 的 env | Windows 为可选例子。本实验未控制系统指针 | 2026-12-12 已核 |

### scale · 三套位置

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| a1–a2 | 拖动指令能携带一串坐标，指示路径。本次从翼根起笔，截图中从左上角向右 320、向下 180 像素。 | F 的 Drag.path，P 的 drag 和 board.png | B 的 Available actions，C 的 Mouse class | P 选点，仅适用本图 | 2026-12-12 已核 |
| a3–a5 | 网页可视区的宽和高各被缩成一半。两轴分别乘 2，还原到浏览器的位置 (640, 360)。直接照抄则错误落在 (320, 180)，尺寸也减半。 | P 的 env、screen、points、events 和 unscaled | A 的 Preserve state and return observations，B 的 Size screenshots to fit image limits | P 的全幅等比缩放和单位设备倍率 | 2026-12-12 已核 |
| a6–a7 | 画板用浏览器位置减掉画布左上角 (66, 56)，得到画布内坐标 (574, 304)。 | P 中 paint.html 的 point 和 offset、events 中第一次 mousedown 的 local | C 的 Mouse class 及 P 中三组坐标逐项核算 | P 中画布无边框、未缩放，内部像素一一对应 | 2026-12-12 已核 |

### draw · 一笔的鼠标事件

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| b1–b3 | 程序将指针移至起点，按住左键，先向左略向上拖到翼尖，再向左，接着向右下方画回机身，再沿翼根向右上方连回起点。四条边各分成三步，画板共收到 12 个按住左键的移动事件。 | P 的 points 与 events，00_paint.cjs 的 steps | C 的 down、move、up，G 的 mousemove 示例，P 的四张 edge 图 | 计数排除按下之前的定位。12 是本次的步数 | 2026-12-12 已核 |
| b4–b5 | 画板将相邻点连成线，松开时按勾选的闭合填色设置填白。 | P 的 paint.html 中 lineTo、stroke 和 mouseup 处理，edge4.png → filled.png | G 的 lineTo、fill | 只描述本画板的填色选项，非浏览器默认动作 | 2026-12-12 已核 |
| b6 | 程序可以回传更新后的截图，模型据此核对结果。 | A 的 Return the screenshot | B 的 Understand the agent loop、Optimize model performance with prompting，P 的 filled.png | A、B 的流程，未保证每次都自动核对 | 2026-12-12 已核 |

### shift · 同一幅画，按钮换了位置

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c1–c2 | 画廊载入刚画好的图。初态收藏按钮可以在 (640, 240) 点到，截图与可视区等大。 | L 的 initial、hit.events 和 gallery.html | C、D，L 的 hit.png | L 的单次左键点击 | 2026-12-12 已核 |
| c3–c4 | 画名下插入两行说明，旧位置点中了段落。页面确实收到按下、松开和点击，按钮依然显示收藏。 | L 的 shifted、miss.events 中的 p 和 miss.pressed | D 的事件顺序，L 的 miss.png | L 的受控变动 | 2026-12-12 已核 |
| c5–c6 | 按新图修正到 (640, 340)，即向下移动 100 像素。新点击命中按钮，爱心填红，文字变成已收藏。 | L 的 actions.updated、retry.events 和 retry.pressed | C 与 D，L 的 retry.png，B 的核对与重试建议 | L 的实测结果，重试决策为机制示意 | 2026-12-12 已核 |

### close · 什么时候停

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| d1–d2 | 此处再点同一位置会取消收藏。成功后应当停止。 | L 的 retry 与 undo，gallery.html 的切换逻辑 | L 的 undo.png，A、B 的结果回传 | 仅 L 的收藏按钮 | 2026-12-12 已核 |
| d3–d5 | 在这两项操作里，模型选动作，程序把请求转成鼠标事件。回传的界面可供模型对照任务目标，判断该继续还是停止。 | A 的 Execute the requested actions、Return the screenshot | B 的 Understand the agent loop、Optimize model performance with prompting，P、L 的事件流 | 仅指所选鼠标动作，未断言模型能准确判断所有任务 | 2026-12-12 已核 |

## 取证中发现、没有进入成片的事实

A、B 都允许一次请求包含多个操作。不同的工具还可以直接读页面结构，本片不展开比较。

## 复核

2026-12-12 对照两组完整回显和初态、未换算、四条边、填色、点击、错位与取消的截图。分清截图、网页可视区与画布局部坐标，分清实际动作和厂商接口。成片待复核。

2026-12-13 按画板截图中的点重新点击撤销。回显的 undo.changed 和 undo.restored 都为真。核对 R10 中撤销位置、两套翼根坐标、拖动数量及检查结果的表述。R8 画廊事件未进入本轮正文。

新增停机位后再次运行 P。撤销前后的图像不同，撤销后与未画时一致。新旧路径按住左键的移动事件数相同。画板右下角和翼根位置保持不变。飞行段为插画的动画演绎，没有作为浏览器输入记录。

2026-12-13 定稿复查。对照 OpenAI、Anthropic 的截图与动作交接说明、浏览器鼠标接口及 P 的实际回显。对照开头与收尾，确认原图的近侧机翼原本存在，错在上色位置。按 fc1a797b 的 33 句检查名字、数字和措辞，统一画面文字和字幕。封面采用同一完成画面，主标题提问与片名相符。片尾仓库地址已从公开页面核对。
