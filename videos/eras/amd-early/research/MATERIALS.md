# 实物与印刷材料

2026-12-12 取得并查看。原图地址由下列文件页的 Original file 取得，文件名、作者、许可、SHA-256 以 [photos.json](photos.json) 为准。[下载脚本](../tools/photos.py) 逐项核验，文件留在 `_src/`。审片页的“实物与史料”可点开各图，含作者、原图与授权链接。

| 代号 | 对象及来源 | 作者 | 许可 |
|---|---|---|---|
| argon | [早期 Athlon 黑色卡匣，印着第七代处理器](https://commons.wikimedia.org/wiki/File:Argonathlon.jpg) | Maddmaxstar，原发于英文维基百科 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| xp | [绿色 Athlon XP，标签 AXDA2500DKV4D](https://commons.wikimedia.org/wiki/File:KL_AMD_Athlon_XP_Barton.jpg) | Konstantin Lanzet | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| brown | [棕色 Athlon XP，同订货号](https://commons.wikimedia.org/wiki/File:AMD-Athlon-AXDA2500DKV4D.webp) | ZyMOS | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| die | [Barton 显微照片，作者记为 AXDA2500DKV4D](https://commons.wikimedia.org/wiki/File:AMD_Athlon_XP_Barton_die.JPG) | Pauli Rautakorpi | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| early | [Athlon Model 2](https://commons.wikimedia.org/wiki/File:Athlon_model_2.jpg) | Schwarzkaiser | 作者放入公有领域 |
| board | [主板上的 Athlon 64](https://commons.wikimedia.org/wiki/File:AMD_Athlon_64_CPU_on_motherboard.jpg) | Nayuki | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| pins | [Athlon XP 3200+ 背面](https://commons.wikimedia.org/wiki/File:Athlon_XP_3200_d.jpg) | ADwarf | 作者放入公有领域 |
| duron | [Duron 900 MHz](https://commons.wikimedia.org/wiki/File:AMD_Duron_900MHz_(50503973078).jpg) | Razor512 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| sempron | [主板上的 Sempron 2600+](https://commons.wikimedia.org/wiki/File:Gigabyte_7VT600P-RZ_-_AMD_Sempron_SDA2600DUT3D-9957.jpg) | Raimond Spekking | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| x2 | [Athlon 64 X2 5050e](https://commons.wikimedia.org/wiki/File:AMD_Athlon_64_X2_5050e_20090523.jpg) | MiNe | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| phenom | [Phenom II X4 905e 和包装](https://commons.wikimedia.org/wiki/File:AMD_Phenom_II_X4_905e_and_its_box_20091026.jpg) | JupiterSSJ4 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

**图像与正文的边界。** 订货号另见 [FACTS](FACTS.md) 的 b 段。印字、金色触点、绿色基板、裸露的中央核心及四个支点都可在照片核对；样片的板色为美术选色。实物照片拍摄时间不冒充产品上市日期。A1 裁切、转动 xp，A2 展示 die，B1 单色排印 early，C1 局部展示 die，第二稿 C2 曾裁切 brown，第三稿改为综合成绩；全图索引仅按尺寸适配。型号与评测不同的实物没有充当被测样品。B1 日期为秋叶原早期速龙的正规渠道发售日期。骨架、走线与比较图原创，非解剖、工程复原。报价字段来自原始帖子，结构见 [记录](lab/out_01_records.json)，未复制网站截图或评测图表。

**交付界线。** 本地审片保留照片原授权，不为第三方照片、产品标记或在线试读另授 GPL。尤其 xp 的相同方式共享条款须在公发前处理，优先换用可按项目要求再分发的实拍或取得许可，再核查其他图片、声音和完整可编辑交付包。若本项目委托外部制作，仍须按 GPL-3.0-or-later 提供可编辑源码。

**第三稿新增。** argon 取自文件页原图，核过上沿印字，A4 按比例排印。照片展示当时的标记，没有把它指认为开售当夜卖出的某一颗。A5 和 C2 的对比数据分别取 ComputerBase 的 2011 渲染分数与 2006 综合成绩，见[核对原表摘录](lab/computerbase.txt)。另两张来自两次北京报价、PCSTATS 游戏测试。三次发售现场的新闻照片只留出处，未作再分发。A4 与 A1 一样需在公开交付前核对 BY-SA 3.0 条款或换用另获授权的实物照。

**字体和听觉。** 字体用仓库清单固定版本，关键帧用 Noto Sans SC、Noto Serif SC、Inter、JetBrains Mono、VT323。审片 UI 前四款做字集子集，OFL 1.1 及版权声明嵌在页面“署名、素材许可与版本”。首轮五段试听和第二、三稿 V1 的开场短试读使用 MiniMax speech-2.8-hd，具体 ID 与速度见 [试听脚本](../tools/voices.py)。三首原创小样来自 [music_demos.py](../tools/music_demos.py)，没有第三方音乐采样。

## 三期联审第二版

本片器乐试样《柜台午后》由 [乐谱](../tools/music.py) 调用[三期共用的合成器](../../amd-early/tools/ensemble.py)生成，无第三方采样。短试读和合成器乐分轨，接续试听跳过片尾署名。图像按照片表中的原许可展示，联审页“校对与出处”提供原链接、作者、许可和字体声明。标题用绿色封装的速龙 XP，早期卡匣另列。

## 第一轮预览

由 `tools/prepare-film.cjs` 核对已登记原件的 SHA-256，转为浏览器预览用的本地 JPEG。argon、early、xp、die、brown、board、duron、sempron 在画面上标作者和原许可，缩放、裁取局部或旋转，文件名和许可版本见 [photos.json](photos.json)。其余素材留作备选。开场店面、咖啡馆、时钟、波形、插槽、内存地址、渲染、飞越场景、包装均为原创图解。硬件接口、内存块数、进度条、信号脉冲只说明位置、方向与分工，不能读出实测延时、精确比例或电路布局。卷帘门与双核演示按 [FACTS](FACTS.md) 中的现场记录示意。插图不复原特定顾客容貌。实测帧率来自既有表格，插图与评测游戏的实际画面无关。
