# 事实出处

取证日期：2026-12-06。对象：苹果麦金塔的 PowerPC 时代——1994-03-14 第一批 Power Macintosh 发布，到 2006-08-07 Mac Pro 发布、全系列改用英特尔处理器——以及 2003 年「十二个月到 3 GHz」的承诺和 2020 年转向 Apple 芯片的尾声。语言：中文。

做法见仓库 `docs/guides/research.md`。原文快照在 `research/_src/`（不入库），下表「出处」一栏的编号对应来源清单，快照文件名与编号一一对应。维基百科只作线索与交叉核对：进入文案的陈述要么另有一处独立出处，要么在「状态」一栏注明。标「归纳」的句子是本片对若干事实的概括，事实本身在表里，措辞须经校对者确认。

## 环境与版本

| 项 | 版本 | 获取方式 |
|---|---|---|
| 取证环境 | Windows 11，Python 3.14.10，requests | 本机 |
| 来源抓取 | 2026-12-06 | 苹果新闻稿页面返回原始 HTML，剥离标签后保存；其余页面按正文提取 |
| 新浪 1999 年报道 | GB18030 编码 | 按原编码解码后保存（`sina-1999-imac.txt`） |
| 3D 依赖 | three.js 0.187.0（r187） | `npm pack three@0.187.0`，只取两个构建文件与 `LICENSE` 到 `src/vendor/`；校验和记在本片 README「设计」 |

## 来源清单

| 编号 | 来源 | 日期 | 地址 | 快照 |
|---|---|---|---|---|
| A03 | Apple Newsroom，Apple Unleashes the World's Fastest Personal Computer—the Power Mac G5 | 2003-06-23 | https://www.apple.com/newsroom/2003/06/23Apple-Unleashes-the-Worlds-Fastest-Personal-Computer-the-Power-Mac-G5/ | `apple-2003-g5.txt` |
| MW03 | Macworld，WWDC 2003 主题演讲现场报道 | 2003-06-23 | https://www.macworld.com/article/166753/keynote-27.html | `macworld-wwdc2003-keynote.txt` |
| P3G | 512pixels，The 3 GHz Power Mac G5: Apple's broken promise | 2025-06 | https://512pixels.net/2025/06/3ghz-power-mac-g5-broken-promise/ | `512pixels-3ghz.txt` |
| MR03 | MacRumors，3GHz G5 PowerMacs... August 2004? | 2003-09-16 | https://www.macrumors.com/2003/09/17/3ghz-g5-powermacs-august-2004/ | `macrumors-2003-3ghz.txt` |
| CNET04 | CNET，Complete WWDC keynote coverage（WWDC 2004 现场） | 2004-06 | https://www.cnet.com/tech/computing/complete-wwdc-keynote-coverage/ | `cnet-wwdc2004.txt` |
| A04 | Apple Newsroom，Apple Unveils New Power Mac G5 Line | 2004-06-09 | https://www.apple.com/newsroom/2004/06/09Apple-Unveils-New-Power-Mac-G5-Line/ | `apple-2004-g5-25.txt` |
| A05a | Apple Newsroom，Apple Upgrades Power Mac G5 Line | 2005-04-27 | https://www.apple.com/newsroom/2005/04/27Apple-Upgrades-Power-Mac-G5-Line/ | `apple-2005-g5-27.txt` |
| A05b | Apple Newsroom，Apple Introduces Power Mac G5 Quad & Power Mac G5 Dual | 2005-10-19 | https://www.apple.com/newsroom/2005/10/19Apple-Introduces-Power-Mac-G5-Quad-Power-Mac-G5-Dual/ | `apple-2005-g5-quad.txt` |
| A05c | Apple Newsroom，Apple Enhances PowerBooks with Higher-Resolution Displays, Longer Battery Life | 2005-10-19 | https://www.apple.com/newsroom/2005/10/19Apple-Enhances-PowerBooks-with-Higher-Resolution-Displays-Longer-Battery-Life/ | `apple-2005-powerbook.txt` |
| A05d | Apple Newsroom，Apple to Use Intel Microprocessors Beginning in 2006 | 2005-06-06 | https://www.apple.com/newsroom/2005/06/06Apple-to-Use-Intel-Microprocessors-Beginning-in-2006/ | `apple-2005-intel.txt` |
| TB05 | TidBITS，Apple to Transition to Intel Processors | 2005-06-06 | https://tidbits.com/2005/06/06/apple-to-transition-to-intel-processors/ | `tidbits-2005-intel.txt` |
| A02b | Apple Newsroom，Apple Unveils the New iMac | 2002-01-07 | https://www.apple.com/newsroom/2002/01/07Apple-Unveils-the-New-iMac/ | `apple-2002-imac-g4.txt` |
| A06a | Apple Newsroom，Apple Introduces MacBook Pro | 2006-01-10 | https://www.apple.com/newsroom/2006/01/10Apple-Introduces-MacBook-Pro/ | `apple-2006-macbook-pro.txt` |
| A06b | Apple Newsroom，Apple Unveils New Mac Pro Featuring Quad 64-bit Xeon Processors | 2006-08-07 | https://www.apple.com/newsroom/2006/08/07Apple-Unveils-New-Mac-Pro-Featuring-Quad-64-bit-Xeon-Processors/ | `apple-2006-mac-pro.txt` |
| A20 | Apple Newsroom，Apple announces Mac transition to Apple silicon | 2020-06-22 | https://www.apple.com/newsroom/2020/06/apple-announces-mac-transition-to-apple-silicon/ | `apple-2020-silicon.txt` |
| IA91 | Internet Archive，Apple/IBM/Motorola Alliance Press Conference Highlights（苹果公司影像，The Apple Historical DVD Volume 6） | 1991-10-03 | https://archive.org/details/ibm-apple-highlights | `archive-1991-aim.txt` |
| IA00 | Internet Archive，Macworld SF Keynote 2000（苹果公司影像） | 2000-01-05 | https://archive.org/details/2000-01-05-macworld-san-francisco-keynote | 录像本身（不入库，`out/ia_video/` 里只存用到的片段） |
| IA97 | Internet Archive，Macworld Boston 1997（苹果公司影像；条目说明「a satellite appearance with Bill Gates」） | 1997-08-06 | https://archive.org/details/macworld-boston-1997 | 录像本身（同上） |
| WAIM | 维基百科，AIM alliance | 2026-12-06 读取 | https://en.wikipedia.org/wiki/AIM_alliance | `wiki-aim.txt` |
| WPPC | 维基百科，PowerPC | 2026-12-06 读取 | https://en.wikipedia.org/wiki/PowerPC | `wiki-powerpc.txt` |
| W040 | 维基百科，Motorola 68040 | 2026-12-06 读取 | https://en.wikipedia.org/wiki/Motorola_68040 | `wiki-68040.txt` |
| TB94 | TidBITS，The Power Macintosh Picture | 1994-03-14 | https://tidbits.com/1994/03/14/the-power-macintosh-picture/ | `tidbits-1994-powermac.txt` |
| WPM | 维基百科，Power Macintosh | 2026-12-06 读取 | https://en.wikipedia.org/wiki/Power_Macintosh | `wiki-power-macintosh.txt` |
| W68K | 维基百科，Mac 68k emulator | 2026-12-06 读取 | https://en.wikipedia.org/wiki/Mac_68k_emulator | `wiki-mac-68k-emulator.txt` |
| NYT97 | The New York Times，Microsoft and Apple Startle Industry With Alliance | 1997-08-06 | https://www.nytimes.com/library/cyber/week/080697apple.html | `nyt-1997-apple-msft.txt` |
| PIM | 512pixels，iMac G3 introduction | 2016-05 | https://512pixels.net/2016/05/imac-g3-introduction/ | `512pixels-imac-intro.txt` |
| ASIM | Apple Support，iMac (Bondi Blue) 技术规格，文档 112281 | 2026-12-06 读取 | https://support.apple.com/en-sa/112281 | `apple-imac-g3-specs.txt` |
| CHM98 | Computer History Museum，Timeline 1998 | 2026-12-06 读取 | https://www.computerhistory.org/timeline/1998/ | `chm-1998.txt` |
| SINA99 | 新浪科技，改变世界的神奇精灵——Apple iMac 大事记 | 1999-08-02 | https://tech.sina.com.cn/news/it/1999-8-2/3270.shtml | `sina-1999-imac.txt` |
| WIM | 维基百科，iMac G3 | 2026-12-06 读取 | https://en.wikipedia.org/wiki/IMac_G3 | `wiki-imac-g3.txt` |
| MT99 | MacTech 转载苹果 Q1 FY1999 财报新闻稿 | 1999-01-05 | https://www.mactech.com/news/1999/01/05/npl-apple-reports-fiscal-first-quarter-profit | `mactech-1999-q1a.txt` |
| PFL | 512pixels，The Five Flavors | 2016-05 | https://512pixels.net/2016/05/the-five-flavors/ | `512pixels-flavors.txt` |
| MTG4 | MacTech 转载苹果 Seybold 发布稿，Apple Unveils Power Mac G4 and Cinema Display | 1999-08-31 | https://preserve.mactech.com/content/npl-apple-seybold-announcements-0 | `mactech-1999-g4.txt` |
| WG4 | 维基百科，Power Mac G4 | 2026-12-06 读取 | https://en.wikipedia.org/wiki/Power_Mac_G4 | `wiki-powermac-g4.txt` |
| A00 | Apple Newsroom，Apple Unveils Mac OS X | 2000-01-05 | https://www.apple.com/newsroom/2000/01/05Apple-Unveils-Mac-OS-X/ | `apple-2000-aqua.txt` |
| TB00 | TidBITS，A Quick Dip into Aqua, the Mac OS X Interface | 2000-01-17 | https://tidbits.com/2000/01/17/a-quick-dip-into-aqua-the-mac-os-x-interface/ | `tidbits-2000-aqua.txt` |
| A01a | Apple Newsroom，Apple's Mac OS X to Ship on March 24 | 2001-01-09 | https://www.apple.com/newsroom/2001/01/09Apples-Mac-OS-X-to-Ship-on-March-24/ | `apple-2001-osx-ship.txt` |
| A02a | Apple Newsroom，Apple Makes Mac OS X the Default Operating System on All Macs | 2002-01-07 | https://www.apple.com/newsroom/2002/01/07Apple-Makes-Mac-OS-X-the-Default-Operating-System-on-All-Macs/ | `apple-2002-osx-default.txt` |
| W970 | 维基百科，PowerPC 970 | 2026-12-06 读取 | https://en.wikipedia.org/wiki/PowerPC_970 | `wiki-ppc970.txt` |
| WHIST | 维基百科，History of Apple Inc. | 2026-12-06 读取 | https://en.wikipedia.org/wiki/History_of_Apple_Inc. | `wiki-history-apple.txt` |

## 对象与解释路径

PowerPC 是苹果、IBM、摩托罗拉 1991 年结盟后推出的处理器家族，以 IBM 的 POWER 架构为基础（a1、a4）。苹果把它装进麦金塔：1994 年 3 月起用于 Power Macintosh（b1–b4），2006 年 8 月被英特尔处理器取代（f11–f13）。全片的线索是 2003 年 6 月 WWDC 上「十二个月内到 3 GHz」的承诺（o6、e6）：2004 年没有兑现（e7），2005 年最高到 2.7 GHz（e14），PowerPC 始终没有到 3 GHz（e16）；改用英特尔之后，Mac Pro 的 Xeon 最高 3.0 GHz（f14）。

承诺落空有两层原因。IBM 原以为 130 纳米换成 90 纳米之后主频会继续往上走，结果整个行业在 90 纳米撞了墙（e8–e10）。G5 的发热放不进笔记本，苹果的 PowerBook 停在 G4（e17–e19、f4–f6）。2020 年苹果转向自己设计的芯片（g1–g2）。三次换处理器都靠兼容层让旧程序继续运行：68k 模拟器、Rosetta、Rosetta 2（b9、f8、g3）。

## 逐章

### open

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| o1 | 2003 年 6 月 23 日，WWDC 在旧金山 | A03 导语「WWDC 2003, San Francisco—June 23, 2003」 | MW03 同日现场报道 | — | 已核 |
| o2 | 开发者大会上一台铝机箱的新机器 | A03「stunning new anodized aluminum alloy enclosure」 | MW03「All aluminum enclosure」 | — | 已核 |
| o3 | 机器叫 Power Mac G5 | A03 标题与导语 | MW03 | — | 已核 |
| o4 | 处理器是 IBM 与苹果共同设计的 PowerPC G5 | A03「the revolutionary PowerPC G5 processor designed by IBM and Apple」 | W970（970 是 POWER4 的单核衍生，苹果与 IBM 合作） | — | 已核 |
| o5 | 苹果说它是世界上最快的个人电脑 | A03 标题；脚注限定为 SPEC CPU2000，对比 3 GHz Pentium 4 的 Dell Dimension 8300 与 3.06 GHz 双 Xeon 的 Dell Precision 650 | MW03 | 苹果自己的测试口径，文案写「苹果说」 | 已核 |
| o6 | 乔布斯给出数字：十二个月内主频到 3 GHz | P3G 引演讲原话「We're at 2 GHz today. IBM and Apple are today announcing that within 12 months, we'll be at 3 GHz.」 | MW03「3GHz models expected within a year」；MR03「in 12 months」 | 承诺时点 2003-06-23 | 已核 |
| o7 | 一年后，还是这个大会 | CNET04「in last year's WWDC keynote」 | P3G（2004 年 WWDC 演讲） | 2004-06 | 已核 |
| o8 | 乔布斯问「发生了什么？」 | P3G 引演讲原话「I stood up here a year ago and said we'd have 3 GHz within a year. What happened?」 | CNET04（未达 3 GHz，乔布斯在台上解释） | 译句为本片自译 | 已核 |
| o9 | 1994 到 2006 年，麦金塔用了十二年的 PowerPC | TB94（1994-03-14 发布）；A06b（2006-08-07 完成转向英特尔） | WPM | — | 已核 |
| o10–o11 | 这十二年里它带苹果走过最危险的几年，也带苹果撞上一堵墙 | 归纳：NYT97（苹果的份额十年间持续下滑）；MT99（1998 年末季度净利 1.52 亿，上年同期 4700 万）；CNET04（90 纳米撞墙） | — | — | 归纳，待校对者确认 |
| o12 | 得先回到 1991 年 | IA91；WAIM | — | — | 已核 |

### ally

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| a1 | 1991 年 10 月，苹果、IBM、摩托罗拉结成同盟 | IA91 条目说明「the historic Apple/IBM/Motorola alliance」，影像日期 1991-10-03，旧金山 Fairmont Hotel | WAIM「On October 2, 1991, the historic AIM alliance was officially formed」 | 发布会 10-02，影像 10-03 | 已核 |
| a2 | 目标是做一套开放标准的计算机平台 | WAIM「Its main goal was creating a single unifying open-standard computing platform for the whole industry」 | IA91（发布会影像；Sculley 谈「foundation technologies」） | — | 已核 |
| a3 | 挑战微软和英特尔在个人电脑上的支配地位 | WPPC（1991 年大多数个人电脑用英特尔的 80386、80486）；WAIM | — | 未读到一手来源 | 维基百科两处；策划者 2026-12-06 决定以此为出处，保留 |
| a4 | 处理器以 IBM 的 POWER 架构为基础 | WAIM「based on the IBM POWER architecture」；「the PowerPC 601, is a single-chip version of IBM's POWER1 CPU」 | W970 | — | 已核 |
| a5 | 由 IBM 和摩托罗拉生产，苹果把它装进麦金塔 | WAIM「Both IBM and Motorola would manufacture PowerPC integrated circuits」；TB94（三家合作的 601 装进 Power Macintosh） | A03（IBM 与苹果共同设计 G5） | — | 已核 |
| a6 | 同盟的宏大计划大多没有做成 | 归纳自 a7、a8 | — | — | 归纳，待校对者确认 |
| a7 | Taligent 和 Kaleida 两家软件公司先后失败 | WAIM「Kaleida Labs closed in 1995, and Taligent's technology and employees were transferred to IBM in 1998」 | — | — | 单一来源（WAIM）；策划者 2026-12-06 决定保留 |
| a8 | 开放标准也少有人采用 | WAIM「The PReP and CHRP standards also saw limited adoption」 | — | — | 单一来源（WAIM）；策划者 2026-12-06 决定保留 |
| a9 | 留下来的只有 PowerPC 这颗处理器 | 归纳自 a6–a8 | — | — | 归纳，待校对者确认 |
| a10 | 两年半后，它进了苹果的机器 | TB94（1994-03-14） | WPM | 1991-10 至 1994-03，约两年五个月 | 已核 |

### swap

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| b1–b2 | 1994 年 3 月 14 日发布第一批 Power Macintosh | TB94（当日发布） | WPM「formally introduced… on March 14」 | — | 已核 |
| b3–b4 | 三款机器都用 PowerPC 601，第一代由三家公司合作完成 | TB94「All three new computers… built around a PowerPC 601 microprocessor, the first-generation chip resulting from joint efforts among Apple, IBM, and Motorola」 | WAIM | — | 已核 |
| b5–b6 | 机器的样子没有变：6100 用的是上一代 Centris 610 的薄方盒机箱 | TB94「incorporates a 60 MHz PowerPC 601 chip into Apple's popular low-profile pizza-box case, in which we've seen the Centris and Quadra 610 and 660AV」 | WPM「The Power Macintosh 6100 used the compact 'pizza box' case of the Macintosh Quadra 610」 | — | 已核 |
| b7–b9 | 原有 68000 程序不能直接运行；系统里放了模拟器，让它们照常运行 | WPM「Existing software for the Motorola 68k processors… do not run on it natively, so a Mac 68k emulator is in System 7.1.2. It provides good compatibility」 | W68K（模拟环境最接近基于 68LC040 的 Centris 610） | — | 已核 |
| b10 | 这次换处理器没有带来转机 | 归纳：NYT97「Apple's share of the personal computer market has eroded steadily over the last decade」 | MT99（上一年同期净利 4700 万美元） | — | 归纳，待校对者确认 |
| b11 | 1997 年 8 月，微软向苹果投资 1.5 亿美元 | NYT97「an alliance that will include a $150 million investment by Microsoft in Apple」，1997-08-06 | WHIST | — | 已核 |
| b12 | 条件是 Office 继续支持 Mac，IE 成为默认浏览器 | NYT97「Microsoft has agreed to continue to develop and ship Microsoft Office for Apple」；「Apple has agreed to make the Microsoft Internet Explorer the default browser on Macintosh computers」 | WHIST | — | 已核 |
| b13 | 一年后，转机出现了 | MT99；PIM（1998-05-06 iMac 发布） | — | — | 已核 |

### blue

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| c1 | 1998 年 5 月 6 日，库比蒂诺，苹果发布 iMac | PIM（Flint Center, Cupertino） | SINA99「1998年5月6日」 | — | 已核 |
| c2 | 233 MHz 的 PowerPC G3，15 英寸显像管 | ASIM「G3, 233 MHz」；CHM98「233-MHz G3 processor… 15" monitor」 | PIM「The 233 MHz G3 was coupled with a 15-inch, 1024x768 CRT display」 | — | 已核 |
| c3 | 机箱是半透明的邦迪蓝，没有软驱 | PIM「Bondi Blue」；CHM98「Bondi Blue iMac」；PIM「the lack of a floppy drive」；ASIM（规格里没有软驱） | — | — | 已核 |
| c4 | 键盘和鼠标改用 USB | ASIM「Keyboard, Mouse have USB interface」 | PIM「USB」 | — | 已核 |
| c5 | 上市 139 天，卖出 80 万台 | SINA99「上市139天后，iMac 在全世界共销售80万台」 | WIM「800,000 units after 20 weeks」 | 1998-08-15 上市，1999-01-05 宣布 | 已核 |
| c6–c8 | 到 1998 年 12 月底的那个季度净赚 1.52 亿美元；一年前同一季度是 4700 万 | MT99「fiscal 1999 first quarter which ended Dec. 26, 1998… net profit of $152 million… compare to a net profit of $47 million… in the year-ago quarter」 | — | 财季口径 | 已核 |
| c9 | 1999 年 1 月，iMac 有了五种颜色 | PFL（Blueberry、Grape、Tangerine、Lime、Strawberry） | SINA99「1999年1月5日」 | — | 已核 |
| c10 | 半年后，苹果发布了 G4 | MTG4（1999-08-31） | WG4 | — | 已核 |

### aqua

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| d1 | 1999 年 8 月，Power Mac G4 发布 | MTG4「SEYBOLD SAN FRANCISCO-August 31, 1999」 | WG4 | — | 已核 |
| d2 | 苹果称它是第一台达到超级计算机水平的个人电脑 | MTG4「The Power Mac G4 is the first personal computer in history to deliver supercomputer-level performance of over one billion floating-point operations per second」 | WG4「marketed by Apple as the first 'personal supercomputers'」 | 苹果宣传口径 | 已核 |
| d3 | 2000 年 1 月，苹果展示新的操作系统 Mac OS X | A00「January 5, 2000… unveiled Mac OS X」 | TB00 | — | 已核 |
| d4 | 界面叫 Aqua，按钮和滑块像水一样半透明 | A00「an entirely new user interface called 'Aqua'… luminous and semi-transparent elements such as buttons, scroll bars and windows」 | TB00「Aqua gets its name from the use of a watery, translucent look for interface elements like buttons and sliders」 | — | 已核 |
| d5 | 最小化的窗口收进 Dock | TB00「minimize (the successor to WindowShade, which collapses a window into a new element, the Dock)」 | A00「Aqua features the 'Dock'」 | — | 已核 |
| d6–d7 | 2001 年 3 月 24 日正式上市，售价 129 美元 | A01a「will ship on March 24, 2001 for a suggested retail price of US$129」 | — | — | 已核 |
| d8–d9 | 旧的 Mac OS 9 程序不用重写，在 Classic 环境里照常运行 | A01a「the Classic API, which runs most existing Mac applications 'as is'」；「Mac OS 9.1 serves as the basis for Classic」 | — | — | 已核 |
| d10 | 做法和 1994 年一样：让旧程序在新机器上继续跑 | 归纳自 b9 与 d8–d9 | — | — | 归纳，待校对者确认 |
| d11 | 2002 年 1 月，Mac OS X 成为所有新 Mac 的默认系统 | A02a「January 7, 2002… will make Mac OS X the default operating system on all new Macs」 | — | — | 已核 |
| d12 | 接下来登场的，是 G5 | A03 | — | — | 已核 |

### wall

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| e1 | 2003 年 6 月，Power Mac G5 发布 | A03 | MW03 | 8 月上市 | 已核 |
| e2 | 处理器用 130 纳米工艺制造 | MW03「130 nanometer process with a gate length of under 50 nanometers, 58 million transistors」 | W970「Technology node 130 nm to 90 nm」 | — | 已核 |
| e3 | 第一款 64 位台式机处理器，前端总线 1 GHz | A03「the world's first 64-bit desktop processor and the industry's first 1 GHz front-side bus」 | MW03「64-bit processor… 1GHz front side bus」 | 苹果口径 | 已核 |
| e4–e5 | 机箱里划出四个热区，九个风扇各自调速 | A03「four independently controlled thermal zones… fans in each zone that are individually controlled」 | MW03「9 fans and computer-controlled cooling」 | — | 已核 |
| e6 | 承诺：十二个月内到 3 GHz | 同 o6 | — | — | 已核 |
| e7 | 2004 年 6 月，同一个大会，3 GHz 没有出现 | CNET04「Jobs promised Power PC G5 chips at speeds of 3GHz by this summer. Much has been made of the failure to reach this goal」 | A04（2004-06-09 顶配双 2.5 GHz）；P3G | — | 已核 |
| e8–e9 | IBM 原以为把 130 纳米换成 90 纳米，主频会继续往上走 | CNET04「IBM had expected that the transition from 130 nanometer to 90nm chips would allow them to make everything faster」 | — | — | 已核 |
| e10 | 结果整个行业都撞了墙 | CNET04「'the entire industry hit a wall' at 90nm, and no one has seen the expected speed gains」 | P3G | 乔布斯原话 | 已核 |
| e11–e12 | 英特尔最快的芯片从 3.2 GHz 升到 3.6 GHz（+12.5%）；IBM 从 2.0 升到 2.5（+25%） | CNET04「Intel's fastest chip went from 3.2GHz to 3.6 GHz (an increase of 12.5%), whereas IBM's chips went from 2.0GHz to 2.5GHz (a 25% increase)」 | — | 2003 到 2004；数字出自乔布斯现场所示图表 | 已核 |
| e13 | 乔布斯说会继续努力，总有一天做到 | P3G「We'll keep striving for that three gigahertz. One of these days we'll make it.」 | CNET04（同一场演讲） | 译句为本片自译 | 已核 |
| e14 | 2005 年 4 月，G5 升到 2.7 GHz | A05a「dual 64-bit PowerPC G5 processors running up to 2.7 GHz」 | — | — | 已核 |
| e15 | 10 月，Power Mac G5 Quad 用上两颗双核 2.5 GHz | A05b「quad-core processing with two 2.5 GHz dual-core PowerPC G5 processors」 | — | — | 已核 |
| e16 | 3 GHz 始终没有到来 | A05a、A05b（最高 2.7 GHz）；A06b（Xeon 最高 3.0 GHz） | W970（970FX 最高 2.7 GHz） | 到 2006-08 转向英特尔为止 | 已核 |
| e17–e18 | 笔记本上的 PowerBook 用的还是 G4，最高 1.67 GHz | A05c「the 1.5 GHz 12-inch PowerBook… the new 1.67 GHz 15- and 17-inch PowerBooks」 | TB05 | 2005-10-19 | 已核 |
| e19 | G5 太热，放不进笔记本 | TB05「they've been unable to get a PowerPC G5 processor that will run cool enough to put into a laptop」 | — | — | 已核 |

### intel

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| f1–f2 | 2005 年 6 月 6 日宣布麦金塔将改用英特尔处理器 | A05d「June 6, 2005… plans to deliver models of its Macintosh computers using Intel microprocessors by this time next year, and to transition all of its Macs to using Intel microprocessors by the end of 2007」 | TB05 | — | 已核 |
| f3 | 乔布斯说，距离上一次换处理器已经过去十年 | A05d「It's been ten years since our transition to the PowerPC」 | — | — | 已核 |
| f4 | 被问到原因，他只说了一个词：功耗 | TB05「The reason? Power.」 | — | — | 已核 |
| f5–f6 | PowerPC 每瓦 15 个性能单位，英特尔是 70 个 | TB05「the PowerPC provides 15 'units of performance' per watt, while Intel's processors will be able to offer 70 units per watt」 | — | 乔布斯现场口径；「units」是无量纲单位 | 已核 |
| f7–f8 | 旧的 PowerPC 程序由 Rosetta 现场翻译成英特尔的指令 | TB05「Rosetta, a binary translator that turns PowerPC code into code for Intel chips on the fly」 | — | — | 已核 |
| f9–f10 | 2006 年 1 月 MacBook Pro 发布；性能相当于两颗 G5，机身厚一英寸 | A06a「January 10, 2006… the first Mac notebook based on an Intel processor」；「delivers the performance of not just one, but two G5 processors in the world's most stunning one inch thin design」 | — | 苹果口径 | 已核 |
| f11–f13 | 2006 年 8 月 Mac Pro 发布；从第一台英特尔麦金塔到全系列换完只用了 210 天 | A06b「August 7, 2006… successfully completed the transition to using Intel processors in just seven months—210 days to be exact」 | A06a（2006-01-10 首台） | 210 天是 2006-01-10 到 2006-08-07，含首尾 | 已核 |
| f14 | 两颗双核至强处理器，主频最高 3.0 GHz | A06b「two new Dual-Core Intel Xeon processors running up to 3.0 GHz」 | — | 「至强」是 Xeon 的中文名 | 已核 |
| f15 | PowerPC 没做到的 3 GHz，换了处理器之后到了 | e16 与 f14 的对照 | — | — | 归纳，待校对者确认 |

### coda

| 句号 | 陈述 | 出处与定位 | 独立印证 | 适用范围与截至 | 状态 |
|---|---|---|---|---|---|
| g1 | 2020 年 6 月，苹果宣布麦金塔第三次换处理器 | A20「Apple today announced it will transition the Mac to its world-class custom silicon」 | — | 前两次：1994、2005–2006 | 已核 |
| g2 | 这一次，处理器由苹果自己设计 | A20「Apple's world-class silicon design team has been building and refining Apple SoCs」 | — | — | 已核 |
| g3 | 旧的英特尔程序由 Rosetta 2 继续翻译 | A20「With the translation technology of Rosetta 2, users will be able to run existing Mac apps that have not yet been updated」 | — | — | 已核 |
| g4–g6 | 3 GHz 没到：IBM 的 90 纳米工艺撞了墙；苹果的笔记本等不起一颗放不进去的处理器 | 归纳自 e8–e10、e19 | — | — | 归纳，待校对者确认 |
| g7–g8 | 十二年里，苹果能决定机器长什么样，却决定不了处理器什么时候换代 | 归纳自 a5、e14–e19、f1–f6 | — | — | 归纳，待校对者确认 |
| g9–g10 | 三次换处理器，用的是同一个办法：让旧程序在新机器上继续跑 | 归纳自 b9、f8、g3 | — | — | 归纳，待校对者确认 |

## 画面注解用到的事实（不进旁白）

预览 r2 起画面上新增的注解与照片窗标题，出处如下；旁白不变。

| 编号 | 画面上的说法 | 出处与定位 | 状态 |
|---|---|---|---|
| v1 | MacBook Pro 用的是英特尔 Core Duo 处理器（f9 照片窗标题） | A06a「MacBook Pro features the new Intel Core Duo processor」 | 已核 |
| v2 | 2002 年 1 月 7 日，苹果发布液晶屏的 iMac（iMac G4，d11 照片窗标题） | A02b「January 7, 2002—Apple today unveiled the all-new iMac, redesigned from the ground up around a stunning 15-inch LCD flat screen」 | 已核 |
| v3 | 1991 年同盟的发布会在旧金山 Fairmont 酒店（a1 照片窗标题） | IA91 条目说明「taped live at the Fairmont Hotel, San Francisco」 | 已核 |
| v4 | 大屏上 2003 年的「2 GHz Today」「3 GHz Within 12 months」、2004 年的「3 GHz ?」「130 → 90 nm」是当年发布会的原片 | 互联网档案馆 2003、2004 年 WWDC 主题演讲录像（登记见 MATERIALS.md 的 k03_promise、k04_what、k04_90nm）；时刻用 faster-whisper 转写对位（2003 年第 6717.9–6735.5 秒、2004 年第 714.6–723.1 秒与第 741.4–751.9 秒） | 已核（看过画面） |
| v5 | 1991 年发布会上讲话的是苹果董事长兼 CEO 约翰·斯卡利（John Sculley）与 IBM 总裁杰克·库勒（Jack Kuehler）；斯卡利说 IBM 和苹果在「defining platform technologies」（a1–a2 的影像） | IA91 影像旁白「John Sculley, chairman and CEO of Apple Computer」「the president of IBM, Jack Kuehler」与斯卡利讲话「IBM and Apple are defining platform technologies」（faster-whisper 转写，第 74–128 秒；人名按通行拼写） | 已核（看过画面） |
| v6 | 1997 年 8 月 6 日 Macworld Boston 的主题演讲里，比尔·盖茨以卫星连线出现在大屏上；台上的幻灯片列出了与微软的协议条目（b11–b12 的影像） | IA97 条目说明「The Microsoft deal and a satellite appearance with Bill Gates」；幻灯片画面本身（原片第 1690 与 1742.5 秒起） | 已核（看过画面） |
| v7 | 2000 年 1 月 5 日 Macworld 旧金山的主题演讲里展示了 Mac OS X 的结构图与 Aqua 界面（d3–d4 的影像） | IA00；原片第 4672.5 与 4965 秒起的画面；与 A00 的日期一致 | 已核（看过画面） |

## 取证中发现、没有进入成片的事实

- 1995 到 1997 年的危机细节（WHIST：1995 年 CFO Jim Graziano 请董事会找买家；《财富》1996 年 2 月「the company that invented the personal computer will likely disappear」）：只有维基百科一处已读出处。
- 1997 年乔布斯「we have to let go of this notion that for Apple to win, Microsoft has to lose」：只读到维基百科，另两个页面被拦截。
- 摩托罗拉 68040 供货迟缓（WPPC「Motorola was falling behind on delivering the 68040」；W040「announced in January 1990, but only available from late 1990 in limited volumes」）：只有维基百科两处。初稿写过，因单一来源删去。
- Power Macintosh 预购 15 万台、到 1995 年 1 月售出一百万台（WPM）：单一来源。
- iMac 头六周售出 27.8 万台（WIM）：单一来源。
- 1997 财年亏损 8.78 亿美元、1998 财年盈利 4.14 亿美元（WIM）：单一来源。
- iMac 发布会没有提软驱、随后引起争论（PIM 引 Macworld 1998-05）：单一来源。
- Power Mac G5 比 G4 安静一倍、30 dBA（MW03、A03）；5800 万个晶体管（MW03）：初稿用过，为收紧删去。
- 苹果已为英特尔编译 Mac OS X 五年（TB05）：初稿用过，为收紧删去。
- 2004 年 6 月顶配双 2.5 GHz G5 用液冷（A04）：未用。
- PowerPC 970FX 为 90 纳米、最高 2.7 GHz（W970）：作 e16 的交叉核对，未单列。

## 单一出处（策划者已决定保留）

取证指南要求单一出处的陈述不进入定稿。策划者 2026-12-06 明确决定「有Wiki就够了」，这三句按策划者的决定保留；出处情况照实记在这里。

| 项 | 句号 | 现状 | 定稿前的处理 |
|---|---|---|---|
| Taligent 与 Kaleida 的结局 | a7 | 只有 WAIM | 策划者 2026-12-06 决定：维基百科作出处即可，保留 |
| PReP、CHRP 采用有限 | a8 | 只有 WAIM | 策划者 2026-12-06 决定：维基百科作出处即可，保留 |
| 挑战微软与英特尔的支配地位 | a3 | WPPC、WAIM 属同一来源族，未读到一手来源 | 策划者 2026-12-06 决定：维基百科作出处即可，保留 |

## 复核

尚未做。文案已于 2026-12-06 确认；成片后按 `docs/guides/acceptance.md` 的事实审查再核一遍。
