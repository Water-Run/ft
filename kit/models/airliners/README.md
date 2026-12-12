# 民航客机模型

这里提供可编辑的 737-800 与 747-400，供科普视频复用。两者均为起落架放下、装有翼梢小翼的客机外形。用于辨认轮廓、比较布局和演示图形操作。机身无文字、无航司标志。

这些是按公开尺寸、三视图和照片重建的近似模型。局部断面、曲率、舱门位置、窗距、整流罩、叶片和涂装为视觉拟合，不具备工程测绘精度。没有客舱内部、舵面骨架和收放机构，模型本身也不含飞行仿真。

## 使用

从仓库根目录运行。需要 Node、可编译 C++17 的 g++ 和仓库的 FFmpeg。只构建或查看模型不需要配音、联网、访问桌面或打开任何视频目录。

```sh
node kit/models/airliners/build.cjs
node kit/models/airliners/check.cjs
```

- `out/airliners/index.html` 是独立的离线 WebGL 2 查看页，内嵌两个 GLB。切换型号时保留机位，可拖动旋转、滚轮缩放、按住 Shift 拖动平移。点「机头细节」比较风挡和鼻锥。
- `out/airliners/737-800.glb` 与 `747-400.glb` 可导入 Blender 等支持 glTF 2.0 的软件。单位为米，Y 向上，机头朝负 X。机身蒙皮和其他部件材质分开。机身、风挡、主翼、平尾、垂尾、起落架和各台发动机可单独选取。
- `out/airliners/737.png` 与 `747.png` 是无字八视图，依次为正视、侧视、斜前、尾视、俯视、斜下、斜后和仰视。检查脚本另在同目录输出侧面、斜前和机头的查看页截图。
- `build.cjs models` 只导出模型与八视图，`build.cjs viewer` 只用已有 GLB 更新查看页。编译器路径可以通过环境变量 `CXX` 指定。不支持 OpenMP 的编译器可设 `AIRCRAFT_OMP=0`。没有 WebGL 环境时，`check.cjs --mesh-only` 只做网格检查，并在记录里写明没有验证查看页。

下一部片子可在准备阶段把所需角度渲染为本片的画面素材，记录来源版本和生成参数。运行时不要依赖另一片的目录或临时输出。要增加新机型，先补该机型的证据与测试，避免直接改掉既有机型的尺寸。涉及尺寸、状态或机型的口播和标注，仍需在使用方的 FACTS 中逐项核实。

## 建模流程

1. **固定子型号与状态。** 把是否有翼梢小翼、起落架状态和镜头方向记下来。把机长、翼展、总高换到同一单位。机头定在 X 为零处，向后为正，Z 向上，机坪为零高。正视校准横向间距，侧视校准站位，俯视校准后掠、翼根弦长和尾翼范围。近大远小的照片用于查外观，不能直接从照片像素量出真机尺寸。
2. **先校轮廓。** 在 [airframe.hpp](airframe.hpp) 的 `sections` 中填写纵向站位、半宽、上边界和下边界。用分段保形 Hermite 曲线插值。看无标志侧影和顶视图，先修整体宽度、机鼻与尾锥收束、背鳍、上下两层客舱的过渡。截面之间若有局部反弯，查控制点与切线。
3. **单独做驾驶舱。** `flightDeck()` 给左右各三扇玻璃定义上、下沿端点。前缘接鼻锥，后缘接驾驶舱顶，侧框接机身。玻璃有各自的面朝向和窗柱，机身用连续法线消除亮缝。737 留意前风挡下沿与侧窗相接的折点，747 同时看主层舷窗、风挡和上层窗带的高度差。
4. **装配其余部件。** `foil()` 用每个半展位置上的前缘、后缘、高度和厚度连接翼面。两侧对称生成。先在俯视图检查吊架相对于前缘的位置，再到正视图数进气口，最后从机腹看发动机、襟翼整流罩、轮组是否相互穿插。检查机轮接地用同一相机投影到地平面。
5. **选镜头。** [views.hpp](views.hpp) 负责相机、光照、遮挡与视图输出，[raster.hpp](raster.hpp) 提供几何和光栅化。先出正交视图，再比较不同焦距和观察角度的透视。遇到近侧发动机遮住远侧发动机，先旋转视角确认模型完整，不能为让四个进气口同时上屏而移动真实挂点。
6. **检查输出。** [export.hpp](export.hpp) 与 [build.cjs](build.cjs) 导出 GLB。[check.cjs](check.cjs) 检查二进制长度、组件、三角索引、法线、尺度和预设机位的渲染。再看无字缩略图、侧前方近景、机鼻特写和片中最小实际尺寸。核对遮挡、窗框接缝、短舱与机身的连接、透视和阴影。数值检查不能判断像不像。

## 这次迭代留下的经验

| 观感问题 | 定位方式 | 修改 |
|---|---|---|
| 737 鼻尖与风挡像一段连续圆弧 | 侧照对齐前舱门、鼻轮和窗框，检查风挡下沿与鼻锥上缘的斜率变化 | 重排鼻锥截面和风挡端点，保留窗柱及下沿折角 |
| 747 前半身像球，玻璃像一条平带 | 把接近正面的照片与完整侧面、斜前方同时对照，检查鼻尖高度、机腹曲线、前轮与上层客舱后缘 | 调整机腹收束、窗带和风挡，主画面转到侧前方，另取展示四台发动机的机位 |
| 正视正确，转到侧面就出现断窗或折痕 | 比较导出的 GLB 与离线图，放大舱门、驾驶舱侧柱 | 按窗中心决定整扇窗是否保留。GLB 与光栅图共用机身法线，玻璃保留独立法线 |
| 模型正确，视频里偶尔只剩指针 | 对照原画、单帧和实际编码后的连续帧 | 先解码各层，按需复用已绘制的画布。逐帧检查解码结果，不能只看页面截图 |

## 尺寸和照片依据

2026-12-12 查阅。建模用三视图约束姿态和比例，局部细节对照多张不同来源的实拍。只记录来源和方法，不分发参考照片、图纸或原厂模型。

- 737-800 采用[波音 737 NG 型号表](https://www.boeing.com/commercial/737ng)和[737-800 三视图](https://www.bernardsmith.name/aircraft/boeing_b737_800/files/b737-800.jpg)，结合[波音 737-800 尺寸页](https://www.aircraftinvestigation.info/airplanes/images/Boeing_737-800/image1.png)。主体标称约 39.5 米长、35.8 米翼展、12.5 米高。比对[风挡与前轮](https://www.flugzeug-bild.de/1024/air-berlin-d-abkn-boeing-737-800-wl-34329.jpg)、[斜前方近照](https://www.flugzeug-bild.de/1024/tuifly-d-ahfl-boeing-737-800-wl-34017.jpg)、[离地侧照](https://www.aeroinside.com/img/aircrafts/aircraft-boeing-737-800-registration-N16217-aee526e8f9_b.jpg)、[机腹](https://www.aeroinside.com/img/aircrafts/aircraft-boeing-737-800-registration-EI-DCK-c84579dfab_b.jpg)和[斜后方翼梢](https://blog-imgs-166-origin.fc2.com/w/i/n/winglet7472/IMG_2099.jpg)。
- 747-400 采用[汉莎 747-400 机队资料](https://www.lufthansa.com/gb/en/744)和[三视图](https://www.al-airliners.be/boeing/747-400.jpg)。机长 70.66 米、翼展 64.44 米、机高约 19.4 米。比对[前舱侧照](https://www.flugzeug-bild.de/1200/lufthansa-d-abtl-boeing-747-430-fra-eddf-122838.jpg)、[全侧面](https://www.flugzeug-bild.de/1200/lufthansa-d-abvy-boeing-747-430-nordrhein-westfalen-92458.jpg)、[停场斜前方](https://flight-report.com/fr/report/45624/klm-kl605-amsterdam-ams-san-francisco-sfo/)、[正面](https://www.schiphol.nl/nl/schiphol-als-buur/klm-neemt-afscheid-van-de-boeing-747/)、[机腹](https://www.aeroinside.com/img/aircrafts/aircraft-boeing-747-400-registration-TF-AMU-d94ae5f557_b.jpg)和[尾视](https://storage.googleapis.com/stateless-the-airchive/2023/05/SINGAPORE-747-400-1.jpg)。

本目录依据项目许可 GPL-3.0-or-later 提供。策划 WaterRun，建模、渲染、导出与查看页由 GPT-6.3 Astra 实现。
