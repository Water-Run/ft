# 《起飞》的造型依据

2026-12-12，按 WaterRun 的要求用真实照片核对两种飞机。机身与机坪不写字，不放航司标志。照片仅供参照，没有随项目分发。机场由本片的[场景源码](../tools/aircraft/model.cpp)与[通用客机模型](../../../../kit/models/airliners/README.md)生成。主机位拆成[底画](../src/design/airfield.png)和[结构层](../src/design/surface.png)，片名使用另一机位的[机坪近正面图](../src/design/apron-front.png)。

| 对象 | 查看的实拍 | 采用的外形依据 |
|---|---|---|
| 离地的 737 | [D-ABKA，Flugzeug-Bild 实拍](https://www.flugzeug-bild.de/1200/d-abka-boeing-737-82r-08032019--136725.jpg) 和 [N16217，AeroInside 配图](https://www.aeroinside.com/img/aircrafts/aircraft-boeing-737-800-registration-N16217-aee526e8f9_b.jpg) | 侧前方略仰视。机鼻向前收尖，风挡接向上弧形机背。近翼在这个视角下投影较薄，位置接近舷窗带，近、远两台发动机有前后遮挡。参考离地时仍可见机轮的姿态。 |
| 机坪上的 747 | [汉莎机头实拍，Republic World](https://www.republicworld.com/business/industry/lufthansa-airlines-launches-five-day-direct-flights-from-hyderabad-to-frankfurt)、[KLM 侧前方实拍，Flight-Report](https://flight-report.com/fr/report/45624/klm-kl605-amsterdam-ams-san-francisco-sfo/) 和 [KLM 正面实拍，史基浦机场](https://www.schiphol.nl/nl/schiphol-als-buur/klm-neemt-afscheid-van-de-boeing-747/) | 抬高驾驶舱，保留上层客舱和两层窗带的高度差。接近正面观看时，四个进气口分列机鼻两侧，主轮在机身下成组着地。 |

改成三维后补看了 [737 机鼻侧面和前轮](https://www.flugzeug-bild.de/1024/air-berlin-d-abkn-boeing-737-800-wl-34329.jpg)、[747-400 上下窗带、驾驶舱与鼻锥](https://www.flugzeug-bild.de/1200/lufthansa-d-abtl-boeing-747-430-fra-eddf-122838.jpg)。同一机型的侧面、正面、尾部、机腹和三视图资料按用途收在[模型说明](../../../../kit/models/airliners/README.md)。早期的其他 747 照片只作机型家族共性参考。

两架飞机处在同一幅虚构机场插画的不同景深。主图采用拼合机位，机坪用独立的地面透视。机身和停机坪没有字。右侧的画板工具及画廊说明属于界面。

蓝色鼠标参照 [OpenAI 演示封面](https://pbs.twimg.com/amplify_video_thumb/2044827718240600064/img/AJgNSenD5crsQCZq.jpg)的蓝色圆角箭头与白边，用本片 [parts.js](../src/js/parts.js) 的路径重画。蓝色边缘按策划者要求定制，没有截取用户桌面或客户端资源。

[画板](lab/paint.html)有画笔、颜色、闭合填色与撤销。[画廊](lab/gallery.html)展示画完的图。按[实验步骤](FACTS.md)重放可取得错误换算、撤销、四条边、填色及收藏的不同状态。画板、画廊、插画与程序配乐是可编辑源文件，随项目以 GPL-3.0-or-later 提供。
