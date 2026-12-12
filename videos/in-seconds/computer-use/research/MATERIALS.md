# 《起飞》的造型依据

2026-12-12，按 WaterRun 的要求用真实照片核对两种飞机。机身与机坪不写字，不放航司标志。照片仅供参照，没有随项目分发。机场由本片的[场景源码](../tools/aircraft/model.cpp)与[通用客机模型](../../../../kit/models/airliners/README.md)生成。主机位拆成[底画](../src/design/airfield.png)和[结构层](../src/design/surface.png)，片名使用另一机位的[机坪近正面图](../src/design/apron-front.png)。

| 对象 | 查看的实拍 | 采用的外形依据 |
|---|---|---|
| 离地的 737 | [D-ABKA，Flugzeug-Bild 实拍](https://www.flugzeug-bild.de/1200/d-abka-boeing-737-82r-08032019--136725.jpg) 和 [N16217，AeroInside 配图](https://www.aeroinside.com/img/aircrafts/aircraft-boeing-737-800-registration-N16217-aee526e8f9_b.jpg) | 侧前方略仰视。机鼻向前收尖，风挡接向上弧形机背。近翼在这个视角下投影较薄，位置接近舷窗带，近、远两台发动机有前后遮挡。参考离地时仍可见机轮的姿态。 |
| 机坪上的 747 | [汉莎机头实拍，Republic World](https://www.republicworld.com/business/industry/lufthansa-airlines-launches-five-day-direct-flights-from-hyderabad-to-frankfurt)、[KLM 侧前方实拍，Flight-Report](https://flight-report.com/fr/report/45624/klm-kl605-amsterdam-ams-san-francisco-sfo/) 和 [KLM 正面实拍，史基浦机场](https://www.schiphol.nl/nl/schiphol-als-buur/klm-neemt-afscheid-van-de-boeing-747/) | 抬高驾驶舱，保留上层客舱和两层窗带的高度差。接近正面观看时，四个进气口分列机鼻两侧，主轮在机身下成组着地。 |

改成三维后补看了 [737 机鼻侧面和前轮](https://www.flugzeug-bild.de/1024/air-berlin-d-abkn-boeing-737-800-wl-34329.jpg)、[747-400 上下窗带、驾驶舱与鼻锥](https://www.flugzeug-bild.de/1200/lufthansa-d-abtl-boeing-747-430-fra-eddf-122838.jpg)。同一机型的侧面、正面、尾部、机腹和三视图资料按用途收在[模型说明](../../../../kit/models/airliners/README.md)。早期的其他 747 照片只作机型家族共性参考。

两架飞机处在同一幅虚构机场插画的不同景深。主图采用拼合机位，机坪用独立的地面透视。机身和停机坪没有字。右侧的画板工具及画廊说明属于界面。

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
