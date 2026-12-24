# 事实表：磁带、磁盘和软盘

本表是本片文案的事实底账。文案里每一句可核查的陈述都在这里找到对应行；行内给出依据、定位、核查状态、适用范围与日期。
没有进入成片的事实另列 [§5](#5-未进入成片的事实)，供日后更新时取用。

## 0. 取证范围与写法

| 项 | 内容 |
|---|---|
| 取证日期 | 2026-12-07（表中「核查日期」列即此日） |
| 对象 | 英文维基百科条目（纯文本 extract 与原始 wikitext）、Computer History Museum 里程碑页、IBM 官方机型页、LTO 官方路线图、Seagate 官方新闻稿、pricepergig 价格页 |
| 核查状态 | **已核查**＝本轮实际打开该页面并读到支撑该陈述的原文；**已核查（推得）**＝由两条以上已核查陈述合成，标出推得方式；**待核实**＝尚无可复查依据，不得进入定稿 |
| 适用范围 | 该陈述在什么范围成立（如仅某型号、仅某年代、仅某口径） |
| 来源日期 | 维基条目为最后修订时间；CHM 页为页面自带的 `Rev:` 标记；官方页为发布或修订日期 |
| 依据写法 | 表内用来源编号（如 `W7`、`C5`）；编号在 [§1](#1-来源清单) 对应完整 URL 与定位说明 |

口径约定（与系列说明一致）：**容量用十进制（1 KB = 1000 B）**，来源本身另用口径的，在「适用范围」列注明；
面密度用 bit/in²；速度用 MB/s。文案未做单位换算的地方，原始数值按来源原样保留。

**叙事句**（过渡、提问、总结，不含外部事实）在表内标「叙事句」，不另给依据。

引文内的引号与撇号统一用直排写法（原文为弯引号、弯撇号），文字本身逐字不改；跨句引文用「…」标出省略处。

## 1. 来源清单

### 维基百科（英文）

| 编号 | 条目 | URL | 最后修订 |
|---|---|---|---|
| W1 | IBM 305 RAMAC | https://en.wikipedia.org/wiki/IBM_305_RAMAC | 2026-09-10 |
| W2 | History of IBM magnetic disk drives（`IBM 1301`、`IBM 2314`、`IBM 3340` 三个条目均重定向至此） | https://en.wikipedia.org/wiki/History_of_IBM_magnetic_disk_drives | 2026-11-30 |
| W3 | Floppy disk | https://en.wikipedia.org/wiki/Floppy_disk | 2026-12-04 |
| W4 | UNISERVO I | https://en.wikipedia.org/wiki/UNISERVO_I | 2026-01-01 |
| W5 | IBM 729 | https://en.wikipedia.org/wiki/IBM_729 | 2025-07-28 |
| W6 | 9-track tape | https://en.wikipedia.org/wiki/9-track_tape | 2026-09-06 |
| W7 | Magnetic hysteresis | https://en.wikipedia.org/wiki/Magnetic_hysteresis | 2026-03-28 |
| W8 | Magnetic domain | https://en.wikipedia.org/wiki/Magnetic_domain | 2026-11-23 |
| W9 | Superparamagnetism | https://en.wikipedia.org/wiki/Superparamagnetism | 2026-06-20 |
| W10 | Magnetic storage（`Magnetic recording` 重定向至此） | https://en.wikipedia.org/wiki/Magnetic_storage | 2026-11-24 |
| W11 | Hard disk drive | https://en.wikipedia.org/wiki/Hard_disk_drive | 2026-12-04 |
| W12 | Hard disk drive performance characteristics（`Seek time`、`Rotational delay` 重定向至此） | https://en.wikipedia.org/wiki/Hard_disk_drive_performance_characteristics | 2026-11-26 |
| W13 | Cylinder-head-sector | https://en.wikipedia.org/wiki/Cylinder-head-sector | 2026-09-06 |
| W14 | Density (computer storage)（`Data density` 重定向至此） | https://en.wikipedia.org/wiki/Density_(computer_storage) | 2026-11-17 |
| W15 | Head crash | https://en.wikipedia.org/wiki/Head_crash | 2026-11-21 |
| W16 | Stepper motor | https://en.wikipedia.org/wiki/Stepper_motor | 2026-10-04 |
| W17 | Voice coil（`Voice coil motor` 重定向至此） | https://en.wikipedia.org/wiki/Voice_coil | 2026-11-23 |
| W18 | Perpendicular recording（`Perpendicular magnetic recording` 重定向至此） | https://en.wikipedia.org/wiki/Perpendicular_recording | 2026-11-03 |
| W19 | Shingled magnetic recording | https://en.wikipedia.org/wiki/Shingled_magnetic_recording | 2026-11-08 |
| W20 | Heat-assisted magnetic recording | https://en.wikipedia.org/wiki/Heat-assisted_magnetic_recording | 2026-11-25 |
| W21 | Group coded recording | https://en.wikipedia.org/wiki/Group_coded_recording | 2026-11-07 |
| W22 | Linear Tape-Open | https://en.wikipedia.org/wiki/Linear_Tape-Open | 2026-12-04 |
| W23 | Magnetic-tape data storage | https://en.wikipedia.org/wiki/Magnetic-tape_data_storage | 2026-11-19 |
| W24 | Tape drive | https://en.wikipedia.org/wiki/Tape_drive | 2026-08-19 |
| W25 | UNIVAC I | https://en.wikipedia.org/wiki/UNIVAC_I | 2026-11-01 |
| W26 | Manchester code（`Phase encoding` 重定向至此） | https://en.wikipedia.org/wiki/Manchester_code | 2026-11-14 |
| W27 | Disk read-and-write head | https://en.wikipedia.org/wiki/Disk_read-and-write_head | 2025-09-22 |
| W28 | Drum memory | https://en.wikipedia.org/wiki/Drum_memory | 2026-12-03 |
| W29 | Magnetic-core memory | https://en.wikipedia.org/wiki/Magnetic-core_memory | 2026-12-03 |
| W30 | Hard disk drive（与 W11 同一 URL，按 2026-12-14 修订版重读） | https://en.wikipedia.org/wiki/Hard_disk_drive | 2026-12-14 |
| W31 | Solid-state drive | https://en.wikipedia.org/wiki/Solid-state_drive | 2026-12-12 |
| W32 | Cold data | https://en.wikipedia.org/wiki/Cold_data | 2024-06-20 |
| W33 | Hierarchical storage management | https://en.wikipedia.org/wiki/Hierarchical_storage_management | 2026-12-07 |
| W34 | Oracle bone script | https://en.wikipedia.org/wiki/Oracle_bone_script | 2026-11-25 |
| W35 | Stone Drums of Qin（秦石鼓） | https://en.wikipedia.org/wiki/Stone_Drums_of_Qin | 2026-06-01 |
| W36 | Cai Lun（蔡伦） | https://en.wikipedia.org/wiki/Cai_Lun | 2026-12-03 |
| W37 | Punched tape（打孔纸带） | https://en.wikipedia.org/wiki/Punched_tape | 2026-12-10 |
| W38 | Punched card（打孔卡片） | https://en.wikipedia.org/wiki/Punched_card | 2026-12-14 |
| W39 | Alexander Bain (inventor)（亚历山大·贝尔） | https://en.wikipedia.org/wiki/Alexander_Bain_(inventor) | 2026-11-23 |
| W40 | Jacquard machine（雅卡尔提花机） | https://en.wikipedia.org/wiki/Jacquard_machine | 2026-12-16 |
| W41 | Xiping Stone Classics（熹平石经） | https://en.wikipedia.org/wiki/Xiping_Stone_Classics | 2026-03-26 |

### Computer History Museum 里程碑

| 编号 | 页面 | URL | 页面 Rev |
|---|---|---|---|
| C1 | 1956: First commercial hard disk drive shipped | https://www.computerhistory.org/storageengine/first-commercial-hard-disk-drive-shipped | 2018-09-19 |
| C2 | 1961: Flying heads improve HDD capacity & speed | https://www.computerhistory.org/storageengine/flying-heads-improve-hdd-capacity-speed | 2018-09-19 |
| C3 | 1965: First cartridge HDD and voice coil actuator | https://www.computerhistory.org/storageengine/first-cartridge-hdd-and-voice-coil-actuator | 2018-09-19 |
| C4 | 1966: Ferrite heads improve HDD speed & density | https://www.computerhistory.org/storageengine/ferrite-heads-improve-hdd-speed-density | 2018-09-19 |
| C5 | 1971: Track-following servo quadruples HDD density | https://www.computerhistory.org/storageengine/track-following-servo-quadruples-hdd-density | 2019-09-09 |
| C6 | 1973: "Winchester" pioneers key HDD technology | https://www.computerhistory.org/storageengine/winchester-pioneers-key-hdd-technology | 2018-09-19 |
| C7 | 1971: Floppy disk loads mainframe computer data | https://www.computerhistory.org/storageengine/floppy-disk-loads-mainframe-computer-data | 2015-12-02 |
| C8 | 1976: Minicomputers stimulate floppy disk sales | https://www.computerhistory.org/storageengine/minicomputers-stimulate-floppy-disk-sales | 2018-09-19 |
| C9 | 2014: HDD areal density reaches 1 terabit/sq. in. | https://www.computerhistory.org/storageengine/hdd-areal-density-reaches-1-terabit-sq-in | 2018-06-03 |
| C10 | 1953: Whirlwind computer debuts core memory | https://www.computerhistory.org/storageengine/whirlwind-computer-debuts-core-memory | 页面未标注 Rev，2026-12-07 取 |

### 官方与厂商

| 编号 | 来源 | URL | 日期 |
|---|---|---|---|
| P1 | Seagate 新闻稿《Seagate Delivers Industry's Highest Capacity Hard Drives with Next-Generation Mozaic 4+》 | https://www.seagate.com/stories/articles/seagate-delivers-industrys-highest-capacity-hard-drives-with-next-generation-mozaic-4/ | 2026-03-03 |
| P2 | LTO Ultrium 路线图 | https://www.ltoultrium.com/lto-ultrium-roadmap/ | 路线图 2025-11 修订 |
| P3 | pricepergig 价格页 | https://pricepergig.com/ | 页面未标注日期，2026-12-07 取 |
| P4 | IBM 官方机型页《The IBM 650》 | https://www.ibm.com/history/650 | 页面未标注日期，2026-12-07 取 |

## 2. 取证环境

- 系统：Windows 11 / PowerShell 7；Python 3.14（仅标准库）；Node（`kit/tools`）
- 抓取方式：Python `urllib` + 描述性 User-Agent（`ft-storage-media-research/1.0`）
- 维基条目取 `action=query&prop=extracts&explaintext=1`（正文）与 `action=raw`（表格与原始 wikitext）；
  遇 429 限流按 8/16/32 秒退避重试
- 抓取脚本与正文缓存留在 `research/_src/`（按仓库规则不入库）；`research/_src/wiki/*.txt` 为本轮抓到的条目正文
- 条目最后修订时间由 `action=query&prop=revisions&rvprop=timestamp` 单独取，脚本 `research/_src/fetch_revs.py`
- 本轮没有做实验、没有跑真实设备，因此表中没有「实验回显」类依据
- 2026-12-07 第二轮（策划者要求补磁鼓与磁芯）：另抓取 W28、W29 两条维基条目正文、C10 与 P4 两个页面并读到支撑原文；W28、W29 没有落本地缓存文件，定位行号按当次抓取的纯文本正文计，W2、W14 沿用第一轮的本地行号（比线上正文多 3 行）
- 2026-12-24（按策划者「定位 + 文风」两条新要求改稿）：新增 W30–W33 四条维基条目的已核查原文；这四条由主会话按策划者要求提供并注明核查日期 2026-12-24，本轮按范围不联网、未重新抓取，页面修订时间按所给 Rev 登记；W30 与 W11 是同一 URL 的不同修订版
- 2026-12-24（按策划者「历史纵深」新线索为开场取证）：主会话直接请求维基 API（`prop=extracts&explaintext=1` 与 `prop=revisions&rvprop=timestamp`），新增 W34–W41 八条条目的已核查原文，页面修订时间按当次返回的 Rev 登记；这八条只登记在 §9 的候选事实里，未写入 `src/js/script.js`，不参与 §3 的句号覆盖核对

## 3. 事实表

（2026-12-24 按三问主线重构：§3 按现稿 7 个场景逐行重建，句号键与该句字幕逐句对应；撤出事实见 §5。2026-12-24 跨集复核：删去 o0b（移入 §5）；g17–g18 行按与第三集统一的措辞同步。2026-12-24 定位与文风改稿：新增 o4b、o4c、g1b、g6b、g12b、g12c 六行，改写句的陈述逐行同步；新事实的来源是 §1 的 W30–W33，口径见 §6.9。2026-12-24 开场按策划者自写的四句重写：§3.1 的句号键改为 o0d–o6d，o0a、o0c、o4b、o4c 撤出（见 §5），新增 a1b、a1c、a2a。2026-12-24 第 6 轮按年份密度复核：开场只留 1956 与 2026 两个端点，1951 年磁带首次记录计算机数据放回 01 章 b1；04 章 e20 的背景句不再带年份。2026-12-24 十轮迭代收尾（第 9 轮删与留、第 10 轮结尾与收束）：删去 b12、c18、g17 三句，事实移入 §5；g18 改写为回到开头的纸带，新增 g19；§3.2、§3.3、§3.6 逐行同步。2026-12-24 策划者决定恢复一句旁白引子：新增 g20（§3.6），§5 的 g17–g18 行改写为只记 g17。）

### 3.1 开场（open，o0d–o6d）

（2026-12-24 按策划者自写的开场前四句重写：新增 o0d–o0m 与 o6d；o1–o6、o8b、o6b、o6c 沿用旧句号，文字有改；o0a、o0c、o4b、o4c 撤出（见 §5），o8 并入 o7。前四句是策划者原话，依据按 §9 的 H2、H3、H6、H7 登记。）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| o0d | 人类需要存储数据来超越人脑的记忆 | 叙事句（策划者 2026-12-24 原话） | — | 不适用 | — | — | — |
| o0e | 从在石头上刻字到纸 | W35 / W36（§9 的 H2、H3） | W35：「the oldest known "stone" inscriptions in ancient Chinese」；W36：「His new type of paper quickly displaced the bamboo and wooden slips used until then」 | 已核查（策划者原话；只说「石头」与「纸」，不写年代与蔡伦，见 §6.10） | 石头刻字与纸 | 2026-06-01 / 2026-12-03 | 2026-12-24 |
| o0f | 1890 年，美国人口普查用上了霍勒里思的打孔卡片 | W38（§9 的 H6） | 「At the end of the 1800s Herman Hollerith created a method for recording data on a medium that could then be read by a machine, developing punched-card data-processing technology for the 1890 U.S. census.」 | 已核查（策划者原话） | 1890 年美国人口普查 | 2026-12-14 | 2026-12-24 |
| o0g | 到二十世纪五六十年代，纸带已经是计算机的输入方式 | W37（§9 的 H7） | 「Punched tapes were used throughout the 19th and for much of the 20th centuries for programmable looms, teleprinter communication, for input to computers of the 1950s and 1960s, and later as a storage medium for minicomputers and CNC machine tools.」 | 已核查（策划者原话；原文是「for input to computers of the 1950s and 1960s」） | 纸带在计算机上的用途 | 2026-12-10 | 2026-12-24 |
| o0h | 你把一条纸带举起来对着光看，上面只有孔和没孔 | W37（§9 的 H17） | 「Punched tape or perforated paper tape is a form of data storage that consists of a long strip of paper through which small holes are punched.」 | 叙事句（观察；「孔和没孔」由打孔纸带的定义直接得出） | 打孔纸带 | 2026-12-10 | 2026-12-24 |
| o0i | 孔打下去就改不了，想改只能剪开重接 | W37（§9 的 H12） | 「The hole patterns of punched tape can be decoded by eye if necessary, and even editing of a tape is possible by manual cutting and splicing. Unlike magnetic tape, magnetic fields such as produced by electric motors cannot alter the punched data.」 | 已核查 | 打孔纸带（与磁带的对照） | 2026-12-10 | 2026-12-24 |
| o0j | 计算机要的恰恰相反：能反复写，反复改 | 叙事句（承接 o0i，引出 o0k） | — | 不适用 | — | — | — |
| o0k | 磁带正好是这样：它记的不是孔，是方向 | 叙事句（对照 o0h；事实见 o0l） | — | 不适用 | — | — | — |
| o0l | 这一小段朝这边，那一小段朝那边，磁场一扫就改 | W10 / 本集 §3.2 的 a8、a9、a20（§9 的 H14） | 同本节 o6 行与 §3.2 的 a8、a9、a20 行 | 已核查（推得：由本集已核查的剩磁、抹除与写入三行合成） | 磁记录 | 2026-11-24 | 2026-12-24 |
| o1 | 1956 年，IBM 的 RAMAC 磁盘机，有一吨多重 | W1 / C1 | W1 第 4 行：「publicly announced on September 14, 1956」；C1 标题「1956: First commercial hard disk drive shipped」与正文（重逾一吨、需叉车搬运与大型货机运输） | 已核查（年份两说并存，见 §6.1；旁白只说「1956 年」，不用「第一台商用硬盘」的定语） | IBM 305/350 | 2026-09-10 / 2018-09-19 | 2026-12-07 |
| o2 | 五十张盘片叠在一起，只装得下 3.75 MB | W1 / W2 | W1 第 17 行：「It had fifty 24-inch-diameter (610 mm) disks.」；W2 第 15 行：「The 350 stores 5 million 6-bit characters (3.75 MB).」 | 已核查 | IBM 350 | 2026-09-10 / 2026-11-30 | 2026-12-07 |
| o3 | 到了 2026 年，Seagate 公布的新硬盘，一台能装 44 TB | P1 | 「Supporting capacities up to 44 TB, these qualifications reflect production-scale deployments in hyperscale environments.」；中文版原句（本轮打开同一链接返回中文版，2026-03-04 北京）：「提供高达44TB的单盘存储容量」、「希捷魔彩盒4+（Mozaic 4+）硬盘支持高达44TB的单盘容量」（「单盘」为整机口径，与 g6 的「单碟」相对）；日期见 P1 文首「SINGAPORE — March 3, 2026」 | 已核查（厂商公布口径，非第三方实测；旁白用「公布」点明口径） | 希捷 Mozaic 4+ 平台 | 2026-03-03 | 2026-12-07 |
| o4 | 七十年里，容量涨了一千多万倍 | P1 / W2 | P1（44 TB）；W2 第 15 行（3.75 MB） | 已核查（推得：44 × 10¹² ÷ 3.75 × 10⁶ ≈ 1.17 × 10⁷；1956 年到 2026 年为七十年） | 对比推算 | 2026-03-03 / 2026-11-30 | 2026-12-07 |
| o5 | 而记一位数据的道理没变 | W10 / W14 / P1 | W10 第 1 段（写头磁化一小块区域、读头检测磁化）；W14：「Hard disk drives store data in the magnetic polarization of small patches of the surface coating on a disk.」；P1（2026 年的平台仍是 heat-assisted magnetic recording，即磁记录） | 已核查（推得：1956 年与 2026 年两端都是磁记录；「道理」指磁化方向，不指具体工艺） | 磁记录 | 2026-11-24 / 2026-11-17 / 2026-03-03 | 2026-12-12 |
| o6 | 磁带、磁盘、软盘，靠的都是那个方向 | W10 / W14 / W3 / W11 | W10 第 1 段；W14：「Hard disk drives store data in the magnetic polarization of small patches of the surface coating on a disk.」；三者外形见 W3 第 5 段、W11 第 1 段 | 已核查 | 共通 | 2026-11-24 / 2026-11-17 | 2026-12-07 |
| o6b | 接下来，这一位数据要跟着三种介质走一遍 | 叙事句（系列叙事承诺：本集讲磁，第 2 集讲光，第 3 集讲电荷） | — | 不适用 | — | — | — |
| o6c | 磁用方向，光用坑，电用电荷 | 叙事句（系列口径，按本质点名三集；§9 的 H15） | 第二集 `research/FACTS.md` 的 a1 行（数据以微小凹坑表示，坑间平面叫平台）；第三集 `research/FACTS.md` 开篇定义（把电荷关在绝缘层里、用电荷的多少记一位数据） | 不适用（与第二、三集的事实表一致；不写「闪存」，因为「磁、光」是物理现象、「闪存」是产品类别，策划者 2026-12-24 指出三者不在一个层面） | 系列 | — | 2026-12-24 |
| o7 | 这个方向怎么写上去，又怎么读出来？ | 叙事句（提出核心问题；原 o8 并入本句） | — | 不适用 | — | — | — |
| o8b | 想把一位做得更小，代价是什么？ | 叙事句（引出「代价」这一问） | — | 不适用 | — | — | — |
| o6d | 这一集，先讲磁 | 叙事句（本集收束） | — | 不适用 | — | — | — |

### 3.2 第 01 章　怎么记：把方向留在材料里（domain，a1–a24、b1–b10）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| a1–a1b | 你拿一块铁，让磁铁贴着它扫一遍，再把磁铁拿走；铁还留着磁性 | W7 | 第 1 段：「Even when the field is removed, part of the alignment will be retained… Once magnetized, the magnet will stay magnetized indefinitely.」 | 已核查 | 铁磁性材料 | 2026-03-28 | 2026-12-07 |
| a1c | 原子在里面做了什么？ | 叙事句（提问） | — | 不适用 | — | — | — |
| a2a | 把铁块放大到能看见原子 | 叙事句（观察；引出 a2） | — | 不适用 | — | — | — |
| a2–a3 | 每个原子都带着一点磁性，会自发地排成同一个方向；这样一片方向一致的小区域，叫磁畴 | W8 | 第 1 段：「A magnetic domain is a region within a magnetic material in which the magnetization is in a uniform direction… the individual magnetic moments of the atoms are aligned with one another」 | 已核查 | 通用 | 2026-11-23 | 2026-12-07 |
| a5 | 整块材料里，磁畴的方向各不相同，交界处叫畴壁 | W8 | 第 1 段：「The magnetization within each domain points in a uniform direction, but the magnetization of different domains may point in different directions.」「The regions separating magnetic domains are called domain walls」 | 已核查 | 通用 | 2026-11-23 | 2026-12-07 |
| a6 | 外加磁场一来，畴壁开始移动，大磁畴吞掉小磁畴 | W7 / W8 | W7 第 13 行：「If the magnetic field changes, the walls move, changing the relative sizes of the domains.」；W8 第 45 行 | 已核查（原文是「畴的相对大小改变」，「大吞小」是等价的通俗说法） | 通用 | 2026-03-28 / 2026-11-23 | 2026-12-07 |
| a8 | 磁场一撤，畴壁停在原处，留下的磁性叫剩磁（原 a7 并入本句） | W7 | 第 5 行：「At zero field strength, the magnetization is offset from the origin by an amount called the remanence.」 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a9 | 想抹掉它，得加热，或者加一个反向的磁场 | W7 | 第 1 段：「To demagnetize it requires heat or a magnetic field in the opposite direction.」 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a10 | 硬盘能记住东西，靠的就是剩磁 | W7 | 第 1 段：「This is the effect that provides the element of memory in a hard disk drive.」 | 已核查 | 硬盘 | 2026-03-28 | 2026-12-07 |
| a11–a12 | 要是把磁场来回扫一遍呢？磁性跟着变，画出一条闭合曲线，叫磁滞回线 | W7 | 第 5 行：「If the H-M relationship is plotted for all strengths of applied magnetic field the result is a hysteresis loop called the main loop.」 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a13–a13b | 想把磁化方向翻过来，反向磁场要强过一道门槛，这道门槛叫矫顽力 | W7 | 第 5 行：「The width of the middle section along the H axis is twice the coercivity of the material.」（coercivity） | 已核查（「回线中间宽度的一半」一句已撤出，见 §5） | 通用 | 2026-03-28 | 2026-12-07 |
| a14 | 矫顽力越大，材料就越不容易被旁边的杂散磁场改写 | W7 | 第 36 行：「hard magnets (high coercivity) like iron are desirable so the memory is not easily erased.」 | 已核查（原文说到「不易被擦掉」，「杂散磁场」是本文的等价表述） | 记录介质材料 | 2026-03-28 | 2026-12-07 |
| a15 | 代价是写进去时也要更强的磁场，磁头得更强 | W7 / W10 | W7（高矫顽力材料难写）+ W10 第 1 段（「generating a strong local magnetic field」） | 已核查（推得：两条已核查陈述合成，物性推论，非任一来源原话） | 写入端 | 2026-03-28 / 2026-11-24 | 2026-12-07 |
| a20 | 写一位，就是用磁场把一小片材料的方向定下来 | W10 | 第 1 段 | 已核查 | 写入头 | 2026-11-24 | 2026-12-07 |
| a24 | 写和读这两件事，得交给一台机器来做 | 叙事句（转场） | — | 不适用 | — | — | — |
| b1 | 1951 年，磁带第一次用来记录计算机数据 | W23 | 第 27 行：「Magnetic tape was first used to record computer data in 1951 on the UNIVAC I.」 | 已核查 | 计算机数据记录 | 2026-11-19 | 2026-12-07 |
| b2 | 那台机器叫 UNISERVO，是商用计算机配的第一台磁带机 | W4 / W23 | W4 第 4 行：「It was the first tape drive for a commercially sold computer.」；W23 第 27 行（1951 年用于 UNIVAC I） | 已核查 | 商用计算机配套的磁带机 | 2026-01-01 / 2026-11-19 | 2026-12-07 |
| b3 | 带子半英寸宽，1200 英尺长，材料是镀镍的磷青铜 | W4 | 第 5 行：「a 1⁄2-inch-wide (13 mm) thin strip of nickel-plated phosphor bronze (called Vicalloy) 1200 feet long」 | 已核查（原文 nickel-plated phosphor bronze，旁白写「镀镍的磷青铜」；上一稿「镍磷青铜」不准，已改） | 仅 UNISERVO I | 2026-01-01 | 2026-12-07 |
| b4 | 带面上并排 8 条轨道：6 条记数据，1 条校验，1 条计时 | W4 | 第 5 行：「eight channels on the tape (six for the data value, one parity channel for error checking, and one timing channel)」 | 已核查 | 仅 UNISERVO I | 2026-01-01 | 2026-12-07 |
| b7–b9 | 现在写一个 1：先给磁头上的线圈通电 → 缝隙磁场磁化带面 → 电流反向，那一小段的磁化方向翻转 | W10 | 第 1 段 | 已核查 | 电磁感应式写头 | 2026-11-24 | 2026-12-07 |
| b10 | 方向每翻转一次，就记下一个 1 | W10 / W26 | W10 第 1 段；W26（相位编码以磁化方向的变化表示 0 与 1） | 已核查 | 写入端 | 2026-11-24 / 2026-11-14 | 2026-12-07 |

### 3.3 第 02 章　怎么读：把方向读成 0 和 1（writebit，a21、b13–b23、c10–c11）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| a21 | 带子上什么也看不出来，机器怎么知道哪一段朝哪边？ | 叙事句（看得见的画面加自问；磁化后肉眼看不出变化见 §9 的 H18） | — | 不适用 | — | — | — |
| a21b | 读一位，就是把这个方向重新测出来 | W10 | 第 1 段 | 已核查 | 读出头 | 2026-11-24 | 2026-12-07 |
| b13–b16 | 读的时候，带子再从磁头前走过一遍：磁化方向一变，穿过磁头缝隙的磁场跟着变，这叫磁通 → 磁通一变，磁头线圈里就感应出电压 → 电压一跳就是一次翻转，电路再把它变回 0 和 1 | W10 / W7 / W27 | W10 第 1 段；W7 第 17 行：「the resulting magnetic flux density (B field) is measured, generally by the inductive electromotive force introduced on a pickup coil nearby the sample」；W27 第 10 行：「When reading, the magnetized material rotates past the heads, the ferrite core concentrates the field, and a current is generated in the coil.」 | 已核查（推得：「磁头缝隙里的磁通」由 W27「读写共用同一个带缝隙的感应元件」与「读出时磁芯把磁场集中起来、线圈里产生电流」合成；W7 第 17 行讲的是对样品磁通的测量，不是磁头本身） | 电磁感应式读头 | 2026-11-24 / 2026-03-28 / 2025-09-22 | 2026-12-07 |
| b23 | 于是磁带上的位排成一长串，方向的变化就是全部数据 | W10 / W24 | W10 第 1 段；W24 第 47 行（磁带为顺序介质） | 已核查 | 磁带 | 2026-11-24 / 2026-08-19 | 2026-12-07 |
| c10–c11 | 软盘不用带子：磁性材料涂在一张软薄片上，再装进护套；它的磁头贴着盘面读写，磁化、翻转、感应，一步不少 | W3 / W10 | W3 第 97 行（3.5 英寸盘芯与其他两种相同）；W3 第 131 行：「Both read and write operations require the media to be rotating and the head to contact the disk media」；W10 第 1 段 | 已核查 | 软盘 | 2026-12-04 / 2026-11-24 | 2026-12-07 |

### 3.4 第 03 章　代价是什么：找一位要等多久（address，d1–d26）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| d1 | 方向记下了，可还得知道它记在哪——这件事叫寻址 | W13 | 第 1 段与 Cylinder/Head/Sector 小节 | 已核查 | 通用 | 2026-09-06 | 2026-12-07 |
| d14–d15 | 早期 PC 硬盘用步进电机，一个脉冲，磁头走固定的一步；这样挪一次磁头要 80 到 120 毫秒，这叫寻道 | W12 / W16 | W12 第 24 行：「Some early PC drives used a stepper motor to move the heads, and as a result had seek times as slow as 80–120 ms」；W16（步进电机用于软盘驱动器） | 已核查 | 早期 PC 硬盘 | 2026-11-26 / 2026-10-04 | 2026-12-07 |
| d16–d18 | 1980 年代换成了音圈电机，原理和扬声器里的线圈一样；永久磁铁的磁场推着通电的线圈，线圈就带着磁头臂走；于是寻道时间降到 20 毫秒左右 | W12 / W17 / C3 | W12 第 24 行：「quickly improved by voice coil type actuation in the 1980s, reducing seek times to around 20 ms」；W17（扬声器线圈原理）；C3：「Based on Alexander Graham Bell's 1876 voice coil and speaker invention, the VCA employs a wire coil that moves linearly in a fixed magnetic field derived from a powerful permanent magnet」 | 已核查 | 1980 年代的硬盘 | 2026-11-26 / 2026-11-23 / 2018-09-19 | 2026-12-07 |
| d19–d21 | 磁头到位了，数据却还没到，得等盘片把它转过来；这段等待平均是转半圈的时间，叫旋转延迟；每分钟 3600 转的盘子平均等 8.3 毫秒 | W12 | 第 40 行：「Older 3,600 rpm drives had a latency of 8.33 ms」；第 43 行：「Average latency = 0.5*Maximum latency」 | 已核查（8.33 ms 原文对应 1990 年代中期以前的 3600 rpm 盘） | 旋转延迟 | 2026-11-26 | 2026-12-07 |
| d22 | 寻道加上旋转延迟，就是一次随机访问的大头 | W12 | 第 9 行（访问时间是各机械部分之和） | 已核查 | 硬盘 | 2026-11-26 | 2026-12-07 |
| d23–d24 | 可磁带没法这样找，只能顺序走；你想读后面的数据，得把前面的带子都放过去 | W24 | 第 47 行（磁带顺序访问）；第 26 行（shoe-shining 同段说明磁带为连续走带） | 已核查（2026-12-24 按现稿把 d23 的「没有这套坐标」改为「没法这样找」：CHS 坐标已随章撤出） | 磁带 | 2026-08-19 | 2026-12-24 |
| d26 | 所以磁带适合顺序读，硬盘适合随机读 | W24 / W13 | W24；W13 | 已核查 | 通用 | 2026-08-19 / 2026-09-06 | 2026-12-07 |

### 3.5 第 04 章　代价是什么：越密越难（cost，e1–f25）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| e1 | 可找得到还不够：同样大的一块盘面，能装下多少位？ | 叙事句（提问） | — | 不适用 | — | — | — |
| e19 | 这块盘面能装多密，看每平方英寸放多少位，这叫面密度 | C9 / W14 | C9：「…for a density of 2,000 bits/square inch」（面密度按位/平方英寸计）；W14 第 25 行（Gbit/in² 口径） | 已核查（定义句，单位按来源原文） | 通用 | 2018-06-03 / 2026-11-17 | 2026-12-12 |
| e20 | 那台 RAMAC，这个数字（面密度）只有 2000 | C9 | 「The IBM 350 RAMAC disk of 1956 held 100 bits/inch with a track density of 20 bits/inch for a density of 2,000 bits/square inch.」 | 已核查 | 面密度 | 2018-06-03 | 2026-12-07 |
| e23 | 到 2014 年 4 月，已经有产品做到每平方英寸 1 万亿位 | C9 | 「Areal density reached 1 terabit/square inch in April 2014 when Seagate announced the model 6TB that employed Shingled Magnetic Recording (SMR) technology in a 3.5-inch form factor.」 | 已核查 | 商用硬盘 | 2018-06-03 | 2026-12-07 |
| e24 | 五十多年里，面密度平均每年涨 41%，和半导体一个量级 | C9 | 「From 2,000 bits/sq. in. in 1957 (IBM RAMAC) to 1 trillion in 2015 (Toshiba), commercial hard disk-drive (HDD) products have increased in areal density at a CAGR of 41%, comparable to that of Moore's Law for semiconductor devices.」（41% 对应的区间是 1957–2015） | 已核查 | 商用硬盘产品 | 2018-06-03 | 2026-12-07 |
| c4 | 密度要涨，磁头就不能压在盘面上，得让它浮起来 | W10 / W11 / C9 | W10 第 21 行：「The heads are kept from contacting the platter surface by the air that is extremely close to the platter」；W11 第 53 行（flying height）；C9（面密度随工艺上升，同 c9 行） | 已核查（推得：「密度要涨」这一层由 c9 行的同向变化合成，属承接句） | 硬盘 | 2026-11-24 / 2026-12-04 / 2018-06-03 | 2026-12-24 |
| c5 | 今天，这层气垫只有几十纳米厚，磁头就在上面飞 | W11 / W10 | W11 第 53 行：「with their flying height often in the range of tens of nanometers」 | 已核查 | 现代硬盘 | 2026-12-04 / 2026-11-24 | 2026-12-07 |
| c9 | 磁头越贴近盘面，同样的盘面就能装下越多位 | C2 / C6 / C9 | C2（距离缩小与容量提升同段叙述）；C6（18 微英寸）；C9（面密度随工艺上升） | 已核查（推得：两来源未用此因果句，为由同向变化的合成） | 硬盘 | 2018-09-19 / 2018-06-03 | 2026-12-07 |
| e19b | 磁头越来越近，磁道越来越密，一位占的地方越来越小 | C2 / C5 / C9 | C2（磁头离盘面缩小）；C5 标题（伺服使密度翻两番）；C9（面密度上升） | 已核查（推得：c9 行与 d27–d29 行的合成） | 硬盘 | 2018-09-19 / 2019-09-09 / 2018-06-03 | 2026-12-12 |
| f1–f2 | 面密度一路往上涨，可前面立着两道墙；第一道墙是碰撞：磁头悬在几十纳米高处，盘面在下面飞转 | W11 / W15 | W11 第 53 行（飞行高度几十纳米）；W15 第 8 行；W11 第 52 行（盘片转速 4200–15000 rpm） | 已核查 | 现代硬盘 | 2026-12-04 / 2026-11-21 | 2026-12-07 |
| c2–c3 | 盘面的外层盖着一层碳，最外面再罩一层润滑层；这两层挡得住磁头大多数的意外擦碰 | W15 | 第 8 行：「The topmost layer of the platter is made of a Teflon-like material that acts like a lubricant. Underneath is a layer of sputtered carbon. These two layers protect the magnetic layer (data storage area) from most accidental touches of the read-write head.」 | 已核查 | 硬盘盘片 | 2026-11-21 | 2026-12-07 |
| f4 | 可一粒灰尘、一次震动，就够让你的磁头撞上盘面 | W15 | 第 10 行：「A tiny particle of dirt or other detritus, excessive shock or vibration (such as accidentally dropping a running drive), can cause a head to bounce against its disk」 | 已核查 | 硬盘 | 2026-11-21 | 2026-12-07 |
| f5 | 撞出来的划痕，会一直划穿到磁性层 | W15 | 第 10 行：「puts enough pressure on the platters from the heads to scratch through to the magnetic storage layer」 | 已核查 | 硬盘 | 2026-11-21 | 2026-12-07 |
| f3–f3b | 这叫磁头碰撞；数据往往救不回来 | W15 | 第 10 行（划伤磁性层、毁掉涂层）；第 18 行 | 已核查 | 硬盘 | 2026-11-21 | 2026-12-07 |
| f21 | 磁带的磁头本来就贴着带面，没有这道墙 | W6 / W15 | W6 第 15 行：「the capstan and head assemblies are always in contact with the tape」；W15（碰撞是飞行磁头的事故） | 已核查（推得：由「磁带磁头贴面」与「碰撞发生在飞行磁头」两条合成） | 磁带 vs 硬盘 | 2026-08-19 / 2026-11-21 | 2026-12-07 |
| f7 | 第二道墙是热。想装得更密，每一位就得更小 | W11 | 第 82 行：「As bit cell size decreases, more data can be put onto a single drive platter.」 | 已核查 | 硬盘 | 2026-12-04 | 2026-12-12 |
| a17 | 可磁性层不是一整块，它由许多微小的晶粒组成 | W8 | 第 40 行：「most magnetic materials are polycrystalline, composed of microscopic crystalline grains. These grains are not the same as domains.」 | 已核查（只取「多晶、由微小晶粒组成」；不再讲晶粒与磁畴的区别） | 通用 | 2026-11-23 | 2026-12-07 |
| a18 | 2013 年的一块 3 TB 硬盘，一位大约占 18 个晶粒 | W11 | 第 82 行：「In 2013, a production desktop 3 TB HDD (with four platters) would have had an areal density of about 500 Gbit/in2 which would have amounted to a bit cell comprising about 18 magnetic grains (11 by 1.6 grains).」 | 已核查（原文是估算口径「would have amounted to」，旁白写「大约」） | 2013 年量产台式机 3 TB 硬盘 | 2026-12-04 | 2026-12-12 |
| f7b–f7c | 位要更小，晶粒就得更小；可晶粒小到几十纳米以下，热运动就可能把方向翻回去 | W11 / W9 | W11 第 82 行：「In order to maintain acceptable signal-to-noise, smaller grains are required; smaller grains may self-reverse (electrothermal instability)」；W9 第 10 行：「possible when their diameter is below 3–50 nm, depending on the materials」 | 已核查 | 记录介质 | 2026-12-04 / 2026-06-20 | 2026-12-12 |
| f8 | 这叫超顺磁：剩磁留不住，一位也就记不住 | W9 / W11 | W9 第 10 行：「Superparamagnetism occurs in nanoparticles which are single-domain… possible when their diameter is below 3–50 nm, depending on the materials」；第 16 行（热涨落导致随机翻转）；W11 第 82 行（superparamagnetic trilemma） | 已核查（「剩磁留不住」回指第 01 章 a8，是对热涨落随机翻转的通俗说法） | 记录介质 | 2026-06-20 / 2026-12-04 | 2026-12-07 |
| f9–f10 | 要稳住，晶粒的磁性就得更强；可磁性越强，越难翻转，磁头又写不动了 | W11 / W20 | W11 第 82 行：「smaller grains may self-reverse… unless their magnetic strength is increased, but known write head materials are unable to generate a strong enough magnetic field sufficient to write the medium」；W20 第 11 行：「to store data reliably for very small bit sizes the magnetic medium must be made of a material with a very high coercivity」 | 已核查 | 硬盘 | 2026-12-04 / 2026-11-25 | 2026-12-12 |
| f11–f11b | 晶粒大小、磁性强弱、磁头写入，三样互相拉扯；2000 年代中期起，面密度越来越难往上涨 | W11 | 第 82 行：「Since the mid-2000s, areal density progress has been challenged by a superparamagnetic trilemma involving grain size, grain magnetic strength and ability of the head to write.」 | 已核查（上一稿 f9 写「磁畴大小」，原文是 grain size，已改为「晶粒大小」） | 硬盘 | 2026-12-04 | 2026-12-07 |
| f12 | 于是，大家只好另想办法 | 叙事句（承接下面三条技术路线） | — | 不适用 | — | — | — |
| f13 | 一个办法是让磁化方向立起来：2005 年起，它垂直于盘面 | W18 | 第 4 行：「first commercially implemented in 2005」；第 23 行（东芝 1.8 英寸硬盘，2005；希捷 2.5 英寸，2006-01） | 已核查（上一稿写「磁畴立起来」，改为「磁化方向」） | 硬盘 | 2026-11-03 | 2026-12-07 |
| f14 | 这种垂直记录，比原来的纵向记录密度能高三倍以上 | W18 | 第 8 行：「Perpendicular recording can deliver more than three times the storage density of traditional longitudinal recording.」 | 已核查 | 硬盘 | 2026-11-03 | 2026-12-07 |
| f15–f17 | 另一个办法：2013 年起，新磁道像瓦片一样压住旧磁道；这叫叠瓦式：压住的只是一部分，容量再涨约四分之一；代价是写入会牵连相邻磁道 | W19 | 第 9 行：「Seagate started shipping device-managed SMR hard drives in September 2013, stating an increase in overall capacity of about 25% compared to non-shingled storage.」 | 已核查（「写入牵连相邻磁道」是叠瓦式的机制描述，来源见该条目 Shingled magnetic recording 小节） | 硬盘 | 2026-11-08 | 2026-12-07 |
| f18–f19b | 2024 年初，用激光瞬间加热写入点的硬盘开始出货；加热那一刻矫顽力变小，磁头写得动，冷下来方向又稳住 | W11 / W20 / W10 | W11 第 85 行：「HAMR shipped commercially in early 2024 after technical issues delayed its introduction by more than a decade」；W20；W10 第 36 行（磁光记录同样用激光局部加热使矫顽力下降）；W20 第 12 行：「If the temperature of a magnetized object is temporarily raised above its Curie temperature, its coercivity will become much less, until it has cooled down.」 | 已核查 | 硬盘 | 2026-12-04 / 2026-11-25 / 2026-11-24 | 2026-12-12 |
| f20 | 磁带这边，算的是另一笔账 | P2 / W22 | P2（介质寿命可达 30 年）；W22 第 4 行 | 已核查 | 磁带 | 2025-11 / 2026-12-04 | 2026-12-07 |
| f22–f23 | 2015 年，最密的量产磁带每平方英寸 8.4 亿位；同期的硬盘每平方英寸 1 万亿位，隔着三个数量级（0.84 Gbit/in² = 8.4 亿位/in²，1000 Gbit/in² = 1 万亿位/in²；换算后与第 05 章单位统一） | W14 | 第 25 行：「LTO-6, the highest-density production tape shipping in 2015, provides an areal density of 0.84 Gbit/in2」；C9（2014 年 4 月硬盘达 1 Tbit/in²） | 已核查（推得：1000 ÷ 0.84 ≈ 1190，约三个数量级） | LTO-6 与硬盘 | 2026-11-17 / 2018-06-03 | 2026-12-07 |
| f24 | 磁带赢在别处：便宜、耐放、按顺序存 | W22 / P2 | W22 第 4 行（备份、归档、数据转移）；第 216 行（离线归档中固态盘在长期稳定性与单位成本上不及 LTO）；P2 | 已核查 | 磁带 | 2026-12-04 / 2025-11 | 2026-12-07 |
| f25 | 墙一道道绕过去，盘片和磁带一直转到了今天 | 叙事句（本章收束；上一稿「机械的年代就此收场」与第 07 章今天的机械硬盘冲突，已删） | — | 不适用 | — | — | — |

### 3.6 第 05 章　今天：磁还在哪里（today，g1–g20）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| g1 | 那么今天，磁还留在什么地方？ | 叙事句（提问） | — | 不适用 | — | — | — |
| g1b | 磁曾经是主流，今天退守冷存，也还守着服务器和个人电脑 | W30 / W32 / W33 | W30 第 1 段：「HDDs maintained this position into the modern era of servers and personal computers, though personal computing devices produced in large volume, like mobile phones and tablets, rely on flash memory storage devices.」；W32：「To optimize storage costs, cold data can be stored on lower performing and less expensive storage media.」；W33：「…nearline or rarely accessed or "cold" data is stored in nearline storage medium such as HDD and tapes which are inexpensive.」 | 已核查（推得：三处定位由三条已核查陈述合成；「磁曾经是主流」按 W30 只支持到磁盘，见 §6.9） | 磁介质今天的位置 | 2026-12-14 / 2024-06-20 / 2026-12-07 | 2026-12-24 |
| g2 | 开头那台 44 TB 的硬盘，用的正是激光加热写入 | P1 / W11 | P1（「the industry's only heat-assisted magnetic recording (HAMR)–based storage platform」）；W11 第 85 行；44 TB 见 o3 行 | 已核查 | 同上 | 2026-03-03 / 2026-12-04 | 2026-12-07 |
| g4 | 2026 年 3 月，Seagate 宣布这种硬盘开始量产（指 Mozaic 4+ 平台） | P1 | 「SINGAPORE — March 3, 2026 — … announced its next-generation Mozaic™ 4+ platform… is now qualified and in production with two leading hyperscale cloud providers.」 | 已核查（厂商口径） | 同上 | 2026-03-03 | 2026-12-07 |
| g6 | 按他们的路线图，单碟会到 10 TB，整机到 100 TB | P1 | 中文版原句（本轮打开同一链接返回中文版，2026-03-04 北京）：「从目前单碟4TB以上的容量逐步迈向未来单碟10TB，最终实现高达100TB的硬盘容量」 | 已核查（厂商路线图，非承诺） | 同上 | 2026-03-03 | 2026-12-07 |
| g6b | 而很少用到的数据叫冷数据，放在硬盘、光盘、磁带上 | W32 / W33 | W32：「In computer storage, cold data refers to data that is rarely accessed, therefore considered "cold".」「For example, solid state disks may be used for storing hot data, while cold data can be moved to hard drives, optical discs, tapes, or migrated to cloud storage.」；W33：「The basic idea is, mission-critical and highly accesses or "hot" data is stored in expensive medium such as SSD to take advantage of high I/O performance, while nearline or rarely accessed or "cold" data is stored in nearline storage medium such as HDD and tapes which are inexpensive.」 | 已核查 | 冷数据与存放介质 | 2024-06-20 / 2026-12-07 | 2026-12-24 |
| g7–g8 | 磁带这边，2025 年的 LTO-10，一盘 30 TB 或 40 TB；不压缩时，最高读写速度每秒 400 MB | P2 / W22 | P2 表格：「LTO-10 \| 30 TB / 40 TB \| 75 TB / 100 TB \| 2025」；W22 原始 wikitext 同值；W22 原始 wikitext 表格「Max speed MB/s (uncompressed)」行：LTO-10 = 400（该行的 400 以 colspan=3 同时覆盖 LTO-9）；P2 表格 Launched 2025 | 已核查（2025-11 另有 40 TB 原生盘公告） | LTO-10 | 2025-11 / 2026-12-04 | 2026-12-07 |
| g9 | 它做的是备份、归档和数据转移 | W22 | 第 4 行：「a magnetic tape data storage technology used for backup, data archiving, and data transfer.」 | 已核查 | LTO | 2026-12-04 | 2026-12-07 |
| g12 | 而服务器里存下的数据总量，硬盘仍占大头 | W11 | 第 5 行：「HDDs dominate the volume of storage produced (exabytes per year) for servers.」 | 已核查 | 服务器市场 | 2026-12-04 | 2026-12-07 |
| g12b | 你电脑里那块硬盘，也还守在这里 | W30 | 同 g1b 行：W30 第 1 段「HDDs maintained this position into the modern era of servers and personal computers」 | 已核查（只说硬盘仍在个人电脑里，不说它是个人电脑的主盘，见 §6.9） | 个人电脑 | 2026-12-14 | 2026-12-24 |
| g12c | 手机平板存数据靠闪存，许多消费设备里固态盘正取代硬盘 | W30 / W31 | W30 第 1 段：「…personal computing devices produced in large volume, like mobile phones and tablets, rely on flash memory storage devices.」；W31：「Despite these limitations, SSDs are increasingly replacing HDDs, especially in performance-critical applications and as primary storage in many consumer devices.」 | 已核查（W31 原文是 increasingly replacing，旁白写「正取代」；「当主存」一层不写进旁白，见 §6.9） | 大批量个人设备与消费设备 | 2026-12-14 / 2026-12-12 | 2026-12-24 |
| g10–g10b | 论寻道和传输的快慢，硬盘和磁带都比不过固态盘；可论长期封存和每单位容量的价钱，固态盘还比不过磁带 | W22 | 第 216 行：「A key benefit of SSDs is the fast seek times and data transfer rates, easily besting LTO and disk options.」「In the offline archival storage market, SSDs do not yet compete with LTO in terms of long term stability or low cost per unit of data storage.」 | 已核查（上一稿 g10「要在几毫秒里取到数据，那不是磁的活」与 d25「硬盘只要几毫秒」矛盾，改按原文写比较） | LTO、硬盘与固态盘 | 2026-12-04 | 2026-12-12 |
| g10c | 那为什么不干脆全换成固态盘？ | 叙事句（替观众把疑问说出来，引出 g11） | — | 不适用 | — | — | — |
| g11 | 常用的数据让给固态盘，磁留下的是量大、便宜、放得久 | W32 / W33 / W22 / P2 / W14 | W32：「For example, solid state disks may be used for storing hot data, while cold data can be moved to hard drives, optical discs, tapes, or migrated to cloud storage.」；W33：「mission-critical and highly accesses or "hot" data is stored in expensive medium such as SSD to take advantage of high I/O performance…」；W22 第 216 行（离线归档中固态盘在长期稳定性与单位成本上不及 LTO）；P2（介质寿命可达 30 年）；W14 第 49 行（硬盘的容量与单位价格一路下降） | 已核查（推得：「常用的数据让给固态盘」由 W32、W33 合成；「量大、便宜、放得久」沿用原 g11 行三处已核查陈述） | 磁存储的今天 | 2024-06-20 / 2026-12-07 / 2026-12-04 / 2025-11 / 2026-11-17 | 2026-12-24 |
| g18 | 你把那条纸带再举起来对着光看，孔还在，改不了 | 叙事句（结尾回到开头的纸带；事实见 o0h、o0i 两行） | — | 不适用 | — | — | — |
| g19 | 而磁带上这一位，磁场一扫，就换了方向 | 叙事句（收在「方向」上；事实见 o0l 行与 §3.2 的 a20 行） | — | 不适用 | — | — | — |
| g20 | 不用磁，让光去读这一位 | 叙事句（交给第 2 集的引子；策划者 2026-12-24 决定恢复一句旁白引子，交接动作仍由画面完成；与第二集开场 o3a「不用磁，这一位就记在盘面的凹凸里」口径一致） | — | 不适用 | — | — | — |

### 3.7 片尾（credits）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| credits | 无旁白；名单取自 `project.json` 的 `credits` | 无外部事实 | — | 不适用 | — | — | — |

## 4. 比较图数据

供系列统一的「容量与速度演进」三维柱台用（同一套对数标尺，1 KB → 100 TB）。
每行都给依据，便于在画面上标注年份与出处。

### 4.1 容量（每盘 / 每卷 / 每模块）

| 年份 | 设备 | 容量 | 依据 | 口径 |
|---|---|---|---|---|
| 1951 | UNISERVO I（1200 英尺带） | 8 轨 × 128 bpi（未给总量） | W4 | 原始记载 |
| 1956 | IBM 350 RAMAC（50 张 24 英寸盘） | 3.75 MB | W1 / W2 | 5 百万 6 位字符 |
| 1961 | IBM 1301 | 28 M 字符（168 Mbit ≈ 21 MB） | W2 | 每模块 |
| 1965 | IBM 2314（2316 盘包） | 29.2 MB | C4 / W2 | 每盘包；推出年份按 W2 记 1965，C4 里程碑标 1966（见 §6.6） |
| 1970 | IBM 3330 | 100 MB | W2 / C5 | 每盘包 |
| 1971 | 8 英寸软盘（23 FD "Minnow"） | 80 KB | C7 | 只读 |
| 1973 | IBM 3340（3348 数据模块） | 35 MB / 70 MB | C6 | 每模块 |
| 1976 | Shugart SA400（5.25 英寸） | 110 KB | C8 | 每盘 |
| 1986 | 3.5 英寸高密度软盘 | 1.44 MB（= 2880 × 512 B = 1,474,560 B） | W3 | 营销名，实为 1440 KiB |
| 1964— | 9 轨磁带（2400 英尺） | 22.5 MB / 45 MB / 175 MB | W6 | 800 / 1600 / 6250 字符/英寸（8 位字节） |
| 2015 | LTO-6 | 2.5 TB 原生（6.25 TB 压缩） | P2 | 十进制 |
| 2025 | LTO-10 | 30 TB / 40 TB 原生（75 / 100 TB 压缩） | P2 | 十进制 |
| 2026 | 希捷 Mozaic 4+ 硬盘（整机） | 44 TB | P1 | 厂商公布 |
| 路线图 | 同上 | 单碟 10 TB、整机 100 TB | P1 | 厂商路线图 |

### 4.2 速度（传输率）

| 年份 | 设备 | 速度 | 依据 | 口径 |
|---|---|---|---|---|
| 1951 | UNISERVO I | 名义 12,800 字符/秒，实际约 7,200 | W4 | 字符 |
| 1956 | IBM 350 | 8,800 字符/秒 | W2 | 字符 |
| 1961 | IBM 1301 | 90,000 字符/秒 | W2 | 字符 |
| 1965 | IBM 2314 | 2.5 Mb/s ≈ 312.5 KB/s（另记 310 KB/s） | C4 / W2 | 见 §6.3；年份见 §6.6 |
| 1970 | IBM 3330 | 806 KB/s | W2 | 字节 |
| 1973 | IBM 3340 | 885 KB/s | W2 | 字节 |
| 2025 | LTO-10 | 最高 400 MB/s | W22 | 未压缩 |

### 4.3 面密度（bit/in²）

| 年份 | 设备 | 面密度 | 依据 |
|---|---|---|---|
| 1956 | IBM 350 RAMAC | 2,000（100 bpi × 20 tpi） | C9 |
| 1971 | IBM 3330 | 780,000（4040 bpi × 192 tpi） | C9 |
| 2014 | 希捷 6 TB（3.5 英寸，SMR） | 1 Tbit/in² | C9 |
| 2015 | 希捷 | 1.34 Tbit/in² | W14 |
| 2015 | LTO-6（生产磁带） | 0.84 Gbit/in² | W14 |
| 2015 | IBM / 富士胶片（磁带记录） | 123 Gbit/in² | W14 |

### 4.4 访问时间与磁头飞行高度

| 年份 | 设备 | 指标 | 依据 |
|---|---|---|---|
| 1956 | IBM 350 | 定位一条记录平均 600 ms；磁头离面 800 µin | W1 / C2 |
| 1961 | IBM 1301 | 最长访问 180 ms；磁头离面 250 µin | W2 / C2 |
| 1965 | IBM 2314 | 磁头离面 85 µin，盘片 2400 rpm | C4（年份口径见 §6.6） |
| 1971 | IBM 3330 | 磁头离面 50 µin；访问 30 ms | C5 |
| 1973 | IBM 3340 | 磁头离面 18 µin；访问 25 ms | C6 |
| 早期 PC | 步进电机硬盘 | 寻道 80–120 ms | W12 |
| 1980s | 音圈电机硬盘 | 寻道约 20 ms | W12 |
| 1990s 中期前 | 3600 rpm 盘 | 平均旋转延迟 8.33 ms | W12 |
| 现代 | 硬盘磁头 | 飞行高度几十纳米 | W11 |

### 4.5 价格（历史标价）

| 年份 | 设备 | 价格 | 依据 |
|---|---|---|---|
| 1957 | IBM RAMAC | 3.75 MB，$34,500，$9,200/MB | W14 |
| 1989 | 40 MB 硬盘 | $1,200，$30/MB | W14 |
| 2018 | 4 TB 硬盘 | $75，1.9¢/GB | W14 |

## 5. 未进入成片的事实

以下与本题相关、但本轮未写进文案。记录出处，便于日后更新时取用。

| 事实 | 依据 | 为什么没进 |
|---|---|---|
| 断电以后，数据还在——这就是存储介质（系列定义） | W10 第 1 段 | 2026-12-24 开场按策划者自写的四句重写，这句系列定义不再用；同一事实（磁存储是非易失存储）在本集由 o0l 与 §3.2 的 a8、a10 行支撑 |
| 而且它越来越能装 | P1 / W2 | 同上：容量对比改由开场 o1–o4 一组坐标承担 |
| 从 1960 年代初起，通用计算机的大批数据主要存在磁盘上 | W30 第 1 段 | 2026-12-24 开场重写撤出：开场改为「从石头到纸带到磁」的历史线，磁盘曾是主流的定位由 05 章 g1b 承担（§6.9 口径不变） |
| 到 2000 年代，存电影、存音乐这类事，也在磁盘上 | W30 21st century 节 | 同上 |
| 又怎样把它读出来？ | 叙事句 | 2026-12-24 并入开场 o7（两句合成一句） |
| 矫顽力就是磁滞回线中间宽度的一半 | W7 第 5 行（原文「两倍」） | 2026-12-24 第十版样段删去这句换算：与本集主线无关，矫顽力的定义保留在 a13b |
| IBM 350 的一支访问臂带两个磁头，上下各一 | W11 第 15 行 | 与主线关系弱，机械细节留给制作方 |
| IBM 2314 有 20 个磁头装在共同执行机构上 | C4 | 同上 |
| 1979 年 IBM 3370：7 张 14 英寸固定盘、571 MB，首用薄膜磁头 | W2 第 166 行 | 2026-12-07 曾进成片（e17b–e17c）；2026-12-12 改稿时撤出：第 05 章只留面密度主线与几个承重节点，型号清单不进旁白 |
| 1974 年 IBM 3850：把磁带装进库里，暂存到 3330/3350 磁盘上 | W2 第 322 行 | 属于系统层，不属于「一位数据怎么被记下」 |
| 1979 年 Shugart 提出的 SASI 后来演变成 SCSI | C8 | 属于接口史，与物理原理无关 |
| 1994 年 Iomega Zip：3.5 英寸「超级软盘」100 MB | C8 | 软盘的支线，会冲淡第 03 章主线 |
| 1988 年 Y-E Data 的 2.88 MB DSED 软盘 | W3 第 41 行 | 市场上未成气候 |
| 1971 年 23 FD 之后，8 英寸软盘 1976 年出 500 KB DSSD、1977 年出 1.2 MB | C7 | 文案只讲形制主线；补进去会让第 05 章的软盘曲线分叉 |
| 2002 年 ATA-6 规范正式宣布 CHS 废弃 | W13 第 54 行 | 文案已用「九十年代中期」交代同一件事 |
| 磁泡存储器（domain propagation memory） | W10 第 40 行 | 已被淘汰，偏离主线 |
| 磁鼓由 Gustav Tauschek 于 1932 年在奥地利发明 | W28 正文第 1 行 | 人物线在本片没有落点；本轮按策划者批准的「可以说」写 1–3 句，发明人留到有篇幅时再用 |
| 磁鼓的控制器选中磁头后要等鼓转过来（磁鼓自己的旋转延迟） | W28 正文第 7 行 | 与第 04 章的旋转延迟重复，且磁鼓不是本片主线 |
| IBM 650 的鼓面转速 12500 rpm、字带 20 或 40 道、每道 50 字 | P4 正文第 15、17 行 | 属机型细节；本片只取「名字来自这只鼓」 |
| 磁芯每比特的成本从 1 美元降到 1 美分 | W29 正文第 5 行；C10 正文第 3 段 | 成本曲线属第 07 章的账；本片第 07 章已有三处历史标价 |
| 磁芯断电后仍保留内容（非易失） | W29 正文第 43 行；C10 正文第 1 段 | 与本片「磁性留住方向」的主线重合，不另起一条 |
| 磁芯的组装长期靠手工 | C10 正文第 3 段 | 工艺细节，与本片题目无关 |
| MR / GMR 读头（用电阻变化读磁化强度） | W10 第 20 行 | 会新增术语，超出本片术语预算；如制作方需要画现代读头剖面，此条可补 |
| 2013 年的 3 TB 硬盘，一个位单元约由 18 个磁晶粒组成（11 × 1.6） | W11 第 82 行 | **2026-12-12 已进成片**（a18，第 06 章引出超顺磁），此处仅备查 |
| 2025 年硬盘最大容量 36 TB、固态盘 100 TB | W11 第 238 行 | 与本片采用的 44 TB 口径不一致，为免观众混淆未用 |
| 硬盘价格年降：1988–1996 年 40%、1996–2003 年 51%、2003–2010 年 34%、2011–2014 年 13% | W11 第 224 行 | 第 07 章已用三个历史标价，更细的曲线属「比较图」而非旁白 |
| 历史上生产过硬盘的公司超过 224 家，如今主要是三家 | W11 第 5 行 | 产业史，不是本片题目 |
| 磁带机的 shoe-shining（写不动时带子反复倒带的空转） | W24 第 23 行 | 有趣但偏离主线 |
| 磁带的记录间隙：800/1600 字符/英寸为 0.6 英寸，6250 字符/英寸收紧到 0.3 英寸 | W6 第 22 行 | 2026-12-07 曾进成片（e36–e37）；2026-12-12 改稿时撤出：磁带曲线只留密度与整卷容量 |
| IBM/Fujifilm 2015 年宣称磁带面密度达到 123 Gbit/in² | W14 第 25 行 | 是研究宣称值，非量产；第 06 章只用了量产的 LTO-6 数字 |
| 各家硬盘每 GB 价格的横向对比（pricepergig 页面） | P3 | 各家口径（裸盘/整机、渠道价）不一致，核对成本高 |
| 磁带材料配方（BHT 等）与具体厂商型号 | — | 本轮未取得一手出处 |
| IBM 729 是 7 轨机（6 数据 + 1 校验），密度从每英寸 200 字符提到 556、800 字符 | W5 第 8 行 | 2026-12-12 改稿撤出：与第 05 章的磁带密度线重复；729 只留带速与真空缓冲 |
| 磁带是接触式读写，磁头贴着带面走（原 b18） | W6 第 15 行 | 2026-12-12 改稿：单独一句是冗句，并入第 06 章 f21 |
| 1956 年的 RAMAC 每分钟 1200 转，是 IBM 最后几台真空管计算机之一（原 e1b、e4） | W2 第 15 行；W1 第 16 行 | 2026-12-12 改稿撤出：RAMAC 改作全片的参照实物，开场、第 03、04、05、07 章每次出现只取一项不同的事实，同一件事不再说两遍 |
| IBM 1301 每模块 2800 万字符、每分钟 1800 转（原 e7） | W2 第 41 行 | 2026-12-12 改稿撤出：型号参数不进旁白；1301 只留磁头离面距离与梳状臂 |
| IBM 2314：陶瓷浮动磁头、传输率 310 KB/s、磁头离面 85 微英寸、11 张盘的 29.2 MB 盘包、每 MB 价格为 2311 的四分之一（原 e9–e11、e18） | C4；W2 第 105 行 | 2026-12-12 改稿撤出：型号清单不进旁白；原 e18 提到的 2311 全片没有交代过（主会话通读指出） |
| IBM 3330 首次用上纠错（原 e17） | C5；W2 第 131 行 | 2026-12-12 改稿撤出：与面密度主线无关；3330 只留面密度算式 |
| IBM 3348 数据模块分 35 MB 与 70 MB 两档（原 e13 后半） | C6 | 2026-12-12 改稿撤出：3340 只留「盘片与磁头封进盒子」「18 微英寸」「Winchester」 |
| 早期半英寸带 7 轨（原 e32）；1600 字符/英寸用相位编码、6250 字符/英寸用分组编码（原 e34–e35 的编码名） | W5 第 8 行；W6 第 25、54 行；W21 | 2026-12-12 改稿撤出：编码名是旁白里没有解释的新名词 |
| 磁畴的大小由材料内几种能量的平衡决定（原 a19）；晶粒与磁畴不是一回事（原 a18 后半） | W8 第 25、40 行 | 2026-12-12 改稿撤出：上一稿在第 01 章提出、后文没有回收；晶粒改在第 06 章需要时引入 |
| 读磁头测的是缝隙里磁场的变化（原 a22，推得） | W10 / W11 / W27 | 2026-12-12 改稿：第 01 章不再提前讲读头，同一件事在第 02 章 b14 讲 |
| 磁道上的扇区号在 IBM PC 兼容 BIOS 里以 6 位编码，最大 63（原 d8） | W13 第 23 行 | 2026-12-12 改稿撤出：原 d8「控制器靠它认出位置」紧接「早期没有控制器」，前后矛盾 |
| 磁带上找一个位置可能要几十秒，硬盘只要几毫秒（原 d25） | W24 / W12（推得） | 2026-12-12 改稿撤出：「几十秒」没有可引的原文数字；改为不带数字的 d23–d26 |
| 软盘「把整台机器做小」（原 e25）、1.44 MB 来自 2880 个扇区（原 e29） | W3；C8 | 2026-12-12 改稿：软盘史只在第 03 章讲一遍；2880 个扇区改作第 04 章 CHS 的例子（d6b–d6d） |
| 磁场撤去，畴壁停在原处，磁性就留下来了（原 a7） | W7 第 1 段 | 2026-12-24 改稿并入 a8：把现象与「剩磁」起名合成一句，避免连着三句下定义 |
| IBM 729 走带更快，带速从每秒 75 英寸提到 112.5 英寸（原 b19、b21） | W5 第 8 行 | 2026-12-24 改稿撤出：减少型号与数字堆叠；带速演进由 b5–b6 的 UNISERVO 数字承担，型号名可留画面 |
| Shugart SA400 110 KB 驱动器卖 390 美元，十张软片另加 45 美元（原 c23b） | C8；W3 第 31 行 | 2026-12-24 改稿撤出：第 03 章软盘段年份与数字过密，价格账留给第 07 章 |
| UNISERVO 每条轨道每英寸记 128 位、带速每秒 100 英寸；名义每秒 12 800 个字符、实际约 7200（原 b5、b6） | W4 / W23；见 §6.2 | 2026-12-24 主线重构撤出：磁带机性能规格不回答三问（怎么记、怎么读、代价）；写 1、读 1 由 b7–b16 承担 |
| 两卷磁带之间的真空缓冲吸收张力突变，免得一快一停扯断带子（原 b22、b22b） | W5 第 4 行 | 2026-12-24 主线重构撤出：IBM 729 的机构细节，移出磁带主线 |
| 想随时找到其中一位，磁带只能等；机器只好换个形状（原 c1） | W24 / W13（叙事句） | 2026-12-24 主线重构撤出：寻址史撤出后，过渡句不再需要 |
| 1950 年代磁鼓：金属转筒外涂磁性层，筒身一列固定磁头；IBM 650 的名字来自这只鼓；磁鼓在 1970 年代停产（原 c1b、c1c、c1e、c1d、c12b） | W28 / P4 | 2026-12-24 主线重构撤出：磁鼓作为中间形状的支线，不回答三问 |
| 1955–1975 年磁芯存储器：铁氧体小环，导线穿过，一环一位；读出要把方向翻过来、原值再写回；1970 年代被半导体芯片顶掉（原 d1b、d1c、d1d、d1e） | W29 / C10 / W28 | 2026-12-24 主线重构撤出：内存支线，不属磁外存三问 |
| 开头那台 RAMAC 就是一叠转动的盘片（原 c6） | W1 / W11 | 2026-12-24 主线重构撤出：RAMAC 只在开场作容量对照，机械细节不进主线 |
| 磁头飞行高度的年代线：RAMAC 外部气源托在 800 微英寸；1961 年省掉外部气源缩到 250 微英寸；1973 年 IBM 3340 把盘片与磁头封进可换盒子、磁头离面 18 微英寸、起停落在盘面；外号 Winchester 来自 .30-30 步枪弹（原 c7、c8、c8b、c8c、e15） | C2 / W1 / W2 / C6 | 2026-12-24 主线重构撤出：只保留 c4、c5、c9 的当代对照（浮起来、几十纳米、越近越密） |
| 软盘转速慢、容量小几个数量级；轻、便宜、能拔下携带（原 c15、c17） | W3 / W11 | 2026-12-24 主线重构撤出：软盘只保留 c10–c11 讲同一套读写步骤 |
| 软盘形制演进：1971 年 IBM 8 英寸只读软盘 80 KB、给大型主机装微程序；1972 年可读写；1976 年 Shugart 5.25 英寸更小更便宜；1982 年 21 家公司按 Sony 设计定 3.5 英寸规格；硬壳护着软片、容量到 1.44 MB（原 c20、c21、c22、c23、c24、c25） | W3 / C7 / C8 | 2026-12-24 主线重构撤出：软盘形制与年份线不回答三问 |
| 寻址史：1956 年 RAMAC 平均 600 毫秒、磁头臂退出换盘；1961 年每盘面一臂的梳状机构、最长 180 毫秒（原 e3、e8a、e5、e8） | W1 / W2 / C2 | 2026-12-24 主线重构撤出：由 d14–d22 的寻道与旋转延迟承担「找一位要等多久」 |
| 盘面几何与 CHS：磁道、扇区（512 字节）、柱面；位置由柱面、磁头、扇区三个数确定；1.44 MB 软盘的 80 × 2 × 18 = 2880 扇区（原 d2–d4、d5、d6b–d6d） | W13 / W3 | 2026-12-24 主线重构撤出：寻址坐标细节不回答三问（策划者要求大删） |
| 早期硬盘不带内置控制器、另插通用控制卡，操作系统自己记盘的几何（原 d7、d7b） | W13 第 6 行 | 2026-12-24 主线重构撤出：控制器与几何史不属三问 |
| CHS 坐标的硬上限约 8.4 GB（512 × 63 × 255 × 1024）；九十年代中期接口改用逻辑块地址 LBA、几何交给控制器（原 d9、d10、d11、d12） | W13 第 6、8、39 行 | 2026-12-24 主线重构撤出：CHS／LBA 细节撤出 |
| 「知道了要去哪个柱面，磁头又怎样送过去？」（原 d13） | W12 / W16（过渡句） | 2026-12-24 主线重构撤出：改由 d1 直接接 d14 的步进电机与寻道 |
| 盘片转起来会偏、磁道不在正圆上；磁头边走边跟着磁道修正，叫伺服；IBM 让伺服拿盘上一条参考磁道作基准，密度翻了两番（原 d27、d28、d29） | C5 | 2026-12-24 主线重构撤出：伺服支线撤出，术语「伺服」随之不用 |
| 那些年硬盘每出一代容量翻一番（IBM 350 及其后继）（原 e16） | C1 | 2026-12-24 主线重构撤出：密度增长改由 e20、e23、e24 三句承担 |
| 1971 年每平方英寸 78 万位；拆开是每英寸 4040 位、每英寸 192 条磁道（原 e21、e22） | C9 / W2 | 2026-12-24 主线重构撤出：面密度中段锚点撤出，保留首尾（e20、e23）与年均增速（e24） |
| 软盘容量停在 1.44 MB，硬盘却还在涨（原 e30） | W3 / P1 | 2026-12-24 主线重构撤出：随软盘形制支线撤出 |
| 磁带密度与 9 轨规格：每英寸挤进更多字符；UNISERVO 八条轨道合起来每英寸 128 个字符；1964 年随 System/360 换成 9 条轨道；每英寸字符 800→1600→6250；2400 英尺带从 22.5 MB 到 175 MB（原 e31、e31b、e33、e34、e38） | W6 / W23 / W4 / W5 | 2026-12-24 主线重构撤出：9 轨磁带规格与年代线撤出（策划者要求大删）；磁带与硬盘的面密度对照保留在 f22–f23 |
| 早期可换盘包的机器密封和过滤粗糙、碰撞很常见（原 f6） | W15 第 18 行 | 2026-12-24 主线重构撤出：早期硬盘史；碰撞机制由 c2–c3、f4–f5、f3 承担 |
| 价钱不是一开始就这么低；1956 年 RAMAC 月租 3200 美元；RAMAC 硬盘 34500 美元、1 MB 折合 9200 美元；1989 年 40 MB 硬盘 1200 美元；2018 年 4 TB 硬盘 75 美元（原 g12b、g13、g13b、g14、g15） | 叙事句；W1 / W14 | 2026-12-24 主线重构撤出：价格史整段撤出，不属三问；磁今天的位置由 g10–g11 回答 |
| 写错了能改，抹掉还能重写（原 o0b，2026-12-24 主线重构时作为系列引入新增，当日跨集复核撤出） | W10 第 16 行「The read-and-write head is used to detect and modify the magnetisation of the material immediately under it.」；W7 第 1 段「To demagnetize it requires heat or a magnetic field in the opposite direction.」（同 a9 行） | 2026-12-24 跨集复核撤出：该句作为「存储介质」的系列引入，依据只覆盖磁存储，对第二集压出来的只读光盘不成立（第二集只讲只读盘，全系列旁白没有「光盘只能写一次」的限定）；开场保留 o0a（断电以后还在）与 o0c（容量越做越大），两句对三种介质都成立 |
| 磁场一撤，方向还留着（原 b12） | W7 第 1 段（同 §3.2 的 a8 行） | 2026-12-24 十轮迭代第 9 轮撤出：与 §3.2 的 a8「磁场一撤，畴壁停在原处，留下的磁性叫剩磁」是同一件事，01 章末尾不再回扣 |
| 磁带、磁盘、软盘，记下的都是方向的差别（原 c18） | W10 / W14 / W3 / W11 | 2026-12-24 十轮迭代第 9 轮撤出：与开场 o6「磁带、磁盘、软盘，靠的都是那个方向」是同一判断，全片只留一次；02 章改由 c11「磁化、翻转、感应，一步不少」收尾 |
| 同一位数据，从磁到光，记法、读法和代价都换了（原 g17） | 叙事句（全片总结句） | 2026-12-24 十轮迭代第 10 轮撤出：结尾不写总结段。同日策划者决定恢复一句旁白引子，原 g18 的「不用磁，让光去读这一位」回到成片，句号改为 g20（见 §3.6 的 g20 行），交接动作仍由画面完成 |

## 6. 来源冲突与已收窄的表述

（2026-12-24 按三问主线重构后，下面条目里涉及的部分句号已撤出当前稿，撤出事实与理由见 §5；出处与口径保留备查。）

### 6.1 IBM 350 的年份

- W1：RAMAC 系统于 1956-09-14 公布；第 15 行写第一台硬盘单元于 1956-09-13 出货
- W11：The 350「shipped in 1957」；W2：原型 1956 年 6 月交付 Zellerbach，量产出货自 1957 年 11 月
- C1：里程碑页标题为「1956: First commercial hard disk drive shipped」

**处理**：文案只说「1956 年」，不写具体月份，也不用「第一台商用硬盘」这个定语；
FACTS 的 o5 行同时列出三个来源与两种年份说法。

### 6.2 UNISERVO I 的密度单位

- W4：「Data was recorded in eight channels on the tape (six for the data value, one parity channel for error checking, and one timing channel) at a density of 128 bits per inch.」
- W23：「Recording density was 128 characters per inch (198 micrometres per character) on eight tracks at a linear speed of 100 in/s (2.54 m/s), yielding a data rate of 12,800 characters per second.」

**处理**：两种口径相容，不是冲突。W4 的 128 位是每条通道每英寸的位数：128 位 × 8 条通道 = 每英寸 1024 位；每个字符 8 位（6 数据 + 1 校验 + 1 计时）→ 每英寸 1024 ÷ 8 = 128 个字符，与 W23 的「128 characters per inch」一致；再乘带速 100 英寸/秒 = 名义 12 800 字符/秒，与 b6 的「12,800 characters per second」吻合。
同一条带的其他参数（8 轨、100 英寸/秒、12800 字符/秒、实际约 7200）两来源一致。

### 6.3 2314 的传输率

- W2：310 kB/s
- C4：2.5 Mb/s

**处理**：两者一致（2.5 Mb/s ÷ 8 = 312.5 kB/s）。文案用「每秒 310 KB」，与 W2 的整数口径一致。

### 6.4 IBM 3330 的年份

- W2 第 131 行：introduced in June 1970
- C9：shipped in 1971

**处理**：2026-12-12 改稿前，文案只说「这时的 3330」，不写年份；改稿后 e21 写「1971 年出货的 IBM 3330」，与 C9 的「shipped in 1971」一致，「出货」一词把口径说明白，不与维基的 1970 年推出相冲突。2026-12-24 改稿为减少型号堆叠，e21 改为「到 1971 年，每平方英寸涨到了 78 万位」，不再在旁白点名 3330，年份仍按 C9 的 1971 出货口径（型号可放在画面时间轴）。

### 6.5 已收窄的其他表述

| 文案 | 原始依据的更强说法 | 为什么收窄 |
|---|---|---|
| c15 软盘「转速很低」 | 来源给的是恒角速度与扇区布局，未给 rpm | 不给具体数字 |
| c16 软盘「容量比硬盘小几个数量级」 | 来源未直接比较软盘与硬盘的容量 | 由 W3 的软盘容量与 W11 的硬盘容量对照推得，标「推得」 |
| c23 5.25 英寸「更小，也更便宜」 | 来源给的是低成本驱动器请求、PC 市场定位与 5.25 英寸取代 8 英寸 | 只保留来源支持的大小与成本，不引具体措辞 |
| d27–d28「磁道并不在正圆上」 | 来源给的是伺服持续修正磁头位置 | 用等价表述说明伺服存在的原因 |
| f21 磁带没有「碰撞这道墙」 | 来源未直接比较磁带与硬盘的碰撞风险 | 由两条已核查陈述合成，标「推得」 |
| f15–f17「写入会牵连相邻磁道」 | 来源给的是叠瓦式容量增约 25% | 机制描述见该条目同名小节，未逐句引用 |

### 6.6 IBM 2314 的年份

- W2 第 105 行：「The IBM 2314 Disk Access Storage Facility Model 1 was introduced on April 22, 1965」
- C4：里程碑页标题「1966: Ferrite heads improve HDD speed & density」，正文「First shipped in 1966, the IBM 2314 direct access storage facility (DASF) introduced both ceramic flying heads and ceramic ferrite cores」

**处理**：本表按 W2 记 1965（推出日 1965-04-22），C4 的里程碑与正文按 1966 记首次出货；2026-12-12 改稿后 2314 不再进旁白，两说只留在 §4 的比较图数据里。

### 6.7 9 轨磁带的密度单位

- W6 第 25 行：「Nine-track tapes have densities of 800, 1600, and 6250 8-bit bytes per inch」
- W6 第 54 行：ANSI INCITS 40-1993 (R2003) …「800 cpi [characters per inch], NRZI; 1600 cpi, PE; and 6250 cpi, GCR」

**处理**：单位是字符/英寸（8 位字节），不是位/英寸；本表与旁白 e31、e34、e35 一律写「字符/英寸」。

### 6.8 磁鼓与磁芯的年代口径

- W28 正文第 1 行：「Drums were widely used in the 1950s and into the 1960s as computer memory.」
- W28 正文第 3 行：「Through the early 1960s, core memory dramatically improved in terms of both density and price, and the use of drums, and most other systems, as main memory rapidly fell off.」「The manufacturing of drums ceased in the 1970s.」
- W29 正文第 1 行：「It predominated for roughly 20 years between 1955 and 1975」
- W29 正文第 5 行：「Core was almost universal until the introduction of the first semiconductor memory chips in the late 1960s, and especially dynamic random-access memory (DRAM) in the early 1970s」

**处理**：磁鼓只写「1950 年代」（c1b），不写 1932 年的发明与停产的确切年份；磁芯写 1955–1975（d1b），被取代写「1970 年代」（d1e）——来源把第一片半导体存储芯片放在 1960 年代末、DRAM 普及放在 1970 年代初，旁白按后一档写。

**处理**：IBM 650 的推出年份两说并存——W28 正文第 23 行写 (1954)，P4 正文第 5 行写「Announced in 1953」。c1d 因此不带年份；两个来源互印的只有「第一台批量生产的计算机」与「名字来自这只鼓」两条。

**处理**：g13b 不写「整台」，也不带年份——W1（IBM 305 RAMAC）只给出租金 3200 美元/月，正文里没有 34500；W14 把 34500 美元记在硬盘名下（「the first commercial hard drive, IBM's RAMAC in 1957, supplied 3.75 MB for $34,500, or $9,200 per megabyte」）。旁白因此写「RAMAC 硬盘要 34500 美元」，年份只留在出处里；与上一句 g13「1956 年的 RAMAC」并排，也不会让人以为有两个年份。

### 6.9 今天磁在哪里：三处定位的口径（2026-12-24 定位改稿）

- W30 第 1 段：「IBM introduced the first disk drive, the 350 for the 305 RAMAC, in 1956, and disks were the dominant secondary storage device for general-purpose computers beginning in the early 1960s.」「HDDs maintained this position into the modern era of servers and personal computers, though personal computing devices produced in large volume, like mobile phones and tablets, rely on flash memory storage devices.」
- W30（21st century 节）：「Applications expanded through the 2000s, from the mainframe computers of the late 1950s to most mass storage applications including computers and consumer applications such as storage of entertainment content.」
- W31：「Despite these limitations, SSDs are increasingly replacing HDDs, especially in performance-critical applications and as primary storage in many consumer devices.」
- W32：「In computer storage, cold data refers to data that is rarely accessed, therefore considered "cold".」「To optimize storage costs, cold data can be stored on lower performing and less expensive storage media.」「For example, solid state disks may be used for storing hot data, while cold data can be moved to hard drives, optical discs, tapes, or migrated to cloud storage.」
- W33：「The basic idea is, mission-critical and highly accesses or "hot" data is stored in expensive medium such as SSD to take advantage of high I/O performance, while nearline or rarely accessed or "cold" data is stored in nearline storage medium such as HDD and tapes which are inexpensive.」

**处理**：这五条只支持四件事——磁盘自 1960 年代初起是通用计算机最主要的二级存储，到 2000 年代扩到大多数大容量存储场合；硬盘今天仍守在服务器与个人电脑里；冷数据放在硬盘、光盘、磁带这类便宜介质上，热数据放在 SSD；手机、平板这类大批量个人设备靠闪存，SSD 正在许多消费设备里取代硬盘当主存。

**处理**：开场 o4b、o4c 只写「磁盘」是主流，不写「磁带、软盘也各自是主流」——W30 说的是 disks；g1b 的「磁曾经是主流」是本集对磁介质的概括，依据只有磁盘这一条。

**处理**：g12b 只写「硬盘也还守在这里」，不写「普通人还在用机械硬盘当主盘」；g12c 写「固态盘正取代硬盘」，不写「当主存」——W31 的 increasingly replacing 与 as primary storage in many consumer devices 不等于「个人电脑的主存已经是固态盘」，也不等于「已经全部换完」。

**处理**：冷存一段（g6b、g11）只写介质与「便宜」，不写比例、价格或寿命数字——W32、W33 没有给这些数字。

### 6.10 开场历史线索的年代口径（2026-12-24 取证）

- W35：「the century of their creation is still uncertain; Mattos (1988) tentatively places them in the 5th century BCE」；「Chen Zhaorong (2003, p. 9) points out that the style of the Stone Drums script is extremely close to that of the inscriptions on both the Qin Gong Gui (秦公簋, Gui of the Duke of Qin, a bronze tureen) and a stone qing (chime), both belonging to Duke Jing of Qin, who ruled from 576 to 537 BCE. She states that it is very likely that these artifacts date to the same period, and thus dates the Stone Drums to the late Spring and Autumn period.」
- W34：「The oracle bone script is the oldest attested form of written Chinese, dating to the late 2nd millennium BC.」；「Each of the last nine Shang kings are named in the inscriptions beginning with Wu Ding, whose accession is variously dated between 1250 and 1200 BC.」
- W36：「Although Cai is traditionally regarded as the inventor of paper, earlier forms of paper have existed since the 3rd century BCE, so his contributions were an innovation, rather than an invention.」

**处理**：石鼓文只写「两千五百年前后」，不写具体年份——W35 明说世纪未定，两种说法（公元前 5 世纪、春秋晚期公元前 576–537 年）折算成距今约 2400–2600 年，都落在「两千五百年前后」；也不写「中国最早的文字」，只写「石头上的刻字」。甲骨文写「三千两百多年前」，按武丁在位 1250–1200 BC（距今约 3226–3276 年）与 late 2nd millennium BC 两种写法取整，不写具体年份；「今天见得到的最早的汉字」按 W34 的 oldest attested form of written Chinese。蔡伦只写「改进了造纸」或「用树皮、麻头、渔网造纸」，不写「发明了纸」——W36 明说此前已有纸。若要一个年份确定的石刻，可改用 W41 的熹平石经（公元 175–183 年刻成，46 块碑，约 20 万字，蔡邕主持），但它在造纸之后，时间线上要挪到纸之后。

## 7. 复核记录

| 日期 | 动作 | 结果 |
|---|---|---|
| 2026-12-07 | 取证完成，按 9 个场景建立本表 | 190 条 cue：188 条有旁白，全部在 §3 有对应行（`research/_src/check_facts.js` 核对，无遗漏、无多余句号）；其中 10 条为叙事句或转场 |
| 2026-12-07 | 宽度与时长自检 | 0 条超出 26 字宽或 6 秒 |
| 2026-12-07 | 多音字扫描 | 5 处按词改写（见 NOTES），其余读法唯一或已按词加读法 |
| 2026-12-07 | 事实表覆盖率自检 | 188 条旁白逐句对应到 §3 的行；无未登记句号，无指向不存在句号的行 |
| 2026-12-07 | 按独立复核意见修订事实表（制作方） | 依旁白现稿改写 §3 的 o5、a22、b5、b18、b22、c4–c5、c10–c12、c13–c15、c16、c23、d9–d10、e9、e20–e22、e24、e27–e28、e30、e31、e34、e35、f14、f22–f23、g2、g3、g6 各行：删去「第一次／第一台」「附十张软片」等与来源不符的表述，单位改按来源原样（字符/英寸、Gbit、rpm）；§4 的 2314 年份改 1965、希捷行改「硬盘（整机）」与「单碟」、9 轨密度改字符/英寸；新增 §6.6（2314 年份）与 §6.7（9 轨密度单位），§6.2 改写为两种口径相容并给出核算式 |
| 2026-12-07 | 更正旁白单位错误（制作方） | d21 的「每秒 3600 转」由回听工具发现是单位错误，源稿已改为「每分钟 3600 转的盘子」；本表 d19–d21 行同步改为「每分钟 3600 转（3600 rpm）的盘子」，依据仍是 W12 第 40 行「Older 3,600 rpm drives had a latency of 8.33 ms」 |
| 2026-12-07 | 补 a22 与 b14「缝隙」的出处（制作方） | FACTS 同步时发现 a22「读磁头测的是缝隙里磁场的变化」在本地原文里没有逐字出处。本轮打开维基百科「Disk read-and-write head」（W27，2025-09-22 修订），读到「Inductive heads use the same element for both reading and writing.」「When reading, the magnetized material rotates past the heads, the ferrite core concentrates the field, and a current is generated in the coil.」「The geometry of the head gap was a compromise between what worked best for reading and what worked best for writing.」，原文存 `research/_src/wiki/Disk_read-and-write_head.txt`；a22 与 b13–b17 两行补 W27，a22 的状态改为「已核查（推得）」，旁白未改 |
| 2026-12-07 | 本轮未做的核实 | P1 新闻稿英文原句未逐字落盘（同一链接本轮返回中文版，g2、g6 改引中文原句）；f22–f23 所用 0.84 Gbit/in² 的原始出处（W14 第 25 行）本轮未回原文复核；W11 第 53 行以外的「飞行高度」表述未另找来源 |
| 2026-12-07 | 按策划者 2026-12-07 要求补磁鼓与磁芯（制作方） | 新增来源 W28、W29、C10、P4；新增旁白 12 句（c1b、c1c、c1d、c12b、d1b、d1c、d1d、d1e、e1b、e17b、e17c、g13b），未删改任何已有句号；磁鼓放在第 03 章开头作磁带与盘片之间的中间一步，磁芯放在第 04 章讲随机访问处，理由见 review/NOTES.md；新增口径说明见 §6.8 |
| 2026-12-07 | 新稿自检 | 202 条 cue（200 条有旁白），预估 953.1 秒（主会话复核前的稿；复核后为 953.4 秒）；按 check.js 的字宽算法逐句量过，最宽 26 字宽（a1），无超过 26 字宽或 6 秒的 cue；改动过的句子已在 §3 逐行更新说法，出处与核查状态未动 |
| 2026-12-07 | 本轮未做的核实 | 磁鼓的发明人 Gustav Tauschek 与 1932 年发明已核到原文（W28）但未写进文案；IBM 650 的推出年份两说并存，未采用；磁鼓的鼓面转速与磁芯的每比特成本核到原文但未进成片，记在 §5 |
| 2026-12-07 | 主会话复核后修订（制作方） | 主会话通读新稿后改 4 处：①磁芯四句（d1b–d1e）从第 04 章移到第 03 章、紧接 c1d，c12b 移到 d1e 之后；②d1b 的「主存」改「内存」、d1e 的「半导体存储器」改「半导体芯片」（与 W29 的 semiconductor memory chips 一致，也与闪存集用词统一）；③c18 补上磁芯，成为五种介质；④g13b 收窄为「RAMAC 硬盘要 34500 美元，1 MB 折合 9200 美元」，不写「整台」也不带年份（依据见 §6.8；「1 MB 折合」是试读后定的，读法见 review/NOTES.md）。本表 §3.4、§3.5 的句号顺序已按新稿重排，出处与核查状态未动。本稿 202 条 cue（200 条有旁白），预估 953.8 秒，最宽 26 字宽（a1），无超过 26 字宽或 6 秒的 cue |
| 2026-12-12 | 按策划者授权改稿（制作方 Claude Opus 5.5） | 旁白由 200 句改为 177 句，预估 834.9 秒。§3 按新稿重建：保留下来的句子沿用原行的依据、定位与核查状态，陈述按新稿改写；新增 o1–o8（开场改为 RAMAC 与 44 TB 的对照）、a13b、b22b、c1e、c4、c8b–c8c、c23b、d6b–d6d、d7b、e3、e8a、e19、e19b、e31b、f7、f7b–f7c、f9–f10、f11b、f19b、g10b、g12b 等行；o5、e19b、f7b–f10 等由两条以上原文合成的标「推得」。本轮用 `research/_src/wiki/` 的本地缓存原文（2026-12-07 抓取）补引了 W11 第 82 行、W20 第 11、12 行、W22 第 216 行、W3 第 160 行，没有新增外部来源；C5 的标题「quadruples HDD density」用于 d29。撤出的事实连同理由记在 §5；§6.4、§6.6 按新稿更新。覆盖核对：177 句旁白逐句落在 §3 的某一行（脚本按句号顺序展开区间键核对），无遗漏、无重复 |
| 2026-12-12 | 改稿时更正的错误 | 原 f9「磁畴大小」与 W11 的 grain size 不符，改「晶粒大小」；原 f13「磁畴立起来」改「磁化方向立了起来」；原 b3「镍磷青铜」改「镀镍的磷青铜」（nickel-plated phosphor bronze）；原 g10 与 d25 矛盾、原 d7–d8 前后矛盾、原 f25 与第 07 章冲突、原 e18 引入未交代的 2311，均已改或删 |
| 2026-12-24 | 按策划者授权深度审查与自然化改稿（制作方 Worker） | 旁白 177 句 → 173 句（删去 a7、b19、b21、c23b，无新增句号），175 条 cue（含 oT 与 credits 两条静默），预估 824.1 秒。§3 逐行同步陈述，已删句号的三行移入 §5；改动最多的位置：01 章 a7 并入 a8、a5/a2/a11/a13/a14 口播改写；02 章删 IBM 729 带速两句，b3/b4/b5/b12/b14/b23 改写；03 章 c8、e5 去掉 1301 型号名，e20–e22 去掉 3330 型号名，c23b 撤出，c21/c22/c23/d1c/c1c/e15/c5 等改写；04 章 d9–d10 不再念算式、改说结论（算式留画面），d15 引入「寻道」说法，补 d2/d7b/d11/d27 等承接；05 章 e1 改为承接上章的提问，e19 改写，单位与 06 章统一为「每平方英寸 X 位」；06 章 f22–f23 把 0.84 Gbit、1000 Gbit 换算为 8.4 亿位、1 万亿位（0.84×10⁹ = 8.4 亿；1000×10⁹ = 1 万亿），f1/f2/f6/f7/f12/f20/a17/c2 改写；07 章 g11 具体化为「容量大、便宜、放得久」，g12b 改为价钱过渡。未新增外部来源；SAY 表删去不再使用的 Gbit 读法，d9 的算式读法随句子删去 |
| 2026-12-24 | 改稿覆盖核对与检查 | 用脚本按句号展开核对：173 个有旁白句号在 §3 各出现一次（当时 §3.4 的 c1c–c1e 行键同时覆盖了独立的 c1d，见下条修正），无遗漏、无重复、无悬空句号；按 `check.js` 字宽算法与 `script.js` 估算公式逐句量，最宽 26.0 字宽（a1、d1c、d12、f2 等 4 句），最长单句 5.73 秒（c8b），总长 824.1 秒，在 810–990 秒内；`timing.zh.js` 仍是旧稿配音的实测时长，未重测，待重新确认后重配再更新。本轮未改 `review/approval.json`，未重新配音 |
| 2026-12-24 | 复核后修正（制作方 MiniMax M4） | 按独立复核意见改 3 句措辞并修正一处事实表行键：d10「乘到顶，最多只有大约 8.4 GB」→「它能指到的最远处，大约只有 8.4 GB」；e22「拆开算，是每英寸 4040 位，乘上每英寸 192 条磁道」→「拆开看，每英寸 4040 位，每英寸 192 条磁道」；f12「于是接下来的办法，都是绕开这道墙」→「于是，大家只好另想办法」。§3.4 的行键 c1c–c1e 同时覆盖了独立成行的 c1d，改为 c1c、c1e（每句只覆盖一次）；§3 对应三行陈述同步。句号、章节结构、数字、年代与事实未动；修正后 173 句旁白逐句在 §3 各出现一次，无遗漏、无重复、无悬空；重新导出预估 823.1 秒（stats.js 因 timing 仍为旧稿实测显示 820.6 秒），最宽 26.0 字宽（a1、d1c、d12、f2），最长单句 5.73 秒（c8b），仍在 810–990 秒与闸门内。未改 approval.json、未配音 |
| 2026-12-24 | 五轮观众视角对抗迭代与画面设想（制作方 MiniMax M4） | 按「只听不看 → 讲清楚了没有 → 会不会走神 → 画面撑不撑得住 → 找茬终审」五轮通读并修改：措辞 10 句（R1：a6、b10、b22、c1e、c7、e8、d7b；R2：e31b、g4；R5：g8），停顿 2 处（R3：c12b、d11 的 gap），无新增、删除或改号；§3 对应 10 行陈述同步，句号键不变。§3 覆盖核对：173 个有旁白句号各出现一次，无遗漏、无重复、无悬空。按现稿逐句复算，最宽 26.0 字宽（a1、d1c、d12、e31b、f2 共 5 句），最长单句 5.73 秒（c8b、e31b），总长以导出与 stats 为准；在 810–990 秒与单句闸门内。第 4 轮产出画面设想清单（见 review/NOTES.md），未改场景代码；待取证项记入 §8，未写进旁白 |
| 2026-12-24 | 按策划者新要求做三集主线重构与精简（制作方 MiniMax M4） | 第一集开场加系列引入（新增 o0a、o0b、o0c、o6b、o6c、o8b 六句）；正文按三问重排为五章（怎么记 / 怎么读 / 代价：找一位要等多久 / 代价：越密越难 / 今天），删去磁鼓、磁芯、软盘形制、RAMAC 机械细节、CHS／LBA 寻址、9 轨磁带规格、价格史等 64 句（b5、b6、b22、b22b；c1、c1b、c1c、c1e、c1d、d1b、d1c、d1d、d1e、c12b、c6、c7、c8、c8b、c8c、e15、c15、c17、c20、c21、c22、c23、c24、c25；e3、e8a、e5、e8、d2、d3、d4、d5、d6b、d6c、d6d、d7、d7b、d9、d10、d11、d12、d13、d27、d28、d29；e21、e22、e16、e30、e31、e31b、e33、e34、e38；f6；g12b、g13、g13b、g14、g15），撤出事实与理由登记 §5；两句改写（c18 收为「磁带、磁盘、软盘」，d23 改「没法这样找」）；173 句旁白 → 115 句（117 条 cue，含 oT、credits 两条静默），预估 531.5 秒。§3 按现稿 7 个场景重建（新增六行，拆分 a20、a21 与 e20，新增 d14–d15 行，c18、d23–d24 行同步）；project.json 的 check.duration 改为 [378, 702]（策划者 2026-12-24 新要求：第 1、3 集约 9 分钟 ±30%，不是为通过检查放宽闸门，其余阈值不变）。覆盖核对：115 个有旁白句号在 §3 各出现一次，无遗漏、无重复、无悬空；最宽 26.0 字宽（a1、f2），最长单句 5.16 秒（b2、d16、g7），导出预估值 531.5 秒 |
| 2026-12-24 | 跨集复核修正（制作方 MiniMax M4） | 跨集复核 4 项，本集改 2 处旁白、2 处工具与页面：①删 o0b「写错了能改，抹掉还能重写。」——作为系列引入的概括只覆盖磁存储，对第二集压出来的只读光盘不成立（第二集只讲只读盘）；§3 移除 o0b 行、§5 补登；开场保留 o0a、o0c，两句对三种介质都成立。②g17 与第三集 f12 统一口径：改为「同一位数据，从磁到光，记法、读法和代价都换了。」（g18 不动），g17–g18 行同步。旁白 115 句 → 114 句（117 条 cue → 116 条，含 oT、credits 两条静默），预估 531.5 秒 → 528.6 秒。③tools/audition.js 检测 timing.zh.js 是否覆盖当前全部有旁白句号（5 个新句号无实测时长），页首改为「预估 8:43（旧稿配音实测时长与新稿文字混合，待重配）」并加一行按字数估算的总长（528.6 秒）；④审片页重建传 --new o0a,o0c,o6b,o6c,o8b，新增句标出。覆盖核对：114 个有旁白句号在 §3 各出现一次，无遗漏、无重复、无悬空；按 check.js 字宽口径最宽 26.0 字宽（a1、f2），最长单句 5.16 秒（b2、d16、g7），g17 新句 23 字宽、估算 4.00 秒；导出预估 528.6 秒（在 378–702 秒内）；review/approval.json 与 timing.zh.js 未改 |
| 2026-12-24 | 按策划者两条新要求做定位与文风改稿（制作方 Worker） | 策划者原话：「文案不够自然, 娓娓道来的文学感」「历史上的主流, 今天逐渐作为冷存, 普通人机械硬盘, 企业现代磁盘; 番外, 光存储; 现代一统天下的闪存」。旁白 114 句 → 120 句（新增 o4b、o4c、g1b、g6b、g12b、g12c 六句；无删句、无合并、句号顺序未动），改写 44 句文字；预估 528.6 秒 → 565.2 秒，在 378–702 秒内；最宽 26.0 字宽（o4b、f2、g1b），最长单句 5.54 秒（b2），无超过 26 字宽或 6 秒的 cue。开场按 W30 点出「磁盘曾是主流」（o4b、o4c）；05 章按三处定位重写（g1b 定位句、g6b 冷数据、g12b 个人电脑、g12c 消费设备与闪存、g11 常用的数据让给固态盘）。新增来源 W30–W33 登记在 §1，口径注记见 §6.9。`review/approval.json` 未改；未配音、未提交、未推送 |
| 2026-12-24 | 按策划者「历史纵深」新线索为开场取证（主会话） | 请求维基 API 取得 W34–W41 八条条目的纯文本正文与页面 Rev，登记 §1；候选事实写入 §9（11 行），年代口径写入 §6.10。`src/js/script.js`、`review/approval.json`、`timing.zh.js` 均未改；未导出、未配音。样段文字只在会话里，等策划者认口吻后再决定是否落盘 |
| 2026-12-24 | 十轮迭代收尾：第 9 轮删与留、第 10 轮结尾与收束（制作方 MiniMax M4） | 第 9 轮删去两处回扣句：b12「磁场一撤，方向还留着」（与 §3.2 的 a8 同一件事）、c18「所以磁带、磁盘、软盘，记下的都是方向的差别」（与开场 o6 同一判断）；d26 是 03 章唯一的结论，保留。第 10 轮重做结尾：删去总结句 g17 与旁白交接句 g18，g18 改写为「你把那条纸带再举起来对着光看，孔还在，改不了」，新增 g19「而磁带上这一位，磁场一扫，就换了方向」；交接仍按系列说明由画面完成。§3.2、§3.3、§3.6 逐行同步，三句事实移入 §5。旁白 131 句 → 129 句，预估 589.9 秒 → 584.3 秒（在 378–702 秒内）；最宽 26.0 字宽（a11），最长单句 5.54 秒（b2），无超限、无句尾逗号类；长句合并 31 处（第 2 轮 32 处，第 5 轮解除 f15–f16 一处）。`review/approval.json` 未改；未配音、未提交、未推送 |
| 2026-12-24 | 策划者决定恢复一句旁白引子（制作方 MiniMax M4 落盘） | 策划者原话「恢复一句旁白引子」。第 10 轮删去的旁白交接句按原文字回到 05 章末尾，句号 g20（「不用磁，让光去读这一位」，11 字宽，估算 2.27 秒），接在 g19 之后；§3.6 新增 g20 行，§5 的 g17–g18 行改写为只记 g17，§3 说明补记。旁白 129 句 → 130 句，预估 584.3 秒 → 587.5 秒（在 378–702 秒内）；最宽 26.0 字宽（a11），最长单句 5.54 秒（b2），无超限、无句尾逗号类。系列说明「衔接」行仍写「旁白不加交接句」，与本片不一致，列为维护者事项（本会话不改共享文件）。`review/approval.json` 未改；未配音、未提交、未推送 |
| — | 成片审查后的更正 | 待填 |

## 8. 待核实清单（2026-12-24 主线重构后保留）

以下问题只在画面设想里出现，现有 FACTS 不支持，**待取证**；取证前不进入旁白，也不在画面上作确定标注。

| 项 | 关联句号 | 现有依据能支持到哪一步 | 需要补什么 | 状态 |
|---|---|---|---|---|
| 热辅助写入的磁头/光路与温度细节 | f18–f19b | W11、W20 只支持「2024 年初开始出货」「激光瞬间加热写入点、加热时矫顽力变小、冷却后稳定」 | 若要标激光波长、加热温度/居里点数值或磁头剖面结构，需回 W11/W20 取证；否则只画加热点、降温与方向稳定 | 待核实 |
| 叠瓦式的具体重写范围 | f15–f17 | W19 只支持「2013 年起出货」「约 +25% 容量」「写入牵连相邻磁道」 | 若要标重写几条相邻磁道、保护带宽度等，需回 W19 同名小节取原文；否则只画瓦片式重叠与「牵连相邻磁道」 | 待核实 |

2026-12-24 五轮迭代列出的另外 3 项随相关句号撤出当前稿（见 §5），不再需要取证，记录保留备查：微程序的浅白释义（原 c21）、逻辑块地址的映射示意（原 d12）、磁芯的连线与读出电流细节（原 d1c–d1d）。

## 9. 第三版样段候选事实（2026-12-24 取证，尚未进入成片）

策划者 2026-12-24 的新线索：开场要有历史纵深——从古人在石头上刻字讲起，经过数字时代的蛮荒时期（打孔纸带），再引出磁力；要有历史感（年份与人名）。本节按这条线索登记已核查的事实，供第三版样段使用。

**这些事实尚未写入 `src/js/script.js`，不参与 §3 的句号覆盖核对；样段未经策划者确认前不落盘。** 样段若被采纳，采纳的句子要按现稿句号规则进入 §3.1，被否掉的句子留在本节或移入 §5。

| 候选 | 样段句子（拟定） | 依据 | 原文（逐字） | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| H1 | 三千两百多年前，商朝人把字刻在龟甲和兽骨上；这是今天见得到的最早的汉字 | W34 | 「The oracle bone script is the oldest attested form of written Chinese, dating to the late 2nd millennium BC.」「Inscriptions were made by carving characters into oracle bones, usually either the shoulder bones of oxen or the plastrons of turtles.」「Each of the last nine Shang kings are named in the inscriptions beginning with Wu Ding, whose accession is variously dated between 1250 and 1200 BC.」 | 已核查（年代取整见 §6.10） | 商代晚期甲骨文 | 2026-11-25 | 2026-12-24 |
| H2 | 两千五百年前后，秦国人在十块鼓形的石头上刻了诗 | W35 | 「The Stone Drums of Qin or Qin Shi Gu (Chinese: 秦石鼓; pinyin: Qín Shígǔ) are ten granite boulders bearing the oldest known "stone" inscriptions in ancient Chinese (much older inscriptions on pottery, bronzes and the oracle bones exist).」「Because these inscribed stones are shaped roughly like drums, they have been known as the Stone Drums of Qin since at least the 7th century.」「While most now agree that they were made at the behest of a Duke of the state of Qin, the century of their creation is still uncertain; Mattos (1988) tentatively places them in the 5th century BCE.」「The contents are generally four-character rhymed verse in the style of the poems of the Classic of Poetry」「The contents generally commemorate royal hunting and fishing activities.」 | 已核查（年代两说并存，见 §6.10） | 秦石鼓 | 2026-06-01 | 2026-12-24 |
| H3 | 公元 105 年，蔡伦用树皮、麻头和渔网造纸；竹简和木牍很快让位给纸 | W36 | 「However, Cai's most noted innovation was in 105 CE, when he substantially improved the papermaking process with the use of tree bark, hemp waste, old rags, and fishnets.」「His new type of paper quickly displaced the bamboo and wooden slips used until then」 | 已核查（原文还有 old rags，旁白只举三项；不写「发明」，见 §6.10） | 蔡伦改进造纸 | 2026-12-03 | 2026-12-24 |
| H4 | 1725 年，法国人布雄用打孔纸带控制织机 | W37 / W40 | W37：「Perforated paper tapes were first used by Basile Bouchon in 1725 to control looms.」；W40：「based on earlier inventions by the Frenchmen Basile Bouchon (1725), Jean-Baptiste Falcon (1728), and Jacques Vaucanson (1740)」 | 已核查 | 打孔纸带的最早用途 | 2026-12-10 / 2026-12-16 | 2026-12-24 |
| H5 | 1846 年，苏格兰人贝尔用它传送电报 | W37 / W39 | W37：「In 1846, Alexander Bain used punched tape to send telegrams.」；W39：「Alexander Bain (12 October 1810 – 2 January 1877) was a Scottish inventor and engineer」 | 已核查 | 打孔纸带用于电报 | 2026-12-10 / 2026-11-23 | 2026-12-24 |
| H6 | 1890 年，美国人口普查用上了霍勒里思的打孔卡片 | W38 | 「At the end of the 1800s Herman Hollerith created a method for recording data on a medium that could then be read by a machine, developing punched-card data-processing technology for the 1890 U.S. census.」 | 已核查 | 1890 年美国人口普查 | 2026-12-14 | 2026-12-24 |
| H7 | 到二十世纪五六十年代，纸带成了计算机的输入 | W37 | 「Punched tapes were used throughout the 19th and for much of the 20th centuries for programmable looms, teleprinter communication, for input to computers of the 1950s and 1960s, and later as a storage medium for minicomputers and CNC machine tools.」 | 已核查 | 纸带在计算机上的用途 | 2026-12-10 | 2026-12-24 |
| H8 | 机器想读，得先让字变成孔；机器认的不是字，是孔 | W37 | 「Punched tape or perforated paper tape is a form of data storage that consists of a long strip of paper through which small holes are punched.」「The bits on the narrower width of the tape were generally the least significant bits when the code was represented as numbers in a digital system.」 | 已核查（推得：由「打孔纸带是一种数据存储」与「带上存的是位」合成；叙事句） | 打孔纸带 | 2026-12-10 | 2026-12-24 |
| H9 | 不管哪一种，断电以后数据都还在 | W10 | 同 §3.1 的 o0a 行（W10 的 non-volatile） | 叙事句（系列定义，沿用 o0a 行） | 存储介质 | 2026-11-24 | 2026-12-24 |
| H10 | 备选（未进样段）：1928 年，IBM 的卡片定为 80 列 | W38 | 「Introduced in 1928, the IBM card format had rectangular holes, 80 columns, and 10 rows.」 | 已核查 | IBM 卡片格式 | 2026-12-14 | 2026-12-24 |
| H11 | 备选（未进样段）：公元 175 年起，蔡邕主持把儒家经典刻在 46 块石碑上 | W41 | 「the stone classics were carved over an eight-year period from AD 175 to 183 into stone stelae set up at the Imperial Academy outside Luoyang.」「The project was overseen by Cai Yong and a group of affiliated scholars」「The stelae contained 200,000 characters across 46 stelae」 | 已核查（年份确定，但在造纸之后，时间线上要挪到纸之后，见 §6.10） | 熹平石经 | 2026-03-26 | 2026-12-24 |
| H16 | 磁带不一样，它是一卷涂了磁性材料的带子 | W23 | 「IBM computers from the 1950s used ferric-oxide-coated tape similar to that used in audio recording.」 | 已核查 | 1950 年代 IBM 计算机用磁带 | 2026-11-19 | 2026-12-24 |
| H17 | 把一条纸带对着光看，上面只有孔和没孔 | W37 | 「Punched tape or perforated paper tape is a form of data storage that consists of a long strip of paper through which small holes are punched.」 | 叙事句（观察；「孔和没孔」由打孔纸带的定义直接得出） | 打孔纸带 | 2026-12-10 | 2026-12-24 |
| H18 | 从外面看不出任何痕迹（磁带被磁化后肉眼看不出变化） | — | — | 叙事句（观察，不带外部事实；如需画面标注，须另取证） | 磁带 | — | 2026-12-24 |
| H12 | 纸带上的孔，磁场改不了，要改只能剪开重接 | W37 | 「The hole patterns of punched tape can be decoded by eye if necessary, and even editing of a tape is possible by manual cutting and splicing. Unlike magnetic tape, magnetic fields such as produced by electric motors cannot alter the punched data.」 | 已核查 | 打孔纸带（与磁带的对照） | 2026-12-10 | 2026-12-24 |
| H13 | 备选（未进样段）：打孔卡片用了好几十年，后来被磁带取代 | W38 | 「Punched cards were used for decades before being replaced by magnetic-tape data storage.」 | 已核查 | 打孔卡片与磁带 | 2026-12-14 | 2026-12-24 |
| H14 | 磁带记的是材料内部的一个方向，磁场一来就能改写 | W10 / 本集 §3.2 | 同 §3.1 的 o6 行与 §3.2 的 a8、a9、a20 行（磁场撤了方向还在＝剩磁；加热或反向磁场才能抹掉；写一位就是用磁场把一小片材料的方向定下来） | 已核查（推得：由本集已核查的剩磁、抹除与写入三行合成） | 磁记录 | 2026-11-24 | 2026-12-24 |
| H15 | 磁用方向，光用坑，电用电荷（系列引入，按本质点名三集） | 叙事句（系列口径） | 第二集 `research/FACTS.md` 的 a1 行（数据以微小凹坑表示，坑间平面叫平台）；第三集 `research/FACTS.md` 开篇定义（把电荷关在绝缘层里、用电荷的多少记一位数据） | 叙事句（与第二、三集的事实表一致；不写「闪存」，因为「磁、光」是物理现象、「闪存」是产品类别，策划者 2026-12-24 指出三者不在一个层面） | 系列 | — | 2026-12-24 |

第八版样段的前四句是策划者 2026-12-24 自己写的原话（人类需要存储数据来超越人脑的记忆／从在石头上刻字到纸／1890 年美国人口普查用上了霍勒里思的打孔卡片／到二十世纪五六十年代纸带已经是计算机的输入方式），按原话采用，依据仍按本节 H2、H3、H6、H7 登记。样段里其余沿用现稿的事实（o1、o2、o3、o4、o5、o6 及三问叙事句）仍在 §3.1 逐行对应，本节不重复。
