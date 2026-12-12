# AMD No!——Bulldozer，AMD 的农机年代 · 事实表

2026-12-12 取证复核。时段为 2011–2016 年。只在同一平台比较中谈胜负。“AMD No!” 是本片片名的修辞，未当作当时的宣传语。“农机”依策划用词指 Bulldozer 及三代后续设计，均为微架构代号。

## 对象与解释路径

频率纪录是极端条件下的短暂读数。对照正常产品，把一个渲染任务分成一条、几条执行，看见共享部件和并行度的取舍。以打桩机、压路机、挖掘机的实际产品和英特尔同期高端桌面处理器划出失去竞争力的范围。最后从旧金山演示回到相同频率下谁先画完。两次演示、独立评测、厂商指标各自标明。第一期原有材料在这里列出直接出处以便独立查核。

## 取证环境

Windows，Node、Python，查原报道、架构图、公告及评测原表，不声称重跑测试。下面数字的取证状态均为已对原文复核。其中当事人的话、指定评测和某场活动只属于这一场合，第二出处核对事件及相关技术，不能证明同一份个人回忆。画面数据摘录见 [原表字段](lab/measurements.json)，照片见 [实物表](MATERIALS.md)。

| 段落 | 依据与边界 |
|---|---|
| o 奥斯汀 | [AMD 2011-09-13 公告纪录段](https://ir.amd.com/news-events/press-releases/detail/28/amd-showcases-worlds-fastest-cpu)，[The Register 9 月 17 日采访](https://www.theregister.com/on-prem/2011/09/17/amd-spills-secret-to-world-record-clock-speed/679910) 第 1 段及 “Seconds” 段。2011 年 8 月 31 日，得州奥斯汀，Team AMD FX 的推土机样片，极端液氦冷却下达 8.429 GHz，前纪录 8.308。现场负责人说只维持几秒，够截 CPU-Z 和保存验证文件。温度探头读数不作可信芯片温度。纪录不是上市主频或稳定跑分。 |
| a · 2005 年 6 月 18 日的演示 | [ITmedia 6 月 20 日](https://www.itmedia.co.jp/pcupdate/articles/0506/20/news064.html) 第一站和 Shade 8 段、[ASCII.jp 6 月 19 日现场照片说明](https://ascii.jp/elem/000/000/348/348452/2/) 前四组。日本 AMD 在秋叶原 Linux Cafe 内举行 X2 活动，中午开始、人一直到入口、后排看不见演示机。并排放单核 4000+ 和双核 4800+，均 2.40 GHz。按现场报道，在适用多线程的渲染和编码项目上双核接近两倍，非普遍倍数。[HotHardware 5 月 9 日独立测试](https://hothardware.com/reviews/amd-athlon-64-x2-4800-dualcore?page=7) 另核同频两款及不同任务效果。 |
| 2011 年界线 | [AMD 2011-10-12 发布稿](https://ir.amd.com/news-events/press-releases/detail/64/unlock-your-record-setting-amd-fx-series-processor-today) 首段、零售与产品表，[太平洋电脑网 2011-11-24，新浪存档](https://tech.sina.com.cn/h/2011-11-24/00191942943.shtml) 首段。高端桌面讲到 FX-8150 和代号 Bulldozer 的新设计。已核。既不声称 FX 首次出现，也不声称从此不再有“龙”。 |
| a，柜台上的铁盒 | [中关村在线，2011-10-24，郑兆远的现货记述、前两幅图注和 AM2+/AM3 报价](https://memory.zol.com.cn/255/2551749.html)，鼎好三层 3269 号报 FX-8120 铁盒、FX-6100 白纸盒。同文报价仍有闪龙、速龙和 Phenom II 羿龙，散装速龙 II X4 640 为 655 元，降 10 元。AMD 当月发布稿及太平洋电脑网报道互核高端换代；只讲报道中这两件包装。 |
| 2011 年，推土机的取舍 | [AMD FX 系列数据表 49686，处理器特征与浮点单元](https://www.amd.com/content/dam/amd/en/documents/archived-tech-docs/datasheets/49686_15h_Mod_00h-0Fh_FX-Series_PDS.pdf#page=3)、[Tom’s Hardware 单元图解](https://www.tomshardware.com/reviews/fx-8150-zambezi-bulldozer-990fx,3043-4.html)、[Ars Technica 2011 年 10 月分析](https://arstechnica.com/gadgets/2011/10/can-amd-survive-bulldozers-disappointing-debut/) 的模块和性能段。FX-8150 按 AMD 标法为八核，四个模块各有两套整数核心，前端取指、解码及浮点资源共享。希望兼顾频率和并行吞吐。相比上代，单线程能用的部分资源减少，流水线加长，缓存等待也有变化。不可将差距只归结于共享或武断改称四核。 |
| a 设计初衷 | 上项 Ars “Mike Butler” 和 “longer pipelines” 段。设计想保住每周期执行的指令数，再提高频率，并行处理更多线程。整数资源独立，浮点与取指解码共享。流水线更长、部分缓存延时更大，单线程性能并未如愿。2011 年 AMD 发布稿产品表，FX-8150 标称基础频率 3.6 GHz。 |
| 2011 年，同一幅渲染题 | [ComputerBase 第 29 页 Cinebench R11.5 CPU-Test](https://www.computerbase.de/artikel/prozessoren/amd-bulldozer-test.1581/seite-29) 取原厂支持加速的正常设置，i7-2600K 四核八线程 6.89，FX-8150 四模块八线程 6.03，羿龙 II X6 1100T 六核，990FX 平台 5.90。分高为好。[Legit Reviews 第 11 页](https://www.legitreviews.com/amd-fx-8150-processor-review-bulldozer-arrives_1741/11) 和上项 Ars 的 Cinebench 段另核，全部核心参与时新 FX 略过旧羿龙，低于 i7，同轮单线程低于旧羿龙。其他任务不作一概而论。[TechSpot 首发测试末页](https://www.techspot.com/review/452-amd-bulldozer-fx-cpus/page13.html) 也有 Excel 等优势项目。 |
| b 日用负载 | [2011 年 10 月 TechSpot 功耗页](https://www.techspot.com/review/452-amd-bulldozer-fx-cpus/page11.html) 比较 FX-8150 与 i7-2600K，满载平台前者多 86 W。只作该文平台差值，和芯片 TDP 分列。[同评测末页](https://www.techspot.com/review/452-amd-bulldozer-fx-cpus/page13.html) Excel 2010 进步、游戏与能效的分歧，和上项 Ars 的游戏例子互核，许多同期游戏难同时用足八条线程。 |
| 2012 到 2016 年，农机后续 | [TechSpot 2012 年 10 月 FX-8350 实测结论](https://www.techspot.com/review/586-amd-fx-8350-fx-6300/page8.html)，打桩机与同价位的酷睿 i5-3470 在各类别胜负不同，应用组有优势，游戏组略落后。[AMD 2014 年年报 Desktop](https://ir.amd.com/financial-information/sec-filings/content/0001193125-15-054362/d871455d10k.htm) 与 [Kaveri 架构介绍](https://www.techspot.com/news/54657-amd-details-kaveri-apu-will-launch-on-january-14th.html) 对应 2014 年压路机的 A 系列，处理器里有图形核心。[AMD 2016-02-02 公告及建议价表](https://ir.amd.com/news-events/press-releases/detail/664/amd-offers-new-thermal-solutions-and-processors-for-reliable-near-silent-performance) 确认挖掘机架构第一款桌面处理器是速龙 X4 845，建议价 69.99 美元。FX-8370 仍列在同张表上。 |
| c 两百美元与五千兆赫 | [2012 年 TechSpot 总结](https://www.techspot.com/review/586-amd-fx-8350-fx-6300/page8.html) 末表，FX-8350 与 i5-3470 价位约 200 美元，所测应用组 +13%，游戏组 −3%。[AMD 2013 年 6 月首发](https://ir.amd.com/news-events/press-releases/detail/46/amd-unleashes-first-ever-5-ghz-processor) 与 [TechSpot 规格表](https://www.techspot.com/specs/cpu/94991-amd-fx-9590.html)，FX-9590 率先面向整机商，4.7 GHz 基础、最高加速 5 GHz，TDP 220 W，非实测持续功耗。 |
| c 公司背景 | [2012-10-18 公司公告 Restructuring](https://ir.amd.com/financial-information/sec-filings/content/0001193125-12-427251/d428113dex991.htm)、[11 月季报相关段](https://ir.amd.com/financial-information/sec-filings/content/0001193125-12-446647/d430047d10q.htm)，当年秋公告全球裁员和据点整合计划。预告和后续报告比例有差异，不报具体人数，也不归结为一款产品。 |
| 2014、2016 年的英特尔旗舰 | 英特尔产品档案 [i7-5960X](https://www.intel.com/content/www/us/en/products/sku/82930/intel-core-i75960x-processor-extreme-edition-20m-cache-up-to-3-50-ghz/specifications.html) 与 [i7-6950X](https://www.intel.com/content/www/us/en/products/sku/94456/intel-core-i76950x-processor-extreme-edition-25m-cache-up-to-3-50-ghz/specifications.html) 的 Launch Date、Total Cores，分别是 2014 年三季度八核、2016 年二季度十核。2016 年 [Tom’s Hardware 规格表](https://www.tomshardware.com/reviews/intel-core-i7-broadwell-e-6950x-6900k-6850k-6800k,4587.html) 与 [TechSpot 价格表](https://www.techspot.com/review/1187-intel-core-i7-6950x-broadwell-e/) 同列 6950X 的 1723 美元。十核是 6950X，八核 6900K 才是下一场和锐龙比较的型号，二者别混。X4 845 是入门产品，只交代新设计各自用在何处，不与高端 i7 横比性价比。 |
| 衰落的范围 | [Ars 2017-03-02 回顾](https://arstechnica.com/gadgets/2017/03/amds-moment-of-zen-finally-an-architecture-that-can-compete/) “AMD did iterate”起三段，打桩机之后，压路机、挖掘机继续改进，未用于高端桌面旗舰；同文列英特尔八核 i7-6900K 约 1049 美元。[中文回顾](https://www.ithome.com/0/526/917.htm) 核对四个中文代号与当年玩家的机械绰号，桌面挖掘机按厂商公告限定到 2016。沿用策划的“农机”统称，未采用绰号起源传说。衰落指高端桌面争夺，避免写成 AMD 不再卖 CPU。 |
| d 路线的改变 | [AMD 2014-10-08 任命公告](https://ir.amd.com/news-events/press-releases/detail/568/amd-appoints-dr-lisa-su-as-president-and-chief-executive-officer)、[2015 年委托书](https://ir.amd.com/financial-information/sec-filings/content/0001193125-15-089347/d859854ddef14a.htm) 苏姿丰出任首席执行官。Zen 工作在此前已经开始。[2015 年分析师日公告](https://ir.amd.com/news-events/press-releases/detail/611/amd-outlines-sharpened-focus-at-2015-financial-analyst-day) 说目标是重返高性能桌面与服务器，每周期指令数提升最高 40%。[PCWorld 2016-08-24 采访 Mike Clark](https://www.pcworld.com/article/416152/inside-amds-development-of-the-zen-cpu.html) 前半提及四年前开始、相比挖掘机的目标、说服团队的难度、从一开始同样重视能效。目标不当作实测，不能把项目归给单个人。 |
| d Zen 结构 | [Ars 2017 年回顾 Bigger, beefier cores](https://arstechnica.com/gadgets/2017/03/amds-moment-of-zen-finally-an-architecture-that-can-compete/) 和上述 PCWorld 采访，新核心自有浮点执行资源，可以同时处理两条线程。 |
| e 旧金山的那幅图 | [AMD 2016-08-18 公告及注 1](https://ir.amd.com/news-events/press-releases/detail/709/amd-demonstrates-breakthrough-performance-of-next-generation-zen-processor-core)、[在场的 Ryan Shrout，PC Perspective，8 月 18 日](https://pcper.com/2016/08/amd-zen-architecture-and-performance-preview/) 首段、The Real Deal、图注。前夜圣瑞吉酒店，AMD 安排的 Blender 多线程渲染，两套八核十六线程均限 3.0 GHz，左 Zen 工程样片，右英特尔 Broadwell-E，渲染的是 Zen 芯片模型。作者估计左边快一两秒，自述离开时在微笑。不能推出所有任务领先，英特尔具体型号非作者确证，未写死。 |
| e 命名 | [2016 年 12 月 13 日 New Horizon](https://ir.amd.com/news-events/press-releases/detail/741/amd-takes-computing-to-a-new-horizon-with-ryzentm-processors) 首段及品牌段，[同期报道](https://arstechnica.com/gadgets/2016/12/amd-ryzen-performance-details-release-date/)。奥斯汀正式公布 Ryzen 名称，区别于 8 月的演示和 2017 年发售。 |
| 2006 年初，速龙旗舰 | [GameSpot 1 月报道](https://www.gamespot.com/articles/amd-rolls-out-athlon-64-fx-60/1100-6142172/) 最后两段、[Legit Reviews 评测总结](https://www.legitreviews.com/amd-athlon-64-fx-60-processor-review_289/13) 和 [Ars Technica 发布报道](https://arstechnica.com/uncategorized/2006/01/5939-2/)。Athlon 64 FX-60 千颗批价每颗 1031 美元，GameSpot 的 Quake 4 开多核时比英特尔当时的旗舰 Pentium Extreme Edition 955 快 5%；Legit Reviews 的大多数项目也领先，不包括所有编码项目。[ComputerBase 回看同一时期的实测](https://www.computerbase.de/news/prozessoren/athlon-64-fx-60-pentium-ee-955-test-rueckblick.75200/) 核对两款都是双核，主频分别为 2.6、3.46 GHz。Athlon 64 FX-60 与五年后的 AMD FX 分开。 |

## 复核

不采用绰号源自某家农业公司之说。每集口播的“龙”和“农机”均为处理器及其设计，插图是标题意象。英特尔 2016 年十核旗舰和旧金山演示里的八核对手不能混用。尚未做定稿与成片复核。

## 与速龙旗舰的价格衔接

a6–a7 沿用第一期同一来源的千颗批量单价。图上只比当时两颗处理器的价格，年份与零售报价分开。

| 时期 | 依据与范围 |
|---|---|
| 2006 年 7 月，价格与性能 | [ComputerBase 同一轮测试价格表](https://www.computerbase.de/artikel/prozessoren/intel-core-2-duo-e6700-und-e6600-test.592/seite-20) 报 E6600 千颗档单价 316 美元。与上半年速龙 FX-60 的上市批价对照，两个上市时点相隔半年，非同日报价。性能比较据同评测 19、20 页。 |
