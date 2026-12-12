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

## 3. 事实表

### 3.1 开场（open，o1–o8）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| o1 | 1956 年，IBM 的 RAMAC 磁盘机重逾一吨 | W1 / C1 | W1 第 4 行：「publicly announced on September 14, 1956」；C1 标题「1956: First commercial hard disk drive shipped」与正文（重逾一吨、需叉车搬运与大型货机运输） | 已核查（年份两说并存，见 §6.1；旁白只说「1956 年」，不用「第一台商用硬盘」的定语） | IBM 305/350 | 2026-09-10 / 2018-09-19 | 2026-12-07 |
| o2 | 五十张盘片叠在一起，一共装下 3.75 MB | W1 / W2 | W1 第 17 行：「It had fifty 24-inch-diameter (610 mm) disks.」；W2 第 15 行：「The 350 stores 5 million 6-bit characters (3.75 MB).」 | 已核查 | IBM 350 | 2026-09-10 / 2026-11-30 | 2026-12-07 |
| o3 | 2026 年，Seagate 公布的新硬盘，一台能装 44 TB | P1 | 「Supporting capacities up to 44 TB, these qualifications reflect production-scale deployments in hyperscale environments.」；中文版原句（本轮打开同一链接返回中文版，2026-03-04 北京）：「提供高达44TB的单盘存储容量」、「希捷魔彩盒4+（Mozaic 4+）硬盘支持高达44TB的单盘容量」（「单盘」为整机口径，与 g6 的「单碟」相对）；日期见 P1 文首「SINGAPORE — March 3, 2026」 | 已核查（厂商公布口径，非第三方实测；旁白用「公布」点明口径） | 希捷 Mozaic 4+ 平台 | 2026-03-03 | 2026-12-07 |
| o4 | 七十年，容量涨了一千多万倍 | P1 / W2 | P1（44 TB）；W2 第 15 行（3.75 MB） | 已核查（推得：44 × 10¹² ÷ 3.75 × 10⁶ ≈ 1.17 × 10⁷；1956 年到 2026 年为七十年） | 对比推算 | 2026-03-03 / 2026-11-30 | 2026-12-07 |
| o5 | 可记下一位数据的道理，七十年没有变 | W10 / W14 / P1 | W10 第 1 段（写头磁化一小块区域、读头检测磁化）；W14：「Hard disk drives store data in the magnetic polarization of small patches of the surface coating on a disk.」；P1（2026 年的平台仍是 heat-assisted magnetic recording，即磁记录） | 已核查（推得：1956 年与 2026 年两端都是磁记录；「道理」指磁化方向，不指具体工艺） | 磁记录 | 2026-11-24 / 2026-11-17 / 2026-03-03 | 2026-12-12 |
| o6 | 磁带、磁盘、软盘，靠的都是材料内部的一个方向 | W10 / W14 / W3 / W11 | W10 第 1 段；W14：「Hard disk drives store data in the magnetic polarization of small patches of the surface coating on a disk.」；三者外形见 W3 第 5 段、W11 第 1 段 | 已核查 | 共通 | 2026-11-24 / 2026-11-17 | 2026-12-07 |
| o7–o8 | 磁力怎样把一位数据留在材料里，又怎样把它读出来 | 叙事句（提出核心问题） | — | 不适用 | — | — | — |

### 3.2 第 01 章　一块能记住方向的材料（domain，a1–a24）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| a1 | 一块铁被磁化之后，把磁铁拿走，它还留着磁性 | W7 | 第 1 段：「Even when the field is removed, part of the alignment will be retained… Once magnetized, the magnet will stay magnetized indefinitely.」 | 已核查 | 铁磁性材料 | 2026-03-28 | 2026-12-07 |
| a2–a3 | 每个原子都带着一点磁性，会自发排成同向的一片；这样方向一致的小区域叫磁畴 | W8 | 第 1 段：「A magnetic domain is a region within a magnetic material in which the magnetization is in a uniform direction… the individual magnetic moments of the atoms are aligned with one another」 | 已核查 | 通用 | 2026-11-23 | 2026-12-07 |
| a5 | 畴与畴之间方向各不相同，交界的地方叫畴壁 | W8 | 第 1 段：「The magnetization within each domain points in a uniform direction, but the magnetization of different domains may point in different directions.」「The regions separating magnetic domains are called domain walls」 | 已核查 | 通用 | 2026-11-23 | 2026-12-07 |
| a6 | 外加磁场一来，畴壁移动，大的畴吞掉小的畴 | W7 / W8 | W7 第 13 行：「If the magnetic field changes, the walls move, changing the relative sizes of the domains.」；W8 第 45 行 | 已核查（原文是「畴的相对大小改变」，「大吞小」是等价的通俗说法） | 通用 | 2026-03-28 / 2026-11-23 | 2026-12-07 |
| a7 | 磁场撤去，畴壁停在原处，磁性就留下来了 | W7 | 第 1 段（同 a1） | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a8 | 「撤了场还留着」的性质叫剩磁 | W7 | 第 5 行：「At zero field strength, the magnetization is offset from the origin by an amount called the remanence.」 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a9 | 要抹掉它，得加热，或者加一个反向的磁场 | W7 | 第 1 段：「To demagnetize it requires heat or a magnetic field in the opposite direction.」 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a10 | 磁存储能记住东西，靠的正是这一点 | W7 | 第 1 段：「This is the effect that provides the element of memory in a hard disk drive.」 | 已核查 | 硬盘 | 2026-03-28 | 2026-12-07 |
| a11–a12 | 把磁场来回扫一遍，磁性的变化画出一条闭合曲线，叫磁滞回线 | W7 | 第 5 行：「If the H-M relationship is plotted for all strengths of applied magnetic field the result is a hysteresis loop called the main loop.」 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| a13–a13b | 要让方向翻过来，反向磁场得强过一道门槛，这道门槛叫矫顽力，是回线中间宽度的一半 | W7 | 第 5 行：「The width of the middle section along the H axis is twice the coercivity of the material.」（coercivity） | 已核查（「一半」由原文「两倍」换算） | 通用 | 2026-03-28 | 2026-12-07 |
| a14 | 矫顽力越大，介质越不容易被杂散磁场改写 | W7 | 第 36 行：「hard magnets (high coercivity) like iron are desirable so the memory is not easily erased.」 | 已核查（原文说到「不易被擦掉」，「杂散磁场」是本文的等价表述） | 记录介质材料 | 2026-03-28 | 2026-12-07 |
| a15 | 代价是写进去时也要更大的磁场，磁头得更强 | W7 / W10 | W7（高矫顽力材料难写）+ W10 第 1 段（「generating a strong local magnetic field」） | 已核查（推得：两条已核查陈述合成，物性推论，非任一来源原话） | 写入端 | 2026-03-28 / 2026-11-24 | 2026-12-07 |
| a20–a21 | 写一位，就是用磁场把一小片材料的方向定下来；读一位，就是把这个方向重新测出来 | W10 | 第 1 段 | 已核查 | 写入/读出头 | 2026-11-24 | 2026-12-07 |
| a24 | 这两件事，要交给一台机器来做 | 叙事句（转场） | — | 不适用 | — | — | — |

### 3.3 第 02 章　在磁带上写下一个 1（writebit，b1–b23）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| b1 | 1951 年，磁带第一次用来记录计算机数据 | W23 | 第 27 行：「Magnetic tape was first used to record computer data in 1951 on the UNIVAC I.」 | 已核查 | 计算机数据记录 | 2026-11-19 | 2026-12-07 |
| b2 | 那台磁带机叫 UNISERVO，是商用计算机配的第一台磁带机 | W4 / W23 | W4 第 4 行：「It was the first tape drive for a commercially sold computer.」；W23 第 27 行（1951 年用于 UNIVAC I） | 已核查 | 商用计算机配套的磁带机 | 2026-01-01 / 2026-11-19 | 2026-12-07 |
| b3 | 带子半英寸宽，是镀镍的磷青铜，长 1200 英尺 | W4 | 第 5 行：「a 1⁄2-inch-wide (13 mm) thin strip of nickel-plated phosphor bronze (called Vicalloy) 1200 feet long」 | 已核查（原文 nickel-plated phosphor bronze，旁白写「镀镍的磷青铜」；上一稿「镍磷青铜」不准，已改） | 仅 UNISERVO I | 2026-01-01 | 2026-12-07 |
| b4 | 带上并排 8 条轨道：6 条数据，1 条校验，1 条计时 | W4 | 第 5 行：「eight channels on the tape (six for the data value, one parity channel for error checking, and one timing channel)」 | 已核查 | 仅 UNISERVO I | 2026-01-01 | 2026-12-07 |
| b5 | 每条轨道每英寸记 128 位，带速每秒 100 英寸 | W4 / W23 | W4 第 5 行：「Data was recorded in eight channels on the tape (six for the data value, one parity channel for error checking, and one timing channel) at a density of 128 bits per inch. The tape could be moved at 100 inches per second, giving a nominal transfer rate of 12,800 characters per second.」；W23 第 27 行写 128 characters per inch（见 §6.2） | 已核查（W23 的 128 字符/英寸与此相容，见 §6.2） | 仅 UNISERVO I | 2026-01-01 / 2026-11-19 | 2026-12-07 |
| b6 | 名义上每秒能存 12800 个字符，实际大约 7200 | W4 | 第 5 行：「giving a nominal transfer rate of 12,800 characters per second… Making allowance for the empty space between tape blocks, the actual transfer rate was around 7,200 characters per second.」 | 已核查 | 仅 UNISERVO I | 2026-01-01 | 2026-12-07 |
| b7–b9 | 在这条带上写一个 1：给磁头上的线圈通电 → 缝隙磁场磁化带面 → 电流反向使磁化方向翻转 | W10 | 第 1 段 | 已核查 | 电磁感应式写头 | 2026-11-24 | 2026-12-07 |
| b10 | 翻转前后方向不同，这一次翻转，就记下一个 1 | W10 / W26 | W10 第 1 段；W26（相位编码以磁化方向的变化表示 0 与 1） | 已核查 | 写入端 | 2026-11-24 / 2026-11-14 | 2026-12-07 |
| b12 | 磁场撤掉，方向留下来，靠的是剩磁 | W7 | 第 1 段 | 已核查 | 通用 | 2026-03-28 | 2026-12-07 |
| b13–b16 | 读的时候带子再从磁头前走过：磁化方向一变，磁头缝隙里的磁通跟着变 → 线圈感应出电压 → 电压一跳就是一次翻转，电路把它变回 0 和 1 | W10 / W7 / W27 | W10 第 1 段；W7 第 17 行：「the resulting magnetic flux density (B field) is measured, generally by the inductive electromotive force introduced on a pickup coil nearby the sample」；W27 第 10 行：「When reading, the magnetized material rotates past the heads, the ferrite core concentrates the field, and a current is generated in the coil.」 | 已核查（推得：「磁头缝隙里的磁通」由 W27「读写共用同一个带缝隙的感应元件」与「读出时磁芯把磁场集中起来、线圈里产生电流」合成；W7 第 17 行讲的是对样品磁通的测量，不是磁头本身） | 电磁感应式读头 | 2026-11-24 / 2026-03-28 / 2025-09-22 | 2026-12-07 |
| b19–b21 | 后来的 IBM 729 走带更快，带速从每秒 75 英寸提到 112.5 英寸 | W5 | 第 8 行：「Initial tape speed was 75 inches per second… Later 729 models supported… 112.5 in/s」 | 已核查 | IBM 729 后期型号 | 2025-07-28 | 2026-12-07 |
| b22–b22b | 两卷之间各有一段真空缓冲，专门吸收张力的突变；不然带子一快一停，就可能被扯断 | W5 | 第 4 行：「long vacuum columns were placed between the tape reels and the read/write heads to absorb sudden increases in tape tension which would otherwise break the tape」 | 已核查（「一快一停」是对张力突增的通俗说法；原文另说真空柱位于卷盘与磁头之间） | IBM 729 机构 | 2025-07-28 | 2026-12-07 |
| b23 | 磁带上的位排成一串，一串方向的变化，就是全部数据 | W10 / W24 | W10 第 1 段；W24 第 47 行（磁带为顺序介质） | 已核查 | 磁带 | 2026-11-24 / 2026-08-19 | 2026-12-07 |

### 3.4 第 03 章　同一套原理，换几种形状（moveover，c1–c25、c1b–c1e、c8b–c8c、c12b、c23b、d1b–d1e、e15）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| c1 | 要随时找到其中一位，磁带只能等；机器得换个形状 | 叙事句（过渡；「磁带只能顺序找」见 d23–d24 行） | — | 不适用 | — | — | — |
| c1b | 1950 年代，磁性存储先换成了一只转筒 | W28 | 正文第 1 行：「Drums were widely used in the 1950s and into the 1960s as computer memory.」 | 已核查 | 磁鼓用作计算机内存的年代 | 2026-12-03 | 2026-12-07 |
| c1c–c1e | 金属转筒外面涂一层磁性材料，这叫磁鼓；筒身旁边排着一列固定磁头，每一圈配一个 | W28 | 正文第 7 行：「A drum memory or drum storage unit contained a large metal cylinder, coated on the outside surface with a ferromagnetic recording material.」「In most designs, one or more rows of fixed read-write heads ran along the long axis of the drum, one for each track.」 | 已核查 | 磁鼓的结构 | 2026-12-03 | 2026-12-07 |
| c1d | 第一台批量生产的计算机 IBM 650，名字就来自这只鼓 | W28 / P4 | W28 正文第 23 行：「The first mass-produced computer, the IBM 650 (1954)…」；P4 正文第 5 行：「Announced in 1953, the IBM 650 Magnetic Drum Data Processing Machine was the world's first mass-produced computer」；P4 正文第 15 行：「The machine took its name from its memory unit, a cylinder」 | 已核查（两个来源互印；推出年份两说并存，旁白不带年份，见 §6.8） | IBM 650 的命名与「第一台批量生产」 | 2026-12-03 / 页面未标注日期 | 2026-12-07 |
| d1b | 1955 年到 1975 年，内存靠的是一只只铁氧体小环 | W29 | 正文第 1 行：「It predominated for roughly 20 years between 1955 and 1975」 | 已核查 | 磁芯作为内存的年代 | 2026-12-03 | 2026-12-07 |
| d1c | 导线从环里穿过去，一个环记一位，这叫磁芯存储器 | W29 / C10 | W29 正文第 2 行：「Core memory uses toroids (rings) of a hard magnetic material (usually a semi-hard ferrite). Each core stores one bit of information. At least two wires pass through each core」；C10 正文第 1 段：「A magnetic core memory stores information on arrays of small rings of magnetized ferrite material called cores. Each core stores one bit of data」 | 已核查 | 磁芯的结构与一位一环 | 2026-12-03 / 页面未标注日期 | 2026-12-07 |
| d1d | 读一位要用电流把方向翻过来，原值没了，得再写回去 | W29 | 正文第 3 行：「As this readout process requires the core to be written, this process is known as destructive readout, and requires additional logic to reset the core to its original value」；正文第 49 行（电流过半选值即可改变磁化方向） | 已核查 | 磁芯的破坏性读出 | 2026-12-03 | 2026-12-07 |
| d1e | 它接下了磁鼓的内存位置，1970 年代被半导体芯片顶掉 | W29 / W28 | W29 正文第 5 行：「Core was almost universal until the introduction of the first semiconductor memory chips in the late 1960s, and especially dynamic random-access memory (DRAM) in the early 1970s」；W28 正文第 3 行：「Through the early 1960s, core memory dramatically improved in terms of both density and price, and the use of drums, and most other systems, as main memory rapidly fell off」 | 已核查（推得：两条已核查陈述合成「接下磁鼓的内存位置」） | 磁芯与磁鼓、半导体的替代关系 | 2026-12-03 | 2026-12-07 |
| c12b | 存数据的活，后来交给了硬盘；磁鼓在 1970 年代停产 | W28 | 正文第 3 行：「Drums were then replaced by hard disk drives for secondary storage, which were somewhat slower but both less expensive and offered denser storage.」「The manufacturing of drums ceased in the 1970s.」 | 已核查 | 磁鼓退出 | 2026-12-03 | 2026-12-07 |
| c6 | 开头那台 RAMAC 就是硬盘：一叠转动的盘片 | W1 / W11 | W1 第 17 行（fifty 24-inch disks，两支访问臂）；W11 第 15 行 | 已核查 | IBM 350 RAMAC | 2026-09-10 / 2026-12-04 | 2026-12-07 |
| c4 | 磁头不能压在转动的盘面上，得让它浮起来 | W10 / W11 | W10 第 21 行：「The heads are kept from contacting the platter surface by the air that is extremely close to the platter」；W11 第 53 行（flying height） | 已核查 | 硬盘 | 2026-11-24 / 2026-12-04 | 2026-12-12 |
| c7 | 它（RAMAC）靠外面压进来的空气，把磁头托在 800 微英寸高 | C2 / W1 | C2：「By eliminating the external pressurized air supply of the 350, the average head-to-surface distance decreased from 800 down to 250 microinches」 | 已核查 | IBM 350 RAMAC | 2018-09-19 / 2026-09-10 | 2026-12-07 |
| c8 | 1961 年的 1301 省掉了外部气源，距离缩到 250 微英寸 | C2 / W2 | C2（同上，「By eliminating the external pressurized air supply of the 350」）；W2 第 42 行（1301） | 已核查 | IBM 1301 | 2019-09-09 / 2026-11-30 | 2026-12-07 |
| c8b–c8c | 1973 年的 IBM 3340，把盘片和磁头一起封进可换的盒子；磁头离盘面只剩 18 微英寸，开关机时就落在盘面上 | C6 / W2 | C6：「The disks, spindle and bearings, head-positioning carriage and head-arm assemblies were all incorporated into a removable sealed cartridge called the IBM 3348 Data Module」；「the ferrite read/write head… started and stopped in contact with the disk on a dedicated landing zone but flew over the disk on an air bearing 18 microinches thick」；W2 第 144 行 | 已核查（「落在盘面上」指落在专门的着陆区） | IBM 3340 | 2018-09-19 / 2026-11-30 | 2026-12-07 |
| e15 | 它的外号 Winchester，来自 .30-30 步枪弹 | C6 | 「"If it's a 30-30, then it must be a Winchester" after the .30-30 Winchester rifle cartridge.」 | 已核查 | IBM 3340 | 2018-09-19 | 2026-12-07 |
| c5 | 今天，这层气垫只有几十纳米，磁头就在上面飞 | W11 / W10 | W11 第 53 行：「with their flying height often in the range of tens of nanometers」 | 已核查 | 现代硬盘 | 2026-12-04 / 2026-11-24 | 2026-12-07 |
| c9 | 磁头越贴近盘面，同样的盘面就能装下越多位 | C2 / C6 / C9 | C2（距离缩小与容量提升同段叙述）；C6（18 微英寸）；C9（面密度随工艺上升） | 已核查（推得：两来源未用此因果句，为由同向变化的合成） | 硬盘 | 2018-09-19 / 2018-06-03 | 2026-12-07 |
| c10–c11 | 软盘把磁性材料涂在一张软薄片上，再装进护套；它的磁头贴着盘面读写，磁化、翻转、感应，一步不少 | W3 / W10 | W3 第 97 行（3.5 英寸盘芯与其他两种相同）；W3 第 131 行：「Both read and write operations require the media to be rotating and the head to contact the disk media」；W10 第 1 段 | 已核查 | 软盘 | 2026-12-04 / 2026-11-24 | 2026-12-07 |
| c15 | 软盘转得慢，容量也比硬盘小几个数量级 | W3 / W11 | W3 第 131 行：「Both read and write operations require the media to be rotating and the head to contact the disk media」；W11 第 53 行：「with their flying height often in the range of tens of nanometers」；W11 第 52 行（硬盘 4200–15000 rpm）；W3 第 160 行（512 字节扇区、18 扇区/磁道、80 磁道/面、恒角速度）；容量对照：W3 第 160 行（1,474,560 B/片）与 W11 第 93 行（2025 年最高容量商用硬盘 36 TB） | 已核查（转速只给到「低」与恒角速度；容量差为 W3 与 W11 对照推得） | 硬盘与软盘 | 2026-12-04 | 2026-12-07 |
| c17 | 软盘轻，便宜，能拔下来揣在身上 | W3 | W3 第 5 段（3.5 英寸硬壳优点） | 已核查 | 通用 | 2026-12-04 / 2026-11-24 / 2026-12-03 / 2026-12-03 | 2026-12-07 |
| c20–c21 | 1971 年，IBM 的 8 英寸软盘只能读，一张 80 KB，是给大型主机装微程序用的 | W3 / C7 | W3 第 25 行：「It was a read-only device used by IBM as a way of loading microcode.」；C7：「IBM shipped the first units of Noble's solution, the 23 FD "Minnow" in 1971. The 8-inch floppy disk drive with removable read-only, flexible "memory disks" offered a storage capacity of 80 kilobytes (KB)」；C7 标题「1971: Floppy disk loads mainframe computer data」 | 已核查 | IBM 8 英寸软盘 | 2026-12-04 / 2015-12-02 | 2026-12-07 |
| c22 | 第二年（1972 年），能读能写的软盘和驱动器上市 | W3 | 第 25 行：「Read/write floppy disks and their drives became available in 1972」 | 已核查 | 8 英寸软盘 | 2026-12-04 | 2026-12-07 |
| c23 | 1976 年，Shugart 推出 5.25 英寸软盘机，更小也更便宜 | W3 / C8 | W3 第 31 行：「In 1976, Shugart Associates introduced the 5.25-inch (130 mm) floppy disk drive」；W3 第 26 行：「a smaller size disk with lower-cost media and drives was feasible. The 5.25-inch (130 mm) drive succeeded the 8-inch (200 mm) in many applications」；C8：「In response to a request for a lower-cost drive from Wang Laboratories, the company announced a 5.25-inch drive in 1976」 | 已核查（来源支持「更小、更便宜」；不再写「整机缩到桌面机箱里」） | 5.25 英寸 | 2026-12-04 / 2018-09-19 | 2026-12-07 |
| c23b | 110 KB 的驱动器卖 390 美元，十张软片另加 45 美元 | W3 / C8 | C8：「The SA 400 “Minifloppy” 110 KB drive sold to OEM customers for $390 plus $45 for ten diskettes.」；W3 第 31 行 | 已核查 | Shugart SA400 | 2018-09-19 / 2026-12-04 | 2026-12-07 |
| c24 | 1982 年，21 家公司照着 Sony 的设计定下 3.5 英寸规格 | C8 / W3 | C8：「In 1982, the Microfloppy Industry Committee agreed on a 3.5-inch specification based on a Sony design」；W3 第 40 行：「A consortium of 21 companies eventually settled on a 3.5-inch (90 mm) design known as the Micro diskette… similar to a Sony design」 | 已核查（年份与 21 家分属两来源，已交叉） | 3.5 英寸 | 2018-09-19 / 2026-12-04 | 2026-12-07 |
| c25 | 硬壳护着软片，容量后来到了 1.44 MB | W3 | 第 5 段（硬壳优点）、第 40–41 行（1.44 MB，1986 年首次出货） | 已核查 | 3.5 英寸 | 2026-12-04 | 2026-12-07 |
| c18 | 磁带、磁鼓、磁芯、硬盘、软盘，记下的都是方向的差别 | W10 / W28 / W29 | W10 第 1 段；W28 正文第 7 行（磁鼓同用磁性记录）；W29 正文第 2 行（磁芯同用磁性记录） | 已核查 | 通用 | 2026-12-04 / 2026-11-24 / 2026-12-03 / 2026-12-03 | 2026-12-07 |

### 3.5 第 04 章　怎样找到那一位（address，d1–d29、e3、e5、e8、e8a）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| d1 | 方向记下了，还得知道它记在哪，这件事叫寻址 | W13 | 第 1 段与 Cylinder/Head/Sector 小节 | 已核查 | 通用 | 2026-09-06 | 2026-12-07 |
| e3 | 1956 年的 RAMAC，找一条记录平均要 600 毫秒 | W1 | 第 17 行：「Average time to locate a single record was 600 milliseconds.」 | 已核查 | IBM 305/350 | 2026-09-10 | 2026-12-07 |
| e8a | RAMAC 的磁头臂要先退出一张盘，再上下挪到另一张 | W2 | 第 42 行（讲 1301 省掉了什么）：「This eliminates the time needed for the arm to pull the head out of one disk and move up or down to a new disk」 | 已核查（原文从 1301 的改进反推 RAMAC 的做法） | IBM 350 | 2026-11-30 | 2026-12-07 |
| e5 | 1961 年的 1301 每个盘面配一支臂，像一把梳子一起进出 | W2 / C2 | W2 第 42 行：「use of a separate arm and head for each recording surface, with all the arms moving in and out together like a big comb」；C2 | 已核查 | IBM 1301 | 2026-11-30 / 2018-09-19 | 2026-12-07 |
| e8 | 不用再换盘，最长访问时间降到 180 毫秒 | W2 | 第 42 行：「This eliminates the time needed for the arm to pull the head out of one disk and move up or down to a new disk… Maximum access time is reduced to 180 milliseconds.」 | 已核查 | IBM 1301 | 2026-11-30 | 2026-12-07 |
| d2–d4 | 磁道、扇区（一般 512 字节）、柱面的定义 | W13 | 第 1 段及各自小节 | 已核查 | 磁盘 | 2026-09-06 | 2026-12-07 |
| d5 | 位置由柱面、磁头、扇区三个数确定，简称 CHS | W13 | 第 1 段 | 已核查 | 早期硬盘 | 2026-09-06 | 2026-12-07 |
| d6b–d6d | 那张 1.44 MB 的软盘就是这样分的：80 个柱面，2 个磁头，每条磁道 18 个扇区，一共 2880 个扇区，每个 512 字节 | W3 / W13 | W3 第 160 行：「the HD format of 3½-inch floppy disks uses 512 bytes per sector, 18 sectors per track, 80 tracks per side and two sides, for a total of 1,474,560 bytes per disk」；W13 第 1 段（柱面、磁头、扇区的定义） | 已核查（推得：「每面 80 磁道、两面」按 CHS 的定义读作 80 个柱面、2 个磁头；80 × 2 × 18 = 2880，2880 × 512 = 1,474,560 B） | 3.5 英寸高密度软盘 | 2026-12-04 / 2026-09-06 | 2026-12-12 |
| d7–d7b | 早期的硬盘不带内置控制器，另插一块通用控制卡；操作系统因此得自己记住每块盘的几何 | W13 | 第 6 行：「early hard drives did not come with an embedded disk controller… A separate generic controller card was used, so that the operating system had to know the exact physical "geometry" of the specific drive」 | 已核查（上一稿「早期没有控制器」紧接「控制器靠它认出位置」，前后矛盾，2026-12-12 按原文改为「不带内置控制器」） | 早期硬盘 | 2026-09-06 | 2026-12-07 |
| d9–d10 | CHS 的硬上限是 512 乘 63 乘 255 乘 1024，大约 8.4 GB，这是这套坐标能指到的最远处 | W13 | 第 6 行：「The traditional limits were 512 bytes/sector × 63 sectors/track × 255 heads (tracks/cylinder) × 1024 cylinders, resulting in a limit of 8032.5 MiB」；第 39 行：「(512 bytes/sector)×(63 sectors/track)×(255 heads (tracks/cylinder))×(1024 cylinders)=8032.5 MiB, but actually 512×63×256×1024=8064 MiB yields what is known as 8 GB limit」；核算：512 × 63 × 255 × 1024 = 8 422 686 720 B ≈ 8.42 GB（十进制）= 8032.5 MiB | 已核查（按 W13 的 CHS 上限口径核算；文案写「大约 8.4 GB」） | CHS 传统上限 | 2026-09-06 | 2026-12-07 |
| d11–d12 | 硬盘越做越大，这个上限终于被顶到；九十年代中期，接口改用逻辑块地址，几何交给控制器 | W13 | 第 8 行：「By the mid-1990s, hard drive interfaces replaced the CHS scheme with logical block addressing (LBA)」 | 已核查 | 硬盘接口 | 2026-09-06 | 2026-12-07 |
| d13–d15 | 磁头怎样送到柱面：早期 PC 硬盘用步进电机，一个脉冲走固定一步；寻道因此很慢，要 80 到 120 毫秒 | W12 / W16 | W12 第 24 行：「Some early PC drives used a stepper motor to move the heads, and as a result had seek times as slow as 80–120 ms」；W16（步进电机用于软盘驱动器） | 已核查 | 早期 PC 硬盘 | 2026-11-26 / 2026-10-04 | 2026-12-07 |
| d16–d18 | 1980 年代换成音圈电机，原理和扬声器里的线圈一样；寻道时间降到 20 毫秒左右 | W12 / W17 / C3 | W12 第 24 行：「quickly improved by voice coil type actuation in the 1980s, reducing seek times to around 20 ms」；W17（扬声器线圈原理）；C3：「Based on Alexander Graham Bell's 1876 voice coil and speaker invention, the VCA employs a wire coil that moves linearly in a fixed magnetic field derived from a powerful permanent magnet」 | 已核查 | 1980 年代的硬盘 | 2026-11-26 / 2026-11-23 / 2018-09-19 | 2026-12-07 |
| d27–d29 | 盘片转起来会偏，磁道不在正圆上；磁头得跟着磁道修正，这叫伺服；IBM 让伺服拿盘上一条参考磁道作基准，密度翻了两番 | C5 | 「The closed-loop servo continuously corrected the position of the drive heads from a reference track recorded on one of the surfaces of the total of 20 available in the disk pack.」；C5 标题「1971: Track-following servo quadruples HDD density」 | 已核查（「盘片偏、磁道不在正圆上」是对伺服存在理由的等价表述；「翻了两番」出自 C5 标题；旁白不带年份，免得与前一句的 1980 年代倒序） | IBM 3330 起的伺服跟踪 | 2019-09-09 | 2026-12-07 |
| d19–d21 | 磁头到位后要等盘片转过来，叫旋转延迟，平均是转半圈；每分钟 3600 转的盘子平均等 8.3 毫秒 | W12 | 第 40 行：「Older 3,600 rpm drives had a latency of 8.33 ms」；第 43 行：「Average latency = 0.5*Maximum latency」 | 已核查（8.33 ms 原文对应 1990 年代中期以前的 3600 rpm 盘） | 旋转延迟 | 2026-11-26 | 2026-12-07 |
| d22 | 寻道加上旋转延迟，就是一次随机访问的大头 | W12 | 第 9 行（访问时间是各机械部分之和） | 已核查 | 硬盘 | 2026-11-26 | 2026-12-07 |
| d23–d24 | 磁带没有这套坐标，只能顺序走；想读后面的数据，得把前面的带子都放过去 | W24 | 第 47 行（磁带顺序访问）；第 26 行（shoe-shining 同段说明磁带为连续走带） | 已核查 | 磁带 | 2026-08-19 | 2026-12-07 |
| d26 | 所以磁带适合顺序读，硬盘适合随机读 | W24 / W13 | W24；W13 | 已核查 | 通用 | 2026-08-19 / 2026-09-06 | 2026-12-07 |

### 3.6 第 05 章　容量是怎么涨上去的（growth，e1–e38）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| e1 | 找得到位置之后，同样大的盘面能装下多少位？ | 叙事句（提问） | — | 不适用 | — | — | — |
| e19 | 衡量它的，是每平方英寸能放多少位，叫面密度 | C9 / W14 | C9：「…for a density of 2,000 bits/square inch」（面密度按位/平方英寸计）；W14 第 25 行（Gbit/in² 口径） | 已核查（定义句，单位按来源原文） | 通用 | 2018-06-03 / 2026-11-17 | 2026-12-12 |
| e20–e22 | 1956 年的 RAMAC 每平方英寸 2000 位；1971 年出货的 IBM 3330 到了 78 万位，即每英寸 4040 位乘每英寸 192 条磁道 | C9 / W2 | C9：「The IBM 350 RAMAC disk of 1956 held 100 bits/inch with a track density of 20 bits/inch for a density of 2,000 bits/square inch.」；「the IBM 3330 shipped in 1971 to 780,000 bits/square inch (4040 bpi x 192 tpi)」；W2 第 131 行（3330 容量 100 MB） | 已核查（3330 的年份两说：维基 1970-06 推出，C9 写 1971 出货；旁白按 C9 写「1971 年出货」，见 §6.4） | 面密度 | 2018-06-03 / 2026-11-30 | 2026-12-07 |
| e16 | 那些年，每出一代产品，容量就翻一番 | C1 | 「Capacity doubled in each generation.」 | 已核查 | IBM 350 及其后继 | 2018-09-19 | 2026-12-07 |
| e19b | 磁头越来越近，磁道越来越密，一位占的地方越来越小 | C2 / C5 / C9 | C2（磁头离盘面缩小）；C5 标题（伺服使密度翻两番）；C9（面密度上升） | 已核查（推得：c9 行与 d27–d29 行的合成） | 硬盘 | 2018-09-19 / 2019-09-09 / 2018-06-03 | 2026-12-12 |
| e23 | 2014 年 4 月，有产品做到每平方英寸 1 万亿位 | C9 | 「Areal density reached 1 terabit/square inch in April 2014 when Seagate announced the model 6TB that employed Shingled Magnetic Recording (SMR) technology in a 3.5-inch form factor.」 | 已核查 | 商用硬盘 | 2018-06-03 | 2026-12-07 |
| e24 | 五十多年里，面密度年均增长 41%，和半导体一个量级 | C9 | 「From 2,000 bits/sq. in. in 1957 (IBM RAMAC) to 1 trillion in 2015 (Toshiba), commercial hard disk-drive (HDD) products have increased in areal density at a CAGR of 41%, comparable to that of Moore's Law for semiconductor devices.」（41% 对应的区间是 1957–2015） | 已核查 | 商用硬盘产品 | 2018-06-03 | 2026-12-07 |
| e30 | 软盘的容量停在了 1.44 MB，硬盘还在往上涨 | W3 / P1 | W3 第 41 行（1.44 MB 为最流行规格）；P1（硬盘 44 TB、路线图单碟 10 TB / 整机 100 TB） | 已核查（推得：两来源对照） | 3.5 英寸软盘与硬盘 | 2026-12-04 / 2026-03-03 | 2026-12-07 |
| e31 | 磁带走的是另一条路：每英寸挤进更多字符 | W6 / W23 | W6 第 25 行：「Nine-track tapes have densities of 800, 1600, and 6250 8-bit bytes per inch」；W6 第 54 行（ANSI 标准：800 cpi NRZI、1600 cpi PE、6250 cpi GCR）；W23 第 27 行（128 characters per inch） | 已核查（单位为字符/英寸，见 §6.7） | 磁带 | 2026-09-06 / 2026-11-19 | 2026-12-07 |
| e31b | UNISERVO 每英寸是 128 个字符 | W23 / W4 | W23 第 27 行：「Recording density was 128 characters per inch」；与 W4 的「每条通道 128 位/英寸」相容，见 §6.2 | 已核查 | UNISERVO I | 2026-11-19 / 2026-01-01 | 2026-12-07 |
| e33 | 1964 年，随 System/360 换成 9 条轨道 | W6 / W5 | W6 第 4 行：「introduced with the IBM System/360 in 1964」；W5 第 9 行 | 已核查 | 9 轨 | 2026-09-06 / 2025-07-28 | 2026-12-07 |
| e34 | 密度从每英寸 800 字符，提到 1600，再到 6250 | W6 | 第 25 行：「Nine-track tapes have densities of 800, 1600, and 6250 8-bit bytes per inch」；第 54 行：「ANSI INCITS 40-1993 (R2003) Unrecorded Magnetic Tape for Information Interchange (9-Track, 800 cpi [characters per inch], NRZI; 1600 cpi, PE; and 6250 cpi, GCR)」 | 已核查（单位为字符/英寸，见 §6.7；旁白不再念相位编码、分组编码两个名字） | 9 轨 | 2026-09-06 | 2026-12-07 |
| e38 | 一盘常见的 2400 英尺带，从 22.5 MB 涨到 175 MB | W6 | 第 25 行：「Nine-track tapes have densities of 800, 1600, and 6250 8-bit bytes per inch, giving approximately 22.5MB, 45MB and 175MB respectively on a tape with the usual length of 2,400 feet」 | 已核查（2400 英尺为「usual length」） | 9 轨 | 2026-09-06 | 2026-12-07 |

### 3.7 第 06 章　两道墙：碰撞与热运动（cost，f1–f25、a17–a18、c2–c3）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| f1–f2 | 面密度一路往上涨，前面却立着两道墙；第一道是碰撞：磁头悬在几十纳米高处，盘面在下面飞转 | W11 / W15 | W11 第 53 行（飞行高度几十纳米）；W15 第 8 行；W11 第 52 行（盘片转速 4200–15000 rpm） | 已核查 | 现代硬盘 | 2026-12-04 / 2026-11-21 | 2026-12-07 |
| c2–c3 | 盘面外层盖着一层碳，最外面还有一层润滑层；它们挡得住磁头大多数的意外擦碰 | W15 | 第 8 行：「The topmost layer of the platter is made of a Teflon-like material that acts like a lubricant. Underneath is a layer of sputtered carbon. These two layers protect the magnetic layer (data storage area) from most accidental touches of the read-write head.」 | 已核查 | 硬盘盘片 | 2026-11-21 | 2026-12-07 |
| f4 | 可一粒灰尘、一次震动，就够让磁头撞上盘面 | W15 | 第 10 行：「A tiny particle of dirt or other detritus, excessive shock or vibration (such as accidentally dropping a running drive), can cause a head to bounce against its disk」 | 已核查 | 硬盘 | 2026-11-21 | 2026-12-07 |
| f5 | 撞出来的划痕，会一直划穿到磁性层 | W15 | 第 10 行：「puts enough pressure on the platters from the heads to scratch through to the magnetic storage layer」 | 已核查 | 硬盘 | 2026-11-21 | 2026-12-07 |
| f3 | 这叫磁头碰撞，数据往往救不回来 | W15 | 第 10 行（划伤磁性层、毁掉涂层）；第 18 行 | 已核查 | 硬盘 | 2026-11-21 | 2026-12-07 |
| f6 | 早期可换盘包的机器，密封和过滤都粗糙，碰撞相当常见 | W15 | 第 18 行：「since in many cases, the medium was housed in a removable cartridge or pack and since air filtration was comparatively crude, crashes were fairly frequent and invariably expensive.」 | 已核查 | 早期硬盘 | 2026-11-21 | 2026-12-07 |
| f21 | 磁带的磁头本来就贴着带面，没有这道墙 | W6 / W15 | W6 第 15 行：「the capstan and head assemblies are always in contact with the tape」；W15（碰撞是飞行磁头的事故） | 已核查（推得：由「磁带磁头贴面」与「碰撞发生在飞行磁头」两条合成） | 磁带 vs 硬盘 | 2026-08-19 / 2026-11-21 | 2026-12-07 |
| f7 | 第二道是热。想装得更密，每一位就得更小 | W11 | 第 82 行：「As bit cell size decreases, more data can be put onto a single drive platter.」 | 已核查 | 硬盘 | 2026-12-04 | 2026-12-12 |
| a17 | 磁性层不是一整块，而是许多微小的晶粒 | W8 | 第 40 行：「most magnetic materials are polycrystalline, composed of microscopic crystalline grains. These grains are not the same as domains.」 | 已核查（只取「多晶、由微小晶粒组成」；不再讲晶粒与磁畴的区别） | 通用 | 2026-11-23 | 2026-12-07 |
| a18 | 2013 年一块 3 TB 的硬盘，一位大约占 18 个晶粒 | W11 | 第 82 行：「In 2013, a production desktop 3 TB HDD (with four platters) would have had an areal density of about 500 Gbit/in2 which would have amounted to a bit cell comprising about 18 magnetic grains (11 by 1.6 grains).」 | 已核查（原文是估算口径「would have amounted to」，旁白写「大约」） | 2013 年量产台式机 3 TB 硬盘 | 2026-12-04 | 2026-12-12 |
| f7b–f7c | 位要更小，晶粒就得更小；可晶粒小到几十纳米以下，热运动就可能把方向翻回去 | W11 / W9 | W11 第 82 行：「In order to maintain acceptable signal-to-noise, smaller grains are required; smaller grains may self-reverse (electrothermal instability)」；W9 第 10 行：「possible when their diameter is below 3–50 nm, depending on the materials」 | 已核查 | 记录介质 | 2026-12-04 / 2026-06-20 | 2026-12-12 |
| f8 | 这叫超顺磁：剩磁留不住，一位也就记不住 | W9 / W11 | W9 第 10 行：「Superparamagnetism occurs in nanoparticles which are single-domain… possible when their diameter is below 3–50 nm, depending on the materials」；第 16 行（热涨落导致随机翻转）；W11 第 82 行（superparamagnetic trilemma） | 已核查（「剩磁留不住」回指第 01 章 a8，是对热涨落随机翻转的通俗说法） | 记录介质 | 2026-06-20 / 2026-12-04 | 2026-12-07 |
| f9–f10 | 要稳住，晶粒的磁性就得更强；可磁性越强，越难翻转，磁头又写不动了 | W11 / W20 | W11 第 82 行：「smaller grains may self-reverse… unless their magnetic strength is increased, but known write head materials are unable to generate a strong enough magnetic field sufficient to write the medium」；W20 第 11 行：「to store data reliably for very small bit sizes the magnetic medium must be made of a material with a very high coercivity」 | 已核查 | 硬盘 | 2026-12-04 / 2026-11-25 | 2026-12-12 |
| f11–f11b | 晶粒大小、磁性强弱、磁头写入，三样互相拉扯；2000 年代中期起，面密度越来越难往上涨 | W11 | 第 82 行：「Since the mid-2000s, areal density progress has been challenged by a superparamagnetic trilemma involving grain size, grain magnetic strength and ability of the head to write.」 | 已核查（上一稿 f9 写「磁畴大小」，原文是 grain size，已改为「晶粒大小」） | 硬盘 | 2026-12-04 | 2026-12-07 |
| f12 | 工程上的办法，是绕开这道墙 | 叙事句（承接下面三条技术路线） | — | 不适用 | — | — | — |
| f13 | 2005 年起，磁化方向立了起来，垂直于盘面 | W18 | 第 4 行：「first commercially implemented in 2005」；第 23 行（东芝 1.8 英寸硬盘，2005；希捷 2.5 英寸，2006-01） | 已核查（上一稿写「磁畴立起来」，改为「磁化方向」） | 硬盘 | 2026-11-03 | 2026-12-07 |
| f14 | 这种垂直记录，比原来的纵向记录密度能高三倍以上 | W18 | 第 8 行：「Perpendicular recording can deliver more than three times the storage density of traditional longitudinal recording.」 | 已核查 | 硬盘 | 2026-11-03 | 2026-12-07 |
| f15–f17 | 2013 年起，新磁道像瓦片一样压住旧磁道的一部分，容量再涨约四分之一；代价是写入会牵连相邻磁道 | W19 | 第 9 行：「Seagate started shipping device-managed SMR hard drives in September 2013, stating an increase in overall capacity of about 25% compared to non-shingled storage.」 | 已核查（「写入牵连相邻磁道」是叠瓦式的机制描述，来源见该条目 Shingled magnetic recording 小节） | 硬盘 | 2026-11-08 | 2026-12-07 |
| f18–f19b | 2024 年初，用激光瞬间加热写入点的硬盘开始出货；加热那一刻矫顽力变小，磁头写得动，冷下来方向又稳住 | W11 / W20 / W10 | W11 第 85 行：「HAMR shipped commercially in early 2024 after technical issues delayed its introduction by more than a decade」；W20；W10 第 36 行（磁光记录同样用激光局部加热使矫顽力下降）；W20 第 12 行：「If the temperature of a magnetized object is temporarily raised above its Curie temperature, its coercivity will become much less, until it has cooled down.」 | 已核查 | 硬盘 | 2026-12-04 / 2026-11-25 / 2026-11-24 | 2026-12-12 |
| f20 | 磁带算的是另一笔账 | P2 / W22 | P2（介质寿命可达 30 年）；W22 第 4 行 | 已核查 | 磁带 | 2025-11 / 2026-12-04 | 2026-12-07 |
| f22–f23 | 2015 年，最密的量产磁带每平方英寸 0.84 Gbit；同期的硬盘每平方英寸 1000 Gbit，隔着三个数量级 | W14 | 第 25 行：「LTO-6, the highest-density production tape shipping in 2015, provides an areal density of 0.84 Gbit/in2」；C9（2014 年 4 月硬盘达 1 Tbit/in²） | 已核查（推得：1000 ÷ 0.84 ≈ 1190，约三个数量级） | LTO-6 与硬盘 | 2026-11-17 / 2018-06-03 | 2026-12-07 |
| f24 | 磁带赢在别处：便宜、耐放、按顺序存 | W22 / P2 | W22 第 4 行（备份、归档、数据转移）；第 216 行（离线归档中固态盘在长期稳定性与单位成本上不及 LTO）；P2 | 已核查 | 磁带 | 2026-12-04 / 2025-11 | 2026-12-07 |
| f25 | 墙一道道绕过去，盘片和磁带一直转到了今天 | 叙事句（本章收束；上一稿「机械的年代就此收场」与第 07 章今天的机械硬盘冲突，已删） | — | 不适用 | — | — | — |

### 3.8 第 07 章　今天还剩什么位置（today，g1–g18）

| 句号 | 陈述 | 依据 | 定位 | 核查状态 | 适用范围 | 来源日期 | 核查日期 |
|---|---|---|---|---|---|---|---|
| g1 | 今天，磁还在什么地方？ | 叙事句（提问） | — | 不适用 | — | — | — |
| g2 | 开头那台 44 TB 的硬盘，用的正是激光加热写入 | P1 / W11 | P1（「the industry's only heat-assisted magnetic recording (HAMR)–based storage platform」）；W11 第 85 行；44 TB 见 o3 行 | 已核查 | 同上 | 2026-03-03 / 2026-12-04 | 2026-12-07 |
| g4 | 2026 年 3 月，Seagate 宣布这一代平台开始量产 | P1 | 「SINGAPORE — March 3, 2026 — … announced its next-generation Mozaic™ 4+ platform… is now qualified and in production with two leading hyperscale cloud providers.」 | 已核查（厂商口径） | 同上 | 2026-03-03 | 2026-12-07 |
| g6 | 按他们的路线图，单碟会到 10 TB，整机到 100 TB | P1 | 中文版原句（本轮打开同一链接返回中文版，2026-03-04 北京）：「从目前单碟4TB以上的容量逐步迈向未来单碟10TB，最终实现高达100TB的硬盘容量」 | 已核查（厂商路线图，非承诺） | 同上 | 2026-03-03 | 2026-12-07 |
| g7–g8 | 磁带这边，2025 年推出的 LTO-10，一盘 30 TB 或 40 TB；最高读写速度每秒 400 MB | P2 / W22 | P2 表格：「LTO-10 \| 30 TB / 40 TB \| 75 TB / 100 TB \| 2025」；W22 原始 wikitext 同值；W22 原始 wikitext 表格「Max speed MB/s (uncompressed)」行：LTO-10 = 400（该行的 400 以 colspan=3 同时覆盖 LTO-9）；P2 表格 Launched 2025 | 已核查（2025-11 另有 40 TB 原生盘公告） | LTO-10 | 2025-11 / 2026-12-04 | 2026-12-07 |
| g9 | 它做的是备份、归档和数据转移 | W22 | 第 4 行：「a magnetic tape data storage technology used for backup, data archiving, and data transfer.」 | 已核查 | LTO | 2026-12-04 | 2026-12-07 |
| g12 | 服务器里存下的数据总量，硬盘仍占大头 | W11 | 第 5 行：「HDDs dominate the volume of storage produced (exabytes per year) for servers.」 | 已核查 | 服务器市场 | 2026-12-04 | 2026-12-07 |
| g10–g10b | 论寻道和传输的快慢，硬盘和磁带都比不过固态盘；可论长期封存和每单位容量的价钱，固态盘还比不过磁带 | W22 | 第 216 行：「A key benefit of SSDs is the fast seek times and data transfer rates, easily besting LTO and disk options.」「In the offline archival storage market, SSDs do not yet compete with LTO in terms of long term stability or low cost per unit of data storage.」 | 已核查（上一稿 g10「要在几毫秒里取到数据，那不是磁的活」与 d25「硬盘只要几毫秒」矛盾，改按原文写比较） | LTO、硬盘与固态盘 | 2026-12-04 | 2026-12-12 |
| g11 | 磁在存储上真正留下来的，是容量和耐放 | W22 / P2 / W14 | W22 第 216 行（离线归档中固态盘在长期稳定性与单位成本上不及 LTO）；P2（介质寿命可达 30 年）；W14 第 49 行（硬盘的容量与单位价格一路下降） | 已核查（推得：三处已核查陈述合成） | 磁存储的今天 | 2026-12-04 / 2025-11 / 2026-11-17 | 2026-12-07 |
| g12b | 这份容量，也一路便宜了下来 | 叙事句（引出下面四个历史标价） | — | 不适用 | — | — | — |
| g13 | 1956 年，RAMAC 每月的租金是 3200 美元 | W1 | 第 17 行：「The IBM RAMAC 305 system with 350 disk storage leased for US$3,200 (equivalent to $36,700 in 2025) per month.」 | 已核查 | IBM 305/350 | 2026-09-10 | 2026-12-07 |
| g13b | RAMAC 硬盘要 34500 美元，1 MB 折合 9200 美元 | W14 | 第 49 行：「the first commercial hard drive, IBM's RAMAC in 1957, supplied 3.75 MB for $34,500, or $9,200 per megabyte」 | 已核查 | IBM RAMAC 硬盘的售价与单位价格 | 2026-11-17 | 2026-12-07 |
| g14 | 1989 年，40 MB 的硬盘要 1200 美元 | W14 | 第 49 行：「In 1989, a 40 MB hard drive cost $1200, or $30/MB.」 | 已核查 | 市场均价口径 | 2026-11-17 | 2026-12-07 |
| g15 | 2018 年，4 TB 的硬盘卖 75 美元 | W14 | 第 49 行：「in 2018, 4 Tb drives sold for $75, or 1.9¢/GB」 | 已核查 | 市场均价口径 | 2026-11-17 | 2026-12-07 |
| g17–g18 | 同一位数据，从磁到光，换的是被读出来的方式；不用磁，让光去读这一位 | 叙事句（交给第 2 集的接口，交接在画面上完成，不含可核查的外部事实） | — | 不适用 | — | — | — |

### 3.9 片尾（credits）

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

## 6. 来源冲突与已收窄的表述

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

**处理**：2026-12-12 改稿前，文案只说「这时的 3330」，不写年份；改稿后 e21 写「1971 年出货的 IBM 3330」，与 C9 的「shipped in 1971」一致，「出货」一词把口径说明白，不与维基的 1970 年推出相冲突。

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
| — | 成片审查后的更正 | 待填 |
