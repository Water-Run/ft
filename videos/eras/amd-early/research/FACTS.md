# AMD Go!——Athlon，AMD 的恐龙年代 · 事实与来源

## 三部曲第一期 · 第四稿

2026-12-12，策划明确三期连续。第四稿只讲初代 Athlon 与速龙、皓龙、羿龙，到 2009 年三核羿龙及其后等待换代的阶段。尾声只留两枚字母 FX 作切点，依据 2011 年 AMD 发布稿。以下第三稿资料中 g 和 z 的历史分别转到第二、三期，各自已将出处收录到本期事实表。旧稿索引为复核保留，绝非另两期的唯一来源。Go! 是这次拟定的英文片头题签，不是史料中的广告语。

| 第四稿 | 交叉复核位置 |
|---|---|
| o、a | 下表早期卡匣、板厂、征名、AMD 与英特尔 1 GHz 公告 |
| b、c | XP 加号、巴顿报价、三台电脑飞越场景（PCSTATS 表默认奔腾 4 3.2C 为 247.74 帧）、两家都能使用的 64 位 Windows |
| d、e | 2005 年咖啡馆、2006 年初千美元旗舰、戴尔转向和酷睿 2。E6600 与 FX-60 同表总分 87.3 / 76.0，差约 15%，详见 lab/computerbase.txt |
| f、尾声 | 2007 年底两家四核做法，2009 年 720 测试的先后顺序，最后讨论旗舰 FX 的去向 |

取证、核对日期均为 2026-12-12。第三稿从 1999 年第一代 Athlon 写到 2017 年锐龙开售。主线是 AMD 与英特尔在桌面电脑上的竞争，服务器用于解释 AMD64 的来历和戴尔的选择。表中日期是原文日期。片名借用当年对“速龙”二字的解释。

## 对象与解释路径

从初代 Athlon 另用主板接口，到 AMD64 成为两家都能运行的系统的架构名。硬件插槽的电气兼容与软件指令的兼容各自核查，两者在不同层次，不用一种兼容替另一种作证。看一台机器先要选能配套的板，再看能跑的程序、任务的实际用时，最后看软件如何标明对应的处理器。三次秋叶原见闻是当时的现场记录，不能用排队人数推市占率。第一、二稿的证据保留供复查。

## 取证环境

Windows、Python 3.14、requests。读原文、年报、规格表、当时的评测与原始照片，未拿实机复跑。网页源文件仅缓存在 `_src/`。[取数脚本](lab/01_records.py) 提取价格和成绩的原始字段，保存[回显](lab/out_01_records.json)，[画面数据脚本](../tools/gen_data.py) 复算合计和差值并生成 [data.js](../src/js/data.js)。下文“核过”只确认引用范围。特定表格、个人发言和一次样品的实测属于具名原始记录，核过正文、表格和摘录，另找独立资料交叉核对产品与现象，不把转载或重算算作第二次实测。没有独立复测的单次数字只归于原文。

## 第三稿补证 · 2026-12-12

| 时间、段落 | 原文、定位及复核范围 |
|---|---|
| o · 1999 年 8 月 17 日东京零点 | [PC Watch 8 月 17 日现场报道](https://pc.watch.impress.co.jp/docs/article/990817/athlon.htm) 首三段、[AKIBA PC Hotline! 8 月 21 日周报](https://akiba-pc.watch.impress.co.jp/hotline/990821/athlon.html) 开卖段。TWO-TOP 在秋叶原的店开门前 3 人排队，到一点约 10 人购买。两篇属同一出版集团，摘要数字与原始页面脚本复算一致。卷帘门、仅店员倒数五秒和有人因整机不能即取改买散件打算熬夜装机，均明确归于当夜记者，不能说实际装完或把买家和排队三人逐一对应。8 月 17 日为日本正规渠道，不是全球第一次出货。[8 月 13 日走访](https://akiba-pc.watch.impress.co.jp/hotline/990813/athlon.html) 首段已见进口散片。 |
| o · 黑壳上的字 | 8 月 21 日报道“7th GENERATION PROCESSOR”段，引日本 AMD 说明生产与产品定名时间有差。街上当批很多 500–600 MHz 货只标第七代。[Maddmaxstar 的早期实物](https://commons.wikimedia.org/wiki/File:Argonathlon.jpg) 正面、上沿均可读，与 [AMD #9980，1999-06-23](https://cpushack.com/CIC/announce/1999/k7.600.html) 的开头、命名说明和 [1999 年度报告](https://ir.amd.com/financial-information/sec-filings/content/0001012870-00-001494/10-K405.txt) 检索 “initial shipments of AMD Athlon” 互核。AMD 六月已宣布向电脑厂出货，代号 K7，产品名 Athlon。未声称店里每颗都没字，更不能说外壳没有 AMD 商标。 |
| a · 为什么少有配套主板 | [AMD 1997 年 8 月季报](https://ir.amd.com/financial-information/sec-filings/content/0001012870-97-001536/10-Q.txt) 和 [1998 年 4 月招股材料](https://ir.amd.com/financial-information/sec-filings/content/0001012870-98-001099/424B5.txt) 的 Socket 7 段，K6 使用早期奔腾所用规格，奔腾 II 换 Slot 1，K6 不兼容。新一代 Athlon 继续支持 x86 指令体系，采用自己的 Slot A，信号与 Slot 1 不同。[8 月 13 日](https://akiba-pc.watch.impress.co.jp/hotline/990813/athlon.html) 由 K7 讲到 MS-6167，[历代配套板照片与上柜次序](https://akiba-pc.watch.impress.co.jp/docs/wakiba/find/1053365.html) 另核，初期在这条街只有微星一款，9 月厂商增加。年报列出配套芯片组、主板供应的重要性。相同插座规格不担保任一旧板能用。 |
| a、b · 千兆赫与加号 | 下表 2000 年命名、3 月 6 日 AMD 公告与 [英特尔 3 月 8 日奔腾 III 发布稿](https://www.intel.com/pressroom/archive/releases/2000/sp030800.htm) 首段，比较公告日期差两天。2001 年 [8 月 27 日发布的 2 GHz 奔腾 4](https://www.intel.com/pressroom/archive/releases/2001/20010827comp.htm) 与 10 月速龙 XP 见下表，1800+ 主频约 1.53 GHz。XP 2500+ 的价钱、功用及当时的比较只用 2003 年 8 月的装机提案。入门 Duron 的俗称、Sempron 在 2004 年已见市面，见下。 |
| c · 2003 年，AMD64 从服务器到家用机 | [AMD 2003 年 4 月报告，Opteron 段](https://ir.amd.com/financial-information/sec-filings/content/0001012870-03-001936/dex991.htm)、[中关村在线回顾](https://server.zol.com.cn/132/1324252.html) 和 2003 年年报。四月服务器和工作站 Opteron，九月 Athlon 64。中文皓龙是后定的，见 [2004 年 4 月 22 日 ChinaByte 报道](https://tech.sina.com.cn/h/n/2004-04-22/1817353447.shtml)。[秋叶原 2003 年 9 月盒装实物报道](https://akiba-pc.watch.impress.co.jp/docs/column/past/1351047.html) 核对速龙 64 3200+ 的盒面另有 2000 MHz 字样。指令、内存读写和游戏实测见下表。[ComputerBase 2003 游戏分项](https://www.computerbase.de/artikel/prozessoren/athlon-64-fx-51-und-athlon-64-3200-plus-test.235/seite-56) Spiele-Rating 中 3200+ 的速龙 64 领先表内 3.20 GHz 奔腾 4。只限这轮平台及项目。 |
| c、f · Windows 和两家的处理器 | [英特尔 2005 年 2 月 21 日](https://www.intel.com/pressroom/archive/releases/2005/20050221comp.htm) 第 2 段，已有支持 EM64T 的奔腾 4。[微软 2005 年 4 月 25 日](https://news.microsoft.com/source/2005/04/25/microsoft-raises-the-speed-limit-with-the-availability-of-64-bit-editions-of-windows-server-2003-and-windows-xp-professional/) 公布 Windows XP Professional x64 Edition，文中列出 AMD 和英特尔的适用处理器；[微软 x64 说明](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/x64-architecture) 首两段，现有 x86 上增加 64 位模式，AMD64 与 Intel 64 的指令集高度相近。用同一版系统不代表所有处理器、驱动与程序无条件互通。 |
| d · 2005 年 6 月 18 日的演示 | [ITmedia 6 月 20 日](https://www.itmedia.co.jp/pcupdate/articles/0506/20/news064.html) 第一站和 Shade 8 段、[ASCII.jp 6 月 19 日现场照片说明](https://ascii.jp/elem/000/000/348/348452/2/) 前四组。日本 AMD 在秋叶原 Linux Cafe 内举行 X2 活动，中午开始、人一直到入口、后排看不见演示机。并排放单核 4000+ 和双核 4800+，均 2.40 GHz。按现场报道，在适用多线程的渲染和编码项目上双核接近两倍，非普遍倍数。[HotHardware 5 月 9 日独立测试](https://hothardware.com/reviews/amd-athlon-64-x2-4800-dualcore?page=7) 另核同频两款及不同任务效果。 |
| d · 2006 年 7 月至 8 月 | [英特尔 3 月介绍 Core 设计](https://www.intel.com/pressroom/archive/releases/2006/20060307corp.htm) Wide Dynamic Execution 段，提升每个周期可处理的指令数。[ComputerBase 7 月 22 日评测第 19 页](https://www.computerbase.de/artikel/prozessoren/intel-core-2-duo-e6700-und-e6600-test.592/seite-19) 办公、游戏、多媒体、渲染等权总分 E6600 87.3、FX-60 76.0；[结论](https://www.computerbase.de/artikel/prozessoren/intel-core-2-duo-e6700-und-e6600-test.592/seite-20) 约领先 15%，FX-62 未参测。时间和降价据二稿补证。8 月 4 日晚至 5 日 [AKIBA PC Hotline! 现场](https://akiba-pc.watch.impress.co.jp/hotline/20060805/etc_core2midnight.html) TSUKUMO eX. 一段，七点左右开始排队、十点结账、零点交货。与 [ASCII.jp 图报](https://ascii.jp/elem/000/000/354/354753/) 相核，英特尔活动倒数，礼花及 E6600 售罄。与 1999 年不是同一家店，不以人头直接判胜负。 |
| e · 2007 至 2011 年 | [AMD 2007 年度报告](https://ir.amd.com/financial-information/sec-filings/content/0001193125-08-038588/d10k.htm) Desktop Microprocessors 与 [2007 年 12 月同期报道](https://tech.sina.com.cn/h/2007-12-14/0615520716.shtml) 头两段。2007 年 11 月羿龙进入高性能桌面市场，一片硅上四核。2009 年羿龙二代 X3 的具体样品与 2011 年 FX 换代见下表。2011 年中关村报价，三种旧中文名产品仍在售。 |
| c、f · AMD64 的名字 | [微软社区，2012-12-31 的原问题](https://learn.microsoft.com/en-us/answers/questions/2600077/why-are-there-amd64-files-on-an-intel-machine-c-wi)，用户在酷睿 i7 机器的 WinSxS 目录看到了 amd64 字样，不采用跟帖的授权说法。[微软工程师 Raymond Chen 2022-08-31 首段](https://devblogs.microsoft.com/oldnewthing/20220831-00/?p=107077) 说明 x86-64 也叫 amd64，因为由 AMD 发明；[Windows 驱动文档](https://learn.microsoft.com/en-gb/windows-hardware/drivers/debugger/the-x64-processor) Note 及 [微软 .NET 架构枚举](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.processorarchitecture?view=net-10.0) 的 Amd64 项互核。它是软件面向的架构标记。 |

新版的现场数据摘录见 [out_01_records.json](lab/out_01_records.json) 的 akiba 项，原始日文可按链接和段落复核。保留历史实物来源，新闻照片仅用于查证，未复制进审片页。正文按 o（1999 零点）、a（主板到 1 GHz）、b（XP）、c（AMD64）、d（双核和戴尔）、e（酷睿 2）、f（羿龙）、g（农机）、z（锐龙）查下列证据。

### 同期英特尔、速龙高峰、农机衰落与锐龙开售

本组与上表同日核查。各项性能比较只限相同评测中列出的设备和程序，不把不同年份的绝对分值放到一条轴上。美元为发布时的相应口径，不代替国内零售价。

| 时期 | 依据与边界 |
|---|---|
| 2006 年初，速龙旗舰 | [GameSpot 1 月报道](https://www.gamespot.com/articles/amd-rolls-out-athlon-64-fx-60/1100-6142172/) 最后两段、[Legit Reviews 评测总结](https://www.legitreviews.com/amd-athlon-64-fx-60-processor-review_289/13) 和 [Ars Technica 发布报道](https://arstechnica.com/uncategorized/2006/01/5939-2/)。Athlon 64 FX-60 千颗批价每颗 1031 美元，GameSpot 的 Quake 4 开多核时比英特尔当时的旗舰 Pentium Extreme Edition 955 快 5%；Legit Reviews 的大多数项目也领先，不包括所有编码项目。[ComputerBase 回看同一时期的实测](https://www.computerbase.de/news/prozessoren/athlon-64-fx-60-pentium-ee-955-test-rueckblick.75200/) 核对两款都是双核，主频分别为 2.6、3.46 GHz。Athlon 64 FX-60 与五年后的 AMD FX 分开。 |
| 2006 年 5 月，戴尔 | [The Register 5 月 18 日](https://www.theregister.com/off-prem/2006/05/18/dell-hooks-up-with-amd/737872) 开头与 [Ars Technica 8 月 18 日](https://arstechnica.com/uncategorized/2006/08/7538/) 开头互核。此前多年只用英特尔处理器的戴尔 5 月宣布将在服务器采用 Opteron，8 月宣布台式机也会用 Athlon。只说宣布和选择，不能把公告当出货。 |
| 2006 年 7 月，价格与性能 | [ComputerBase 同一轮测试价格表](https://www.computerbase.de/artikel/prozessoren/intel-core-2-duo-e6700-und-e6600-test.592/seite-20) 报 E6600 千颗档单价 316 美元。与上半年速龙 FX-60 的上市批价对照，两个上市时点相隔半年，非同日报价。性能比较据同评测 19、20 页。 |
| 2007 年，四核两种做法 | [Geekbench 2007-12-15 开头和总分](https://www.geekbench.com/blog/2007/12/quad-core-performance-december-2007/)，酷睿 2 四核 Q6600 在同一封装中用两片双核，羿龙 9600 四个核心同片。对比 [Tom’s Hardware 2007-11-19](https://www.tomshardware.com/reviews/spider-weaves-web,1728-22.html) 同两款产品，后者一套测试羿龙落后，前者 Geekbench 2 两套系统的合计分数很接近，羿龙略高。只说没能靠四核做在一起取得稳定领先。 |
| 2014、2016 年的英特尔旗舰 | 英特尔产品档案 [i7-5960X](https://www.intel.com/content/www/us/en/products/sku/82930/intel-core-i75960x-processor-extreme-edition-20m-cache-up-to-3-50-ghz/specifications.html) 与 [i7-6950X](https://www.intel.com/content/www/us/en/products/sku/94456/intel-core-i76950x-processor-extreme-edition-25m-cache-up-to-3-50-ghz/specifications.html) 的 Launch Date、Total Cores，分别是 2014 年三季度八核、2016 年二季度十核。2016 年 [Tom’s Hardware 规格表](https://www.tomshardware.com/reviews/intel-core-i7-broadwell-e-6950x-6900k-6850k-6800k,4587.html) 与 [TechSpot 价格表](https://www.techspot.com/review/1187-intel-core-i7-6950x-broadwell-e/) 同列 6950X 的 1723 美元。十核是 6950X，八核 6900K 才是下一场和锐龙比较的型号，二者别混。X4 845 是入门产品，只交代新设计各自用在何处，不与高端 i7 横比性价比。 |
| 2011 年，推土机的取舍 | [AMD FX 系列数据表 49686，处理器特征与浮点单元](https://www.amd.com/content/dam/amd/en/documents/archived-tech-docs/datasheets/49686_15h_Mod_00h-0Fh_FX-Series_PDS.pdf#page=3)、[Tom’s Hardware 单元图解](https://www.tomshardware.com/reviews/fx-8150-zambezi-bulldozer-990fx,3043-4.html)、[Ars Technica 2011 年 10 月分析](https://arstechnica.com/gadgets/2011/10/can-amd-survive-bulldozers-disappointing-debut/) 的模块和性能段。FX-8150 按 AMD 标法为八核，四个模块各有两套整数核心，前端取指、解码及浮点资源共享。希望兼顾频率和并行吞吐。相比上代，单线程能用的部分资源减少，流水线加长，缓存等待也有变化。不可将差距只归结于共享或武断改称四核。 |
| 2011 年，同一幅渲染题 | [ComputerBase 第 29 页 Cinebench R11.5 CPU-Test](https://www.computerbase.de/artikel/prozessoren/amd-bulldozer-test.1581/seite-29) 取原厂支持加速的正常设置，i7-2600K 四核八线程 6.89，FX-8150 四模块八线程 6.03，羿龙 II X6 1100T 六核，990FX 平台 5.90。分高为好。[Legit Reviews 第 11 页](https://www.legitreviews.com/amd-fx-8150-processor-review-bulldozer-arrives_1741/11) 和上项 Ars 的 Cinebench 段另核，全部核心参与时新 FX 略过旧羿龙，低于 i7，同轮单线程低于旧羿龙。其他任务不作一概而论。[TechSpot 首发测试末页](https://www.techspot.com/review/452-amd-bulldozer-fx-cpus/page13.html) 也有 Excel 等优势项目。 |
| 2012 到 2016 年，农机后续 | [TechSpot 2012 年 10 月 FX-8350 实测结论](https://www.techspot.com/review/586-amd-fx-8350-fx-6300/page8.html)，打桩机与同价位的酷睿 i5-3470 在各类别胜负不同，应用组有优势，游戏组略落后。[AMD 2014 年年报 Desktop](https://ir.amd.com/financial-information/sec-filings/content/0001193125-15-054362/d871455d10k.htm) 与 [Kaveri 架构介绍](https://www.techspot.com/news/54657-amd-details-kaveri-apu-will-launch-on-january-14th.html) 对应 2014 年压路机的 A 系列，处理器里有图形核心。[AMD 2016-02-02 公告及建议价表](https://ir.amd.com/news-events/press-releases/detail/664/amd-offers-new-thermal-solutions-and-processors-for-reliable-near-silent-performance) 确认挖掘机架构第一款桌面处理器是速龙 X4 845，建议价 69.99 美元。FX-8370 仍列在同张表上。 |
| 衰落的范围 | [Ars 2017-03-02 回顾](https://arstechnica.com/gadgets/2017/03/amds-moment-of-zen-finally-an-architecture-that-can-compete/) “AMD did iterate”起三段，打桩机之后，压路机、挖掘机继续改进，未用于高端桌面旗舰；同文列英特尔八核 i7-6900K 约 1049 美元。[中文回顾](https://www.ithome.com/0/526/917.htm) 核对四个中文代号与当年玩家的机械绰号，桌面挖掘机按厂商公告限定到 2016。沿用策划的“农机”统称，未采用绰号起源传说。衰落指高端桌面争夺，避免写成 AMD 不再卖 CPU。 |
| 2017 年开春 | [AMD 预告表](https://ir.amd.com/news-events/press-releases/detail/750/innovation-and-competition-return-to-high-performance-pcs-march-2nd-with-worldwide-amd-ryzen-7-availability)、[3 月 2 日全球发售](https://ir.amd.com/news-events/press-releases/detail/753/amd-ryzentm-7-desktop-processors-featuring-record-breaking-overclocking-performance-available-worldwide-today)，Zen、锐龙 7 1800X 八核、正式建议价 499 美元。[AMD 中文架构页](https://www.amd.com/zh-cn/technologies/zen-core.html) 和 [IT 之家 2017 年报道](https://www.ithome.com/0/294/275.htm) 核对中文名。上项 Ars “Bigger, beefier cores” 说明 Zen 每核各自配浮点执行资源。[PC Perspective 第 3 页](https://pcper.com/2017/03/the-amd-ryzen-7-1800x-review-now-and-zen/3/) 将两款八核统一在 3.5 GHz，Cinebench R15 单线程 i7-6900K 领先约 8%，多线程 1800X 领先约 1.5%，不是默认频率对决。另见 [TechSpot 价格及配置](https://www.techspot.com/review/1345-amd-ryzen-7-1800x-1700x/)。 |
| 2017 年 3 月 3 日，东京零点 | [AKIBA PC Hotline! 现场及照片](https://akiba-pc.watch.impress.co.jp/docs/news/news/1047509.html) 与 [ASCII.jp 同夜报道](https://ascii.jp/elem/000/001/445/1445576/) 互核。白天下雨、晚上雨停、三家店约三百人到场。店头倒数，AM4 主板比处理器更难买。ASCII 记录五厂共 16 款板，少数例外、其余大都售罄；TSUKUMO eX. 有人只买走 CPU。人数口径不同于 1999 年单店开门前的排队人数，不作倍数比较，不推测顾客身份或当晚装机结果。 |

## 第二稿补证 · 2026-12-12

| 句段 | 依据及核查结论 |
|---|---|
| o、b、f，八月的帖子 | [中关村在线，2003-08-07，首楼及回帖原文](https://news.zol.com.cn/2003/0807/67382.shtml)。标题、报价注释、个人简介与同一署名的回帖交叉读。写单者自述 23 岁，学电脑三年多，把理想的配置称作“梦幻情人”。价格来自中关村在线和《电脑报》。他自述用 XP 1800+，也说若很有钱可能选英特尔。全文是配机提案，不能写成他花了钱。三星显示器 1480 元，80 G 希捷硬盘 740 元。作者自述若买 2.4 GHz 奔腾 4，花的钱快抵一颗 2500+ 加一块 80 G 硬盘；单内后两项实际相加 1500 元。沿用他的估算，不声称两家处理器同等性能。另见原单与暑假回顾互核。 |
| o、b，第二张单子 | 查原帖署名“超级胖胖”的挑战及其后几条回复，两张单子的硬盘、风扇、内存、光驱、主板与显示器花费都下降。光驱 499 对 200 元、显卡 860 对 1860 元，CPU 两边均为 2500+，760 元，挑战者略去品牌。首楼与挑战的十二项各自相加为 6975、6980 元，合计差 5 元。回帖另有换主板、选液晶、风扇过贵和对发热的争议。仅述分歧，不拿自报温度对比。 |
| b，楼主自己的六小时 | 论坛后段同一人答复版主，写自己的 XP 1800+ 从 1533 MHz 调到 1934 MHz，自述满载测了 6 小时，随后写了笑声和波浪号。PC Perspective 首发说明另证 1800+ 默认约 1.53 GHz，个人试验属原帖自述。另一路真实体验是 PCSTATS 在前述 2003 年 11 月第 2 页记载的 XP 2500+，倍频超过 13，Windows XP 启动蓝屏；退回另调，最终 2.21 GHz。同一篇末表见下。这两颗不可混作一颗。 |
| a，速龙与音障 | AMD #20020 原文标题把 1 GHz 标作 1000 MHz，首席执行官 W. J. Sanders III 在第一个引语段把达到这个时钟频率比作突破音障。EE Times 的 cartridge 段与 [Model 2 的实物照片](MATERIALS.md) 互核早期黑色卡匣形态，照片不充当特定频率的出货样机。 |
| c、d，读内存、同时转歌 | 沿用下文速龙 64 与 X2 各表。原帖“配置详细介绍”先定主板，CPU 那一段才谈处理器。另查 HotHardware 同页 LAME 测试说明，原录音为 Grateful Dead 的即兴演奏，文件 223 MB。不能把这段录音说成《毁灭战士 3》那场测试的后台文件。 |
| c 章末，另一位作者的周末 | [2004-09-23，炮无烟《朝花夕拾》末页](https://diy.zol.com.cn/2004/0923/121907.shtml)，读首表“2003 年暑假”及末段“写在最后的话”。这份机器总价 5954，非 6975；CPU 同为 XP 2500+，主板同为 EP-8RDA3+，分别 760、860 元，与前一年论坛原帖对读。作者自述整天翻找资料，回顾了八份配置，想起念大学时每个周末都被拉去帮人配电脑、工作后几乎天天接触电脑却没了当年的热情。末页署期离 2003-08-07 选登一年多。不推断两位作者认识或买过同一台机器。 |
| d，2006 年 7 月的六天 | [醉龙殇 7 月 24 日“AMD 降价产品分析”及表格](https://cpu.zol.com.cn/31/318368_all.html) 记上午跟英特尔，下午两点又拿到 AMD 清单，表下指向中关村鼎好 3227 号柜台。对照[同一作者 7 月 29 日北京中关村报价，新浪存档](https://tech.sina.com.cn/h/2006-07-29/000652873.shtml)，两表取普通 AM2 盒装 Athlon 64 X2 3800+，7 月 23、24、29 日依次 1980、1670、1280 元。两端相差 700 元，未用标题的 670，不能读成全国售价、某人节省的实款或单一柜台连续交易。2006 的 7 月 23 日星期日、29 日星期六，日期差六天，可用 Python datetime 复算。两份报价作者署名相同。 |
| d，竞争环境 | [Intel 2006-07-27 发布稿首段](https://www.intel.com/pressroom/archive/releases/2006/20060727comp.htm) 当周发布 Core 2 Duo；[Ars Technica 2006-07-24](https://arstechnica.com/uncategorized/2006/07/7332/) 在新品登场前记载 AMD 调低双核价格，[PC Perspective 价格单](https://pcper.com/2006/07/amd-takes-a-knife-to-their-prices/) 互核。另参 [AMD 2006 年 10-K](https://ir.amd.com/financial-information/sec-filings/content/0001193125-07-044191/d10k.htm) 全年经营回顾对下半年竞争和均价的说明。不把千颗批价当北京零售价。 |
| e，柜台上的铁盒 | [中关村在线，2011-10-24，郑兆远的现货记述、前两幅图注和 AM2+/AM3 报价](https://memory.zol.com.cn/255/2551749.html)，鼎好三层 3269 号报 FX-8120 铁盒、FX-6100 白纸盒。同文报价仍有闪龙、速龙和 Phenom II 羿龙，散装速龙 II X4 640 为 655 元，降 10 元。AMD 当月发布稿及太平洋电脑网报道互核高端换代；只讲报道中这两件包装。 |
| f，散帖 | 原帖中段，另一位跟帖人说按这份配置装了机器，仅把显示器换成飞利浦 107P4，表示用得不错并道谢。紧邻回复即楼主邀约，句尾两个半角波浪号。口播保留原话、规范逗号，两枚波浪号只上画。帖末楼主打算结帖，提及很多件已能找到更便宜的替代。两段按回忆倒叙处理。没有见面或实际吃饭的证据。 |

人物只按原文归属。主帖、挑战帖和照单者各自说了什么按原页回读，另核[摘录](lab/out_01_records.json)及算术。个人经历只作为有出处的说法，未获独立实物验证。原帖的联系方式不在交付文本或画面出现。文中对文字、版面、波浪号的感受属于叙述，未给人物编写对白或心理活动。

## 开场与收尾 · 那张单子

| 句段或对象 | 原始依据及核查范围 |
|---|---|
| o 全段、f 收尾，标题 A、装机单 | [中关村在线 2003-08-07，论坛聚焦](https://news.zol.com.cn/2003/0807/67382.shtml) 第一位发帖人的预算、价格表、配置介绍。原第一行用 Athlon，按下节补中文名。酷龙 v83 是风扇，盈通剑龙 G5600 是显卡，三者中只有第一项是 AMD 的处理器。原表处理器 760、风扇 160、主板 860、显卡 860、32 MB 的 U 盘 99 元，注明替代软驱。逐项相加 6975 元，离 7000 元还有 25 元。与[另一作者 2004-09-23 回看 2003 暑假](https://diy.zol.com.cn/2004/0923/121907.shtml) 的首表核对，处理器和主板型号、价格相符，整机不同。已核，不写成购买凭证、真实成交价或普遍行情。原帖中“FSB 200MHZ”等说明不作规格依据。 |
| o、b、f，片名与型号 | [互联网周刊 2000-01-25，新浪存档](https://tech.sina.com.cn/news/computer/2000-01-25/16377.shtml) 首段把“速龙”说成肉食性恐龙名。与 [iThome 2000-02-15 第 1–3 段](https://www.ithome.com.tw/news/178) 核对，AMD 香港方面办网上中文征名，大陆、港台有人参与，Athlon 定名速龙。已核。两家报道日期不同，只说 2000 年初。“恐龙”是前一报道的写法，未据此断定官方命名意图、分类或其他产品得名原因。 |

## a · 拿什么量速度

| 对象 | 原始依据及核查范围 |
|---|---|
| 2000 年及速龙主频 | [AMD 消息 #20020，2000-03-06，CPU Shack 存档](https://www.cpushack.com/CIC/announce/2000/k7.1000.html) 首段及价格段，[EE Times 同日出货报道](https://www.eetimes.com/amd-ships-1-ghz-athlon/) 第 1 段及 cartridge 段。1 GHz 开始出货，亦有 900、950 MHz，最早整机商包括康柏和 Gateway。当时产品有卡匣式。[洛杉矶时报 2000-03-06 第 1 段](https://www.latimes.com/archives/la-xpm-2000-mar-06-fi-5926-story.html) 与 EE Times 的 speed race 段都记载 AMD 同英特尔竞逐 1 GHz。已核，只提宣布出货的竞赛，不比较谁先做出演示。 |
| 主频与型号 | [Intel 时钟说明](https://www.intel.com/content/www/us/en/gaming/resources/cpu-clock-speed.html) 周期及 GHz 段（无署日）。[AMD 2002 年 10-K，2003-03-14，Microprocessor Products](https://ir.amd.com/financial-information/sec-filings/content/0001012870-03-001181/0001012870-03-001181.pdf#page=6) 对时钟、每周期指令数、2001 年 10 月 Athlon XP 以整体性能定位和型号策略的陈述，另核 [PC Perspective 2001-10-09 第 7 页](https://pcper.com/2001/10/amd-athlon-xp-1800-processor-and-technology-review/7/)。已核。1 GHz 每秒十亿周期，不能推出每秒完成的指令数。AMD 自述，型号便于对照当时按主频标示的英特尔产品。型号用于表明性能定位，不作等效奔腾频率或速度保证。 |
| 钻龙与毒龙，闪龙 | [中关村在线 2001-09-12，Morgan 评测开头](https://hard.zol.com.cn/2001/0912/29110.shtml)、[快科技 2017-06-21 第一段](https://news.mydrivers.com/1/537/537327.htm)，Duron 钻龙，俗称毒龙。[中关村在线 2004-08-25 闪龙到货](https://price.zol.com.cn/article/2004/0825/115823.shtml)、[AMD 2005 年年报，2006-02-27，Desktop PCs](https://ir.amd.com/financial-information/sec-filings/content/0001193125-06-040130/d10k.htm)，Sempron 闪龙也面向预算有限的买家。已核。 |

## b · 2500+ 与秒表

| 对象 | 原始依据及核查范围 |
|---|---|
| 两款散装 XP、同号闪龙 | [PCPOP 2005-03-10 新浪表，AMD CPU 类型](https://tech.sina.com.cn/h/2005-03-10/0910546433.shtml) 只取 Socket A 散装 XP 2400+ 的 2000 MHz / 256 KB 与 XP 2500+ 的 1833 MHz / 512 KB。盒装闪龙 2500+ 在同一表为 1733 MHz，勿混。与 [AMD 订货号辨认表](https://www.bdtinc.com/pub/docs/CPU/Identify_Athlon_XP.pdf) AXDA2400DKV3C、AXDA2500DKV4D 两行及 [AMD 26237C，2003-05，Model 10 概览及 Ordering Information](https://en.wikichip.org/w/images/3/38/AMD_Athlon_XP_Processor_Model_10_Data_Sheet.pdf) 核对两款 XP。已核。2005 年表只拿来比较规格，价格用 2003 年原帖。 |
| 帖主的比价 | 同一篇 2003-08-07 论坛收录，配置介绍“接下来的事”段明确把 XP 2500+ 和 P4 2.4G 作比较，称性能堪比而价格仅一半。与原表中 760 元和 AMD 定位策略互读。仅保留作者当时的判断，未核实其价格比与性能断言，此处不能作为两者等效的论据。 |
| 巴顿与缓存 | [PCSTATS 2003-11-24 第 1 页](https://www.pcstats.com/articles/1490/index.html) 的 Barton、L2、1.83 GHz 与上项 AMD 表互核。[Arm 内存层级说明](https://learn.arm.com/learning-paths/servers-and-cloud-computing/performix-memory-access/how-to-0/) 首节（无署日）与 [PCSTATS 2003-09-23 内存控制器段](https://www.pcstats.com/articles/1469/5.html) 只取片内缓存访问一般比主存快，命中可免去相应主存读取。已核，不移用其他机器延迟，不把性能差都算给缓存。 |
| 超频和 6 秒 | [PCSTATS 2003-11-24 第 2 页](https://www.pcstats.com/articles/1490/2.html) AQXEA 样品、频率与 Windows XP 测试台，[第 4 页](https://www.pcstats.com/articles/1490/4.html) Super PI 一百万位档，第 4、5 行为默认 53 秒、调至 2.21 GHz 后 47 秒，差 6 秒。[HEXUS 另一颗同型号试验第 5 页](https://hexus.net/tech/reviews/cooling/614-amd-xp2500-barton-aqxea/?page=5) 和前述中关村在线暑假回顾另证有玩家让它高于标称频率运行。已核。只讲 PCSTATS 这颗的结果，非原帖用户实测，不能保证别的样品达到相同时钟。 |

## c · 两颗 3200+

| 对象 | 原始依据及核查范围 |
|---|---|
| 发布与旧程序 | [AMD 2003 年 10-K，2004-03-09，Desktop PCs](https://ir.amd.com/financial-information/sec-filings/content/0001193125-04-037179/d10k.htm)、[eWeek 发布报道](https://www.eweek.com/pc-hardware/amd-rolls-out-64-bit-desktop-chip/)、[AMD 2005 年年报第 6 页](https://ir.amd.com/financial-information/sec-filings/content/0001193125-06-040130/0001193125-06-040130.pdf#page=6)。2003 年 9 月推出 Athlon 64，扩展原有指令体系，可继续跑 32 位应用，在相应系统下可用 64 位软件、访问更大内存。已核，不许诺运行所有软件。 |
| 取数路线 | [AMD 24659 数据表，754-Pin Package Specific Features](https://www.amd.com/content/dam/amd/en/documents/archived-tech-docs/datasheets/24659.pdf#page=2)、[PCSTATS 2003-09-23 第 5 页](https://www.pcstats.com/articles/1469/5.html)、[ComputerBase 同期评测第 17 页](https://www.computerbase.de/artikel/prozessoren/athlon-64-fx-51-und-athlon-64-3200-plus-test.235/seite-17)。传统平台由主板北桥内的控制器接内存，速龙 64 将控制器移入处理器，缩短访问路径，可减少等待。已核。图只画读取关系，非引脚图或物理布局。 |
| 型号相同，先后倒转 | [PC Perspective 2003-09-23 平台表](https://pcper.com/2003/09/athlon-64-3200-review-forgotten-cpu/2/) 取两张 CPU 表，正文一行误写 XP 频率。以 [HotHardware 2003-05-13 第 2 页](https://hothardware.com/reviews/amd-athlon-xp-3200?page=2) 的 2.20 GHz Barton 与 [The Register 2003-09-23](https://www.theregister.com/off-prem/2003/09/23/amd-unwraps-2ghz-64-bit-athlons/547381) 的首发 2 GHz Athlon 64 3200+ 互核。限这两款，不推到所有同名型号。上述 PCSTATS 11 月第 4 页两表第 2、3 行，按 XP、64 的顺序，Super PI 为 44、43 秒，POV-Ray 为 144、145 秒。更换主板的整机结果，一秒之差不判显著。另见 [PCSTATS 9 月第 18 页](https://www.pcstats.com/articles/1469/18.html) 只取 UT2003 Demo 640×480 Flyby 默认 244.64、299.5 帧/秒；[PC Perspective 第 6 页](https://pcper.com/2003/09/athlon-64-3200-review-forgotten-cpu/6/) 也记录这一游戏测试里 64 领先。两家条件不同，不能混合数字。已核。 |

## d、e、f · 核心数与收尾

| 对象 | 原始依据及核查范围 |
|---|---|
| X2 与两件事 | [AMD 2005 年年报 Desktop PCs](https://ir.amd.com/financial-information/sec-filings/content/0001193125-06-040130/d10k.htm)，2005 年 5 月推出 Athlon 64 X2，同一块硅片上有两个计算核心，可同时处理工作。[HotHardware 2005-05-09 第 7 页](https://hothardware.com/reviews/amd-athlon-64-x2-4800-dualcore?page=7) 的 LAME 3.97 Alpha 把一份 223 MB WAV 转 MP3，2.4 GHz 的 4000+ 单核与每核同频的 X2 4800+ 用时接近；同页 Windows Media Encoder 9 视频测试双核占优。[Tom’s Hardware 2005 年多任务测试](https://www.tomshardware.com/reviews/amd,1030-11.html) 把《毁灭战士 3》与另一版 LAME 同时跑。已核，后者是并行负载举例，不与前者横比或断言操作系统固定分工。 |
| 羿龙 II X3 720 | [驱动之家 2009-02-19，中关村在线存档](https://cpu.zol.com.cn/122/1226631.html)、[TechPowerUp 2009-02-05](https://www.techpowerup.com/84225/phenom-ii-x3-720-black-edition-tested) 核定型号、三核。中文“羿”另核 [2007-11-21 中文定名报道](https://www.cnbeta.com.tw/articles/tech/43475.htm)。[Tom’s Hardware 2009-04-16 的第 1 页](https://www.tomshardware.com/reviews/unlock-phenom-ii,2273.html)、[第 3 页](https://www.tomshardware.com/reviews/unlock-phenom-ii,2273-3.html) 与[结论](https://www.tomshardware.com/reviews/unlock-phenom-ii,2273-5.html)。华擎提供的一颗样品开出第四核，跑完基准测试，Prime95 几分钟后死机，复位只见三核。再调后跑一小时无错，由测试者停下。另有 [2010-02-02 另一主板实测](https://tech.sina.cn/2010-02-02/detail-ichmifpy5172066.d.html) 开出四核。已核，不能推出关闭原因、成功率或长期稳定。 |
| 2011 年界线 | [AMD 2011-10-12 发布稿](https://ir.amd.com/news-events/press-releases/detail/64/unlock-your-record-setting-amd-fx-series-processor-today) 首段、零售与产品表，[太平洋电脑网 2011-11-24，新浪存档](https://tech.sina.com.cn/h/2011-11-24/00191942943.shtml) 首段。高端桌面讲到 FX-8150 和代号 Bulldozer 的新设计。已核。仅作本片断代，既不声称 FX 首次出现，也不声称从此不再有“龙”。 |

## 未采用和复核

- 近音得名、所有处理器按恐龙命名、断言谁最先跨过 GHz、市场份额和普遍超频幅度均未纳入。称“毒龙”时保留俗称属性。
- 实物照片的对象、许可、画面范围见 [MATERIALS](MATERIALS.md)。画面中不同实物只代表所注明的产品，均非发帖人的机器。
- 初稿复算中检查了原帖合计，分清两份装机单和两场评测。定稿复核、成片复核未进行。
