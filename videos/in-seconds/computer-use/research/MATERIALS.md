# 《起飞》的造型依据

2026-12-12，按 WaterRun 的要求用真实照片核对两种飞机。机身与机坪不写字，不放航司标志。照片仅供参照，没有随项目分发。机场由本片的[场景源码](../tools/aircraft/model.cpp)与[通用客机模型](../../../../kit/models/airliners/README.md)生成。主机位拆成[底画](../src/design/airfield.png)和[结构层](../src/design/surface.png)。旧版片名曾使用[机坪近正面图](../src/design/apron-front.png)，当前飞行镜头取[同机位宽幅背景](../src/design/apron.png)。

| 对象 | 查看的实拍 | 采用的外形依据 |
|---|---|---|
| 离地的 737 | [D-ABKA，Flugzeug-Bild 实拍](https://www.flugzeug-bild.de/1200/d-abka-boeing-737-82r-08032019--136725.jpg) 和 [N16217，AeroInside 配图](https://www.aeroinside.com/img/aircrafts/aircraft-boeing-737-800-registration-N16217-aee526e8f9_b.jpg) | 侧前方略仰视。机鼻向前收尖，风挡接向上弧形机背。近翼在这个视角下投影较薄，位置接近舷窗带，近、远两台发动机有前后遮挡。参考离地时仍可见机轮的姿态。 |
| 机坪上的 747 | [汉莎机头实拍，Republic World](https://www.republicworld.com/business/industry/lufthansa-airlines-launches-five-day-direct-flights-from-hyderabad-to-frankfurt)、[KLM 侧前方实拍，Flight-Report](https://flight-report.com/fr/report/45624/klm-kl605-amsterdam-ams-san-francisco-sfo/) 和 [KLM 正面实拍，史基浦机场](https://www.schiphol.nl/nl/schiphol-als-buur/klm-neemt-afscheid-van-de-boeing-747/) | 抬高驾驶舱，保留上层客舱和两层窗带的高度差。接近正面观看时，四个进气口分列机鼻两侧，主轮在机身下成组着地。 |

改成三维后补看了 [737 机鼻侧面和前轮](https://www.flugzeug-bild.de/1024/air-berlin-d-abkn-boeing-737-800-wl-34329.jpg)、[747-400 上下窗带、驾驶舱与鼻锥](https://www.flugzeug-bild.de/1200/lufthansa-d-abtl-boeing-747-430-fra-eddf-122838.jpg)。同一机型的侧面、正面、尾部、机腹和三视图资料按用途收在[模型说明](../../../../kit/models/airliners/README.md)。早期的其他 747 照片只作机型家族共性参考。

### 2026-12-13 · 统一透视

R10 对两架飞机分别取景并缩放，前景 737 和远处 747 接近等宽。新版保留两套飞机几何，在米制场景里放置后再投影。机翼起点所在的前景深度为 137 米，后方机坪的参考深度为 341 米。两者共用焦距、观察点、竖直方向及光照方向。画布为 960 × 900，焦距取 2900 像素，地平线在第 610 行。三维投影参考点固定于画布 (574, 304)。上色版改从遮挡后可见的翼根边缘 (516, 308) 起笔。相机代码会检查两个局部坐标系能否反变换到同一观察点。

本次渲染的 737 横向边界约为 66–893 像素，747 约为 307–820 像素。两张图的画面尺度来自投影。背景的航站楼、山脊和塔台为程序绘制的布景，停机坪接缝、安全线、机轮接触阴影由地面交点决定。机身和机坪不写字。

[起飞轨迹](../src/design/flight/track.js)与 8 张有透明通道的 WebP 图集由[同一份三维源码](../tools/aircraft/model.cpp)计算，每帧重新求投影、遮挡和受光。进场和离场各有 96 帧，进场末帧、静态画板、离场首帧对准同一翼根。运动放慢，服务于画板叙事，不表示真实起飞速度、程序或性能。每个图集存放 24 帧，矩形位置只用来裁帧，没有对机身做二维形变。图集和底画均为可重建的原画资产。


### 航站楼机位

按 WaterRun 的后续要求，R12 在上述两架以外增加三架客机。各机仍用原 737-800 与 747-400 网格，按部件替换尾翼、翼梢、发动机短舱和机腹的颜色。配色和几何斜纹均为本片设计，未添加航司标识、文字或编号。原始参考截图只用于确认位置，不随片入库。

| 停机位 | 机型与涂装 | 世界坐标 X、Y（米） | 机身方向参数 | 960 像素画布的横向范围 |
|---|---|---|---|---|
| 航站楼左侧 | 747-400，紫罗兰与粉色 | −70、722 | 128° | 52–315 |
| 航站楼中间 | 737-800，青绿与薄荷色 | −10、736 | 121° | 359–507 |
| 航站楼右侧 | 737-800，琥珀与明黄 | 82、724 | 229° | 744–891 |

三架客机分别计算涂装、起落架接地与日照投影。第一版试排后排机轮与前排翼尖在画面上相碰。把后排机位和航站楼同时向后退，前排的翼尖和红色垂尾与三架后排客机分开。近处爬升的 737、原有的红尾 747 及其深度都保留。全景、画板底画和机翼填色来自同一场景，局部镜头只裁切。

## 上色与模型标志

主图是带不透明底漆的[完整飞机](../src/design/airfield.png)。[金属灰材质](../src/design/surface.png)仅在翼面实际可见处有色，按 WaterRun 指定的机翼截图，最终色直接采用机体原材质。原画先用不透明灰白底漆区分待着色的翼面，着色后重新呈现其三维光照与金属明暗。本片对主机移除了通用模型近景下的纵横分缝细杆，统一可见翼面的材质，避免把结构线误看成未收起的操作轨迹。原机型模型未改。离场图集使用同一个着色函数。画板离线运行时读取同一张材质的内嵌副本，实验脚本校验两份数据相同。工具栏由本片画板网页直接生成，复现时用 00_paint.cjs --art。

按 WaterRun 的要求，用[单色 ChatGPT 标志](../src/design/chatgpt.svg)指代用户正在对话的模型。图形复用仓库已有的 [ChatGPT 矢量标志](../../../standalone/chain-of-thought/src/assets/chatgpt-logo.svg)，出处为 [Wikimedia Commons 的 File:ChatGPT logo.svg](https://commons.wikimedia.org/wiki/File:ChatGPT_logo.svg)，2026-12-13 复核。保留图形比例，深色背景上使用白色。商标权益归权利人所有，只用于说明对象，不代表权利人参与或认可本片，不随本片 GPL 授权。

## Codex 操作提示

R8 按 [OpenAI 演示封面](https://pbs.twimg.com/amplify_video_thumb/2044827718240600064/img/AJgNSenD5crsQCZq.jpg)画了亮蓝鼠标。WaterRun 提醒「ComputerUse的鼠标不是黑的吗?」。2026-12-12 至 13 日对照实机画面复查。封面是宣传构图，无法仅凭它判断任务执行时的指针颜色。

| 参照 | 采用与限制 |
|---|---|
| [OpenAI 介绍 Mac 上的独立指针](https://openai.com/index/codex-for-almost-everything/)和[平台区别](https://learn.chatgpt.com/docs/computer-use) | macOS 支持独立光标，Windows 在活动桌面操作。旁白讲网页操作原理，不把本片实验说成 Codex 内部录屏。 |
| [指针外观记录](https://github.com/iFurySt/open-computer-use/blob/main/docs/references/codex-computer-use-reverse-engineering/software-cursor-overlay.md)及其中的[局部图](https://raw.githubusercontent.com/iFurySt/open-computer-use/main/docs/references/codex-computer-use-reverse-engineering/assets/extracted-2026-04-19/official-software-cursor-pointer-raw-crop.png) | 深炭灰填充，白色细边，圆润的三角形朝左上，右下内凹。以尖端为落点。仅作外观参考，未引入客户端图像或代码。 |
| [MacStories 使用记录](https://www.macstories.net/notes/openais-new-codex-app-has-the-best-computer-use-feature-ive-ever-tested/) | 指针颜色可能随壁纸变化。靠近按钮时走缓弧，拖动期间沿实验轨迹。 |
| [GIGAZINE 的 Windows 画图记录](https://gigazine.net/news/20260601-codex-windows-computer-use/)与[接管提示](https://i.gzn.jp/img/2026/06/01/codex-windows-computer-use/04.png) | 只取上沿蓝底白字提示与 Esc 取消的布局信息。边缘用低亮度蓝线，按 WaterRun 要求保留。蓝边、提示和深灰指针在执行窗口内组合使用。文案是中文简写，按压反馈为演示放大。 |

[绘制代码](../src/js/parts.js)由本片自行编写。照片和网页截图不随仓库分发。整个制作过程未用 Computer Use 接管真实桌面。

[画板](lab/paint.html)有画笔、颜色、闭合填色与撤销。[画廊](lab/gallery.html)展示画完的图。按[实验步骤](FACTS.md)重放可取得错误换算、撤销、四条边、填色及收藏的不同状态。画板、画廊、插画与程序配乐是可编辑源文件，随项目以 GPL-3.0-or-later 提供。
