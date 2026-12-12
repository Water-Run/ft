# 事实出处

本文件是《128 秒了解内存是怎么工作的，以及它为什么这么快》（`videos/in-seconds/how-ram-works`）唯一的事实来源。所有旁白、字幕、关键帧与图解中的数字、年份、结构与机制均对应到本表中的原始出处或本机实测回显。

取证日期：2026-12-11。

## 环境与版本

| 项 | 版本 / 规格 | 获取与复现方式 |
|---|---|---|
| 实验系统 | Windows（x86-64，本机实测环境，输出已脱敏） | 本地运行 `research/lab/01_*.c`–`03_*.c` |
| 处理器 | Intel Core i7-14650HX（L2 总计 24 MB，L3 共享 30 MB） | `Get-CimInstance Win32_Processor`（2026-12-11） |
| 内存硬件 | DDR5-5600（SMBIOSMemoryType 34），双条（16 GB + 24 GB），单条数据位宽 64 位 | `Get-CimInstance Win32_PhysicalMemory`（2026-12-11） |
| 磁盘介质 | 本地 NVMe 固态硬盘（无缓冲直读 `FILE_FLAG_NO_BUFFERING`） | `03_ram_vs_ssd.c` 创建 128 MB 临时文件于 `build/` 后即删 |
| 编译器 | GCC（MinGW-w64，`gcc -O2 -std=c11`） | 产物编入 `build/*.exe`（不入库） |
| 历史与标准文献 | US Patent 3,387,286（1968）；Ulrich Drepper（2007）；JEDEC JESD79-4 / JESD79-5（2020）；ETH Zürich SAFARI（2024） | 逐篇直接抓取核对原文，见下表链接 |

> 复现实验：在仓库根目录运行 `gcc -O2 -std=c11` 编译 `research/lab/01_mem_layout.c`、`02_latency_hierarchy.c`、`03_ram_vs_ssd.c` 到 `build/` 并执行，再运行 `python videos/in-seconds/how-ram-works/tools/gen_data.py` 重新生成 `src/js/data.js`。`out_01`–`out_03` 已逐字节保存且不含本机用户名、主机名或绝对个人路径。

## 对象与解释路径

**对象**：现代计算机主内存，即 **DRAM（动态随机存取存储器，Dynamic Random-Access Memory）**，以常见的 DDR4 / DDR5 内存条（DIMM）形态安装在主板上。

**整体结构**：一根内存条上排着多颗黑色硅芯片（DRAM 颗粒）；芯片内部按阵列划分成多个存储库（Bank），每个存储库是一张巨大的二维网格（行 × 列）。网格的每一个交叉点是一个 **1T1C 存储单元**：**1 个微型电容 + 1 个当开关的晶体管**（F-04）。

**一次完整操作（以实测的字母 `'A'` = `0x41` = `01000001` 为贯穿例子）**：
1. **怎么存**：电容充了电代表 `1`，空着代表 `0`；字母 `'A'` 占 8 个连续单元（`01000001`），2 个带电、6 个为空（F-01、F-04）。但微型电容会漏电，必须在几十毫秒内反复补电刷新（DDR4 常温 64 ms，DDR5 常温 32 ms），断电后电荷泄光、数据全部清空（F-05、F-06）。
2. **怎么读（三步）**：CPU 给出坐标后，内存不从头翻找，而是把地址拆成**行号 + 列号**直达网格（随机访问）：
   - ① **开行（Activate）**：行译码器给整条横向字线通电，这一整行的晶体管开关同时打开，所有电容把微弱电荷释放到纵向位线上（F-07、F-08）。
   - ② **放大并回写（Sense & Restore）**：读出会泄掉电容原本的电荷（破坏性读取）；底部的感应放大器把极微弱的电压变化放大成清晰的 `0` / `1`，暂存在**行缓存**里，同时立刻把电荷写回电容（F-08、F-09）。
   - ③ **选列并行送出（Column Read）**：按列号直接从行缓存挑出 `'A'` 及相邻字节（`"ABCDEFGH"` 共 8 字节 = 64 位），经 64 位宽数据总线送往 CPU（F-01、F-09、F-11）。
3. **为什么这么快**：
   - ① **纯电信号直达坐标，没有机械等待**：本机实测 DDR5 主内存随机读约 **128.5 ns**（页内约 **52–61 ns**）；同机 NVMe 固态硬盘无缓冲随机读约 **112 µs（112,162 ns）**，慢约 **873 倍**；7200 转机械硬盘仅等盘片转半圈理论下限就有 **4.17 ms（4,166,667 ns）**，加上磁头寻道往往到 10 ms 级，慢数万到近十万倍（F-02、F-03、F-10）。
   - ② **整行齐开 + 宽总线 + 双沿传数（DDR）**：开一次行把整行（1–2 KB/颗粒）缓存在行缓存里，连续读取不用反复开行；64 位并行通路加上时钟上升沿与下降沿都能传数（双倍数据速率），本机 256 MB 顺序读 4 线程实测达 **29.19 GB/s**，平均每 64 字节仅 **2.19 ns**（F-02、F-11、F-12）。
   - ③ **物理边界与分级定位**：比它更快的是 CPU 片内缓存（**SRAM**，每个比特用 6 个晶体管，无需刷新，本机 L1 实测 **1.59 ns**），但面积大、成本极高、只能做几十 KB 到几十 MB；比它更便宜且断电不丢的是 **SSD 闪存**（必须按页读写、按大块擦除）和机械硬盘。DRAM 用「1 晶体管 + 1 电容」换来高密度与纳秒级直达，代价就是**断电即失**（F-05、F-13、F-14）。

**尚未弄清或有意留给其他系列的边界**：虚拟内存页表转换、多级 Bank Group 交错调度、ECC 校验与 Rowhammer 细节，在本集 128 秒入门定位下不展开。

## 逐章事实表

### 开场与全局对照（`open`）

| 编号 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| F-01 | 字母 `'A'` 在内存中占 1 字节（8 比特），ASCII 值为 65（十六进制 `0x41`，二进制 `01000001`），其中 2 个比特为 `1`、6 个为 `0`；连续 8 字节 `"ABCDEFGH"` 共 64 比特（`0x4847464544434241`）；将 `'A'` 就地改为 `'B'`（`0x42` = `01000010`）只翻转 2 比特，相邻字节不变 | 本机实验 `research/lab/01_mem_layout.c` → `out_01_mem_layout.txt`（全部输出行） | ASCII 标准（ISO/IEC 646 / ANSI X3.4，`'A'=65=0x41`） | x86-64 Windows，GCC `-O2 -std=c11`，2026-12-11 | 2026-12-11 已核实 |
| F-02 | 本机同机对比实测：128 MB 缓冲区主内存 64 字节随机读延迟约 **128.54 ns**（`02` 实测页内随机 **51.96–60.90 ns**，全随机 **129.57–149.53 ns**）；同一台电脑上 NVMe 固态硬盘无缓冲随机 4 KB 读取约 **112.16 µs（112,162 ns）**，约为内存的 **873 倍** | 本机实验 `research/lab/03_ram_vs_ssd.c` → `out_03_ram_vs_ssd.txt`；`research/lab/02_latency_hierarchy.c` → `out_02_latency_hierarchy.txt` | 行业典型范围印证：DRAM 随机访问数十至百余纳秒、NVMe SSD 随机读数十至百微秒（见 F-10 学术文献） | Intel i7-14650HX + DDR5-5600 + 本地 NVMe SSD，Windows `FILE_FLAG_NO_BUFFERING`，2026-12-11（局部实测，文案中说明「在这台电脑上实测」或给数量级范围） | 2026-12-11 已核实 |
| F-03 | 7200 转/分钟（7200 RPM）机械硬盘转一整圈需 8.33 ms，仅等待盘片转半圈到达磁头下方的平均旋转延迟就需 **4.17 ms（约 417 万纳秒）**，不含磁头移动寻道时间（加上寻道通常达十毫秒级），比本机内存随机读慢三万倍以上 | 物理公式 $60 / 7200 / 2 = 0.004167\text{ s} = 4.17\text{ ms}$，`research/lab/out_03_ram_vs_ssd.txt` 换算比值 `32415x` | Wikipedia *Hard disk drive performance characteristics*（引用 Seagate 7200 RPM 规格表，平均旋转延迟 4.17 ms）：https://en.wikipedia.org/wiki/Hard_disk_drive_performance_characteristics | 7200 RPM 机械硬盘通用物理下限，2026-12-11 | 2026-12-11 已核实 |

### 怎么存：1 晶体管 + 1 电容与动态刷新（`store`）

| 编号 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| F-04 | 现代 DRAM 的单个存储单元由 **1 个晶体管（场效应管）+ 1 个微型电容**组成（1T1C）：电容充电为 `1`、不充电为 `0`，晶体管接在字线与位线之间充当开关。该设计由 IBM 研究员 **Robert H. Dennard** 发明，美国专利 **US 3,387,286**（《Field-effect transistor memory》），1967 年 7 月 14 日申请，**1968 年 6 月 4 日**获批 | Google Patents 原文 https://patents.google.com/patent/US3387286A/en （Filing date 1967-07-14，Publication date 1968-06-04，摘要："the gate electrode of the transistor is connected to the word line... Information is stored by charging the capacitor through the transistor"） | Computer History Museum *Silicon Engine*（引用 US Patent 3,387,286 申请与授权日期及 1T DRAM 里程碑）：https://www.computerhistory.org/siliconengine/mos-dynamic-ram-competes-with-magnetic-core-memory-on-price/ ；另见 Ulrich Drepper（2007）§2.1.2 https://lwn.net/Articles/250967/ | 历史专利与现代 1T1C DRAM 通用原理，2026-12-11 | 2026-12-11 已核实 |
| F-05 | 芯片上的微型电容容量极小（飞法 fF 级，仅存几万个电子），电荷会自然泄漏；因此内存控制器必须周期性给每一行重新补电——这就是 **DRAM（动态随机存取存储器）**中「动态（Dynamic）」的由来，也是断电后内存数据立即丢失的物理原因 | Ulrich Drepper, *What Every Programmer Should Know About Memory* (2007), Part 1 §2.1.2（"capacity to the capacitor must be low (in the femto-farad range or lower)... holds a few 10's of thousands of electrons... must be constantly refreshed"）：https://lwn.net/Articles/250967/ | ETH Zürich SAFARI 论文 *CoMeT*（arXiv:2402.18769v1, §2.1 DRAM Organization and Operation："DRAM cells are inherently leaky and lose their charge over time... memory controller periodically refreshes each row"）：https://arxiv.org/html/2402.18769v1 | 通用 1T1C DRAM 物理特性，2026-12-11 | 2026-12-11 已核实 |
| F-06 | JEDEC 规范规定，常温（≤ 85°C）下每一行必须在刷新窗口（$t_{REFW}$）内至少刷新一次：**DDR4 为 64 毫秒**（JESD79-4），**DDR5 为 32 毫秒**（JESD79-5；高温 >85°C 时减半至 16 毫秒） | ETH Zürich SAFARI 论文（arXiv:2402.18769v1, §2.1 脚注 3，引用 JEDEC JESD79-4C [125] 与 JESD79-5 [124]："Refresh window is 64 ms and 32 ms in DDR4 and DDR5, respectively"）：https://arxiv.org/html/2402.18769v1 | Wikipedia *DDR5 SDRAM*（引用 JEDEC JESD79-5 2020 年 7 月标准：≤ 85°C 为 32 ms，85–95°C 为 16 ms）：https://en.wikipedia.org/wiki/DDR5_SDRAM ；另见 Drepper（2007）§2.1.2 印证 DDR 时代 64 ms 刷新窗口 | DDR4（JESD79-4）与 DDR5（JESD79-5，2020），2026-12-11 | 2026-12-11 已核实 |

### 怎么读：行列网格、破坏性读取与行缓存（`read`）

| 编号 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| F-07 | DRAM 内部将存储单元排成**行 × 列**的二维矩阵，访问时先送出行地址（Row / RAS）选中一整行，再送出列地址（Column / CAS）选出目标列，无需像磁带那样从头顺序遍历——这就是「随机存取（Random Access）」的含义 | Ulrich Drepper（2007）§2.2（"through the row address selection (RAS) demultiplexer select the address lines of a whole row of cells... Based on the address lines... column address selection (CAS) multiplexer"）：https://lwn.net/Articles/250967/ | ETH Zürich SAFARI（arXiv:2402.18769v1, §2.1："sends an ACT command to activate a DRAM row, which asserts the corresponding wordline and loads the row data into the row buffer. Then... RD/WR commands"）：https://arxiv.org/html/2402.18769v1 | 现代 SDRAM / DDR 通用二维阵列寻址，2026-12-11 | 2026-12-11 已核实 |
| F-08 | **开行与破坏性读取**：给目标行的字线（Wordline）通电后，整行晶体管同时导通，电容里的电荷经位线（Bitline）放出；读取行为会耗散电容中原本的电荷，因此读一次就会破坏原状态，必须由电路立刻写回 | US Patent 3,387,286 摘要（"information is read out by discharging the capacitor through the transistor"）：https://patents.google.com/patent/US3387286A/en | Ulrich Drepper（2007）§2.1.2（"reading a cell depletes the capacitor charge" / sense amplifier 判别与电容充放电）；Wikipedia *Dynamic random-access memory* 对比 1T1C 破坏性读与 3T1C 非破坏性读：https://en.wikipedia.org/wiki/Dynamic_random-access_memory | 1T1C DRAM 通用原理，2026-12-11 | 2026-12-11 已核实 |
| F-09 | **感应放大器与行缓存（Row Buffer）**：位线底部的感应放大器（一对交叉耦合反相器）把电容放出的极微弱电压变化拉满成清晰的 `1` 或 `0`，一方面将电荷**自动回写**进电容，另一方面把这一整行数据（每颗 DDR5 x8/x16 芯片 1 KB–2 KB）锁存在**行缓存**中；如果下一笔访问落在同一行（Row Hit），可以直接从行缓存读取，无需重新开行 | ETH Zürich SAFARI（arXiv:2402.18769v1, §2.1："loads the row data into the row buffer... Subsequent accesses to the same row cause a row hit. To access a different row, the memory controller must first close the bank by issuing a PRE command"）：https://arxiv.org/html/2402.18769v1 | Ulrich Drepper（2007）§2.1.2（"The data line must be connected to a sense amplifier which can distinguish between a stored 0 or 1"）；Wikipedia *Dynamic random-access memory* Sense amplifier 一节（"a pair of cross-connected inverters... positive feedback"）：https://en.wikipedia.org/wiki/Dynamic_random-access_memory | DDR4 / DDR5 SDRAM，2026-12-11 | 2026-12-11 已核实 |

### 为什么这么快，以及它的边界（`fast`）

| 编号 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| F-10 | **纯电直达 vs 硬盘瓶颈**：机械硬盘受限于磁头寻道与盘片旋转（毫秒级，4.17 ms 仅半圈下限）；SSD 闪存虽无机械部件，但基于浮栅/电荷陷阱隧穿，按页（通常 4–16 KB）读写、修改旧数据须按大块（数 MB）擦除（微秒级读、毫秒级擦）。DRAM 允许直接按字节/缓存行就地改写，延迟停留在几十到百余纳秒 | 本机实验 `research/lab/out_01_mem_layout.txt`（就地改 2 比特）+ `out_03_ram_vs_ssd.txt`（128.54 ns vs 112.16 µs = 873×） | Wikipedia *Flash memory*（"Erased in sectors or blocks (typically 4 KB to 4 MB); read/written at the page/byte level... Fowler-Nordheim tunneling"）：https://en.wikipedia.org/wiki/Flash_memory ；以及 F-03 机械硬盘数据 | 现代 DRAM、NVMe 3D NAND SSD 与 7200 RPM HDD，2026-12-11 | 2026-12-11 已核实 |
| F-11 | **宽并行通道 + 双倍数据速率（DDR）**：一根标准桌面内存条（DDR4/DDR5 UDIMM）对外提供 **64 位（8 字节）数据位宽**（DDR5 拆成两条独立 32 位子通道并行，单次 BL16 突发恰为 64 字节 = 1 条 CPU 缓存行）；且 **DDR（Double Data Rate）** 在时钟信号的**上升沿和下降沿**各传一次数据，速率翻倍 | Ulrich Drepper（2007）§2.2.4（"the DDR1 chip transports data on the rising and falling edge. This is sometimes called a 'double-pumped' bus"）：https://lwn.net/Articles/250967/ | Wikipedia *DDR5 SDRAM*（引用 JEDEC JESD79-5：288 针 DIMM、两条独立 32 位子通道、双沿传输、BL16）：https://en.wikipedia.org/wiki/DDR5_SDRAM ；本机 `Win32_PhysicalMemory` 实测 `DataWidth = 64`、DDR5-5600 | DDR4 / DDR5 标准，2026-12-11 | 2026-12-11 已核实 |
| F-12 | **整行缓存在手 + 宽通路带来的吞吐差距**：本机 256 MB 内存缓冲区实测，页内随机读延迟 **60.90 ns**，跨页全随机 **149.53 ns**；而 4 线程顺序连续读实测达 **29.19 GB/s**（平均每 64 字节缓存行仅 **2.19 ns**） | 本机实验 `research/lab/02_latency_hierarchy.c` → `out_02_latency_hierarchy.txt` | 与行缓存命中（Row Hit，F-09）及 64 位宽突发传输（F-11）的架构原理一致 | Intel i7-14650HX + DDR5-5600（256 MB 实测），2026-12-11 | 2026-12-11 已核实 |
| F-13 | **存储金字塔中的位置（SRAM vs DRAM vs SSD）**：CPU 内部各级缓存采用 **SRAM（静态内存）**，每 1 比特需要 **6 个晶体管**，不需要刷新、速度极快（本机 L1 实测 **1.59 ns**，L2 **8.45 ns**，L3 4 MB **9.78 ns**），但芯片面积与成本极高，只能做到几十 KB 到几十 MB；DRAM 用 1 晶体管 + 1 电容换来十倍以上的密度，撑起几十 GB 的高速工作台，代价是断电丢失 | Ulrich Drepper（2007）§2.1.1（"one cell requires six transistors... maintaining the state of the cell requires constant power. the cell state is available for reading almost immediately"）：https://lwn.net/Articles/250967/ | 本机实验 `research/lab/out_02_latency_hierarchy.txt`（L1 1.59 ns、L2 8.45 ns、L3 9.78 ns、DRAM 51.96–149.53 ns）与 `Win32_Processor`（L3 = 30 MB vs 内存 40 GB） | x86-64 桌面/笔记本通用存储层级，2026-12-11 | 2026-12-11 已核实 |
| F-14 | 标准桌面 DDR4 / DDR5 内存条（UDIMM）物理尺寸为 **133.35 mm × 31.25 mm**，底部有 **288 根**镀金接触引脚（金手指）与防呆缺口 | Wikipedia *DIMM*（引用 JEDEC 标准："133.35 mm (5.25 in)... DDR4 31.25 mm... DDR5 31.25 mm... 288-pin: DDR4 SDRAM and DDR5 SDRAM"）：https://en.wikipedia.org/wiki/DIMM | Wikipedia *DDR5 SDRAM*（"288-pin dual in-line memory modules"）：https://en.wikipedia.org/wiki/DDR5_SDRAM | JEDEC DDR4 / DDR5 UDIMM 标准，2026-12-11 | 2026-12-11 已核实 |

## 取证中发现、没有进入成片的事实

- **DDR5 On-Die ECC 与 PMIC**：DDR5 将电源管理芯片（PMIC）从主板移至内存条上，并在芯片内部引入 On-Die ECC 纠错。本片为 128 秒入门速通，不展开电源管理与纠错码细节。
- **DDR5 刷新细化（Same-Bank Refresh / RFM）与 Rowhammer**：高频激活同一行可能干扰相邻行电荷（Rowhammer），DDR5 引入了同 Bank 刷新（REFsb）与刷新管理（RFM）；属安全与进阶主题，留给专门的进阶选题。
- **TLB 页表遍历对随机延迟的放大**：本机 `02_latency_hierarchy.c` 实测可见，4 MB 以上纯随机 64B 跳转因突破 4 KB 页的 TLB 覆盖范围，延迟从约 10 ns 陡增至 127 ns；为控制入门认知负担，本片不讲虚拟内存与页表，只用真实测得的 L1 / L2 / L3 / 主内存 / SSD 量级说明内存的物理位置与快的原因。

## 复核

- **复核日期**：2026-12-12
- **复核范围**：对照终版中文脚本（v2 `daa8cf6e`）、`src/js/data.js`、全片 6 场源码、`src/cover.html` 及最终 1080p60 成片 9 帧抽查与双封面，逐项核对全部数字、年份、单位、硬件规格与出处。
- **依据与结论**：
  - 本机实测数字（`128.54 ns` / 约 `129 纳秒`、`112,162 ns` / `11.2 万纳秒`、慢 `873` 倍、`29.19 GB/s` / 单线程 `13.46 GB/s`、`1.59 ns` / 约 `1.6 纳秒`、`'A'`=`01000001`、就地改 `'B'` 翻 2 比特）均与 `research/lab/out_01`–`out_03` 一致，且旁白与画面均标明「这台电脑实测 / 本机实测」（F32）。
  - 行业与一手文献事实（US 3,387,286 1968 年、7200 转机械硬盘半圈下限 4.17 ms / 4,166,667 纳秒、DDR4 64 ms / DDR5 32 ms 刷新窗口、整行 1–2 KB、64 位宽总线与 DDR 时钟上下沿、6T SRAM vs 1T1C DRAM、JEDEC 288 针 UDIMM）均与本表 F-01 至 F-14 一致，无「待核实」条目，无外部未取证数字混入。
  - 全目录文本扫描确认无本机用户名、个人绝对路径或敏感信息。结论：**全部通过**。
