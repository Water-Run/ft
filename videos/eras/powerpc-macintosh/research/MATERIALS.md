# 讲解对象的材料

讲解对象自己的视觉与声音材料，供设计取用（经验规则 F16）。每一项写明取自哪里、怎样取得、取得的日期。这里只记**材料与约束**，不写怎么用——用法由制作方在 README 的「设计」里决定（`docs/roles.md` 第 3 节）。

## 视觉语汇（自绘近似）

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| 标志 | 自绘部分未使用 | — | 3D 模型、自绘的幻灯片与界面语汇里没有苹果标志；真实照片与发布会影像里的标志随素材出现，权利仍属于苹果 |
| 主色、辅色 | 邦迪蓝（iMac G3 首发配色）；五种配色名：Blueberry、Grape、Tangerine、Lime、Strawberry | PIM、CHM98；PFL | 2026-12-06 读取；没有取到官方色值，模型用近似色 |
| 材质与造型 | 阳极氧化铝机箱（Power Mac G5）；石墨色机身（Power Mac G4，1999–2001）；薄方盒机箱（Power Macintosh 6100）；半透明外壳（iMac G3） | A03、MW03；WG4；TB94；PIM | 同上 |
| 界面语汇 | Aqua：按钮、滚动条、窗口呈半透明与水润质感；Dock | A00、TB00 | 同上 |
| 字体 | Noto Sans SC、Inter、JetBrains Mono（仓库自带，SIL OFL 1.1） | `kit/assets.json` | 2026-12-06 核对 |
| 官方部件（界面、文档里的表格、提示框等） | 无 | — | — |
| 真实界面或输出的截图（已脱敏） | 无 | — | — |

来源编号见 `research/FACTS.md` 的来源清单。

## 真实素材（照片、发布会影像帧与片段）

策划者 2026-12-06 决定：「苹果官方素材也用」——苹果新闻稿的产品照片、发布会画面、界面截图也作为讲解引用放进成片并逐项登记出处；再分发权利未解决的，发布前须取得许可、替换或移除。

下表由 `tools/fetch_materials.py` 按登记表 `tools/materials.json` 生成（2026-12-06），列出本片实际用到的每一项。文件都在 `src/assets/real/` 下。

- **自由许可的照片**（CC BY、CC0、公有领域，均来自维基共享资源）：入库；片尾按许可分组署名。照片都经过裁切或缩放。
- **苹果官方素材**（发布会影像帧与片段、新闻稿图片）：再分发权利未解决，**不入库**（见本片 `.gitignore`），由 `tools/fetch_materials.py` 从互联网档案馆与苹果新闻稿重新抓取。预览里可以用，画面上标注「再分发权利未解决」；发布前须取得许可、替换或移除。

<!-- materials:begin -->

| 编号 | 文件（src/assets/real/） | 内容 | 来源 | 作者 | 许可 | 取得方式 | SHA-256 |
|---|---|---|---|---|---|---|---|
| pm6100_front | `pm6100_front.jpg`（1600x899） | Power Macintosh 6100 正面 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Power_Macintosh_6100-60AV_-_front.jpg) | MIKI Yoshihito | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `a7d2f53282d45c2f` |
| pm7100_front | `pm7100_front.jpg`（1600x1200） | Power Macintosh 7100 正面 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Power_Macintosh_7100-80_-_front.jpg) | Matt Gibson | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `f7333b8656f49f8a` |
| imac_bondi | `imac_bondi.jpg`（1600x1445） | iMac G3（邦迪蓝） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Apple_iMac_G3_(cropped).jpg) | Felix Winkelnkemper | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `d028c6eebb4758e7` |
| imac_tangerine | `imac_tangerine.png`（960x600） | 橘色 iMac G3 与同色 iBook | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:IMac_G3_Tangerine.png) | Michael Gorzka | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `d31a5e196702fa18` |
| imac_indigo | `imac_indigo.jpg`（800x600） | 靛蓝 iMac G3 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Apple_iMac_G3_Indigo_slot-loading_drive-2006-02-14.jpg) | katz2110（Flickr） | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600；作者按页面原文登记（接口的作者字段是「https://www.flickr.com/people/katz2110/」） | `8bc3a0c4e95bb5d9` |
| imac_green | `imac_green.jpg`（1600x1067） | 绿色 iMac G3 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Green_iMac_G3_(50347894067).jpg) | Wutthichai Charoenburi from Bangkok | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `92c155a505ff0f12` |
| imac_os9 | `imac_os9.jpg`（1600x1064） | 运行 Mac OS 9 的 iMac G3 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Mac_OS_9_on_iMac_G3.jpg) | Hanul | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `69b2b9f5445d2c6e` |
| g4_400 | `g4_400.jpg`（1195x1600） | Power Mac G4（石墨色） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:PowerMac_G4_400MHz.jpg) | Tokumeigakarinoaoshima | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `8b868637793828d7` |
| g4_inside | `g4_inside.jpg`（1600x1200） | Power Mac G4 机箱内部 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:PowerMac_G4_800MHz_inside.JPG) | Tokumeigakarinoaoshima | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `c7e90810a023c286` |
| g5_macpro_side | `g5_macpro_side.jpg`（1600x1200） | Power Mac G5（左）与 Mac Pro（右）侧面 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Side_Power_Mac_G5_-_Mac_Pro.jpeg) | blakespot | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `97d0d4ec368637cd` |
| mbp_2006 | `mbp_2006.jpg`（1600x1287） | MacBook Pro | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:MacBook_Pro.jpg) | Jarkko Laine (supervillain) | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600；作者按页面原文登记（接口的作者字段是「（未署名）」） | `68932fc07f65601b` |
| pb_alu15 | `pb_alu15.jpg`（1564x1152） | 铝制 PowerBook G4（15 英寸） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:PowerBook_G4_Aluminium_15%E2%80%B3.jpg) | Tokumeigakarinoaoshima | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `f5e29828dc4816ab` |
| usb_mouse | `usb_mouse.jpg`（1600x1122） | Apple USB 鼠标（iMac G3 配套） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Apple_USB_Mouse_(4225244183).jpg) | raneko | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `fa909d95ce7256ae` |
| m68000_die | `m68000_die.jpg`（1600x1415） | 摩托罗拉 68000 芯片显微照片 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Motorola_68000_die.JPG) | Pauli Rautakorpi | CC BY 3.0（[许可全文](https://creativecommons.org/licenses/by/3.0)） | 2026-12-12，下载后缩到长边 1600 | `eb393e895583ba4a` |
| ppc601 | `ppc601.jpg`（640x480） | PowerPC 601 处理器 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:PPC601FD_(PowerPC_601)_(8520137695).jpg) | Hiroshi Ishii | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `162ee3e54b05133e` |
| ppc750 | `ppc750.jpg`（1600x1600） | PowerPC 750（G3）处理器 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:XPC750.jpg) | Henrik Wannheden | Public domain | 2026-12-12，下载后缩到长边 1600 | `93e34988c8d733f2` |
| ppc970 | `ppc970.jpg`（1488x1488） | PowerPC 970（G5）处理器示意图 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:PowerPC-970.jpg) | Henriok | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `8afedf9e800a3d73` |
| m1 | `m1.jpg`（1248x1489） | Apple M1 处理器示意图 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Apple_M1.jpg) | Henriok | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `605a0e4b5cb12f7e` |
| osx_public_beta_cd | `osx_public_beta_cd.jpg`（1600x1195） | Mac OS X 公测版安装光盘 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Mac_OS_X_Public_Beta_install_CD.jpg) | Blake Patterson | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `afc9051cb8c5f5da` |
| osx_startup | `osx_startup.png`（799x599） | Mac OS X 开机画面 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Mac_OS_X_startup_screen.png) | Apple Inc. | Public domain | 2026-12-12，下载后缩到长边 500 | `096658eaae862144` |
| system755 | `system755.jpg`（1406x1476） | System 7.5.5 更新光盘 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:System_7.5.5_Update_Apple_-_Macintosh.jpg) | Nikopol-h | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1280 | `0cc489cfb92c2b4c` |
| g5_inside | `g5_inside.jpg`（1600x1200） | Power Mac G5 机箱内部（透明导风罩分出的散热区） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:PowerMac_G5_2GHz_inside.JPG) | Tokumeigakarinoaoshima | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `8ec5d3e2f584c82f` |
| imac_g4 | `imac_g4.jpg`（1600x1143） | iMac G4（2002 年 1 月发布） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:IMac_G4_and_keyboard.jpg) | Maxime Bober | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `38b16c370d2cf8cd` |
| core_duo | `core_duo.jpg`（1600x900） | 英特尔 Core Duo 处理器 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Intel_Core_Duo_T2400_20131019.jpg) | Timo Kuusela | CC BY 2.0（[许可全文](https://creativecommons.org/licenses/by/2.0)） | 2026-12-12，下载后缩到长边 1600 | `d39b803eda3e49dc` |
| imac_coreduo | `imac_coreduo.jpg`（1600x1168） | iMac（Core Duo，2006 年 1 月） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:IMac_Core_Duo.JPG) | Tokumeigakarinoaoshima | CC0（[许可全文](http://creativecommons.org/publicdomain/zero/1.0/deed.en)） | 2026-12-12，下载后缩到长边 1600 | `8600fbe7cfbb1c13` |
| macmini_m1 | `macmini_m1.jpg`（1600x797） | Mac mini（M1，2020）背面接口 | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:Mac_mini_2020_(M1)_Anschl%C3%BCsse.jpg) | Gerd Fahrenhorst | CC BY 4.0（[许可全文](https://creativecommons.org/licenses/by/4.0)） | 2026-12-12，下载后缩到长边 1600 | `12d742143188cfe7` |
| fairmont_sf | `fairmont_sf.jpg`（1600x1067） | 旧金山 Fairmont 酒店（1991 年同盟发布会的地点） | 维基共享资源：[页面](https://commons.wikimedia.org/wiki/File:The_Fairmont,_San_Francisco,_CA.JPG) | Basil D Soufi | CC BY-SA 4.0（[许可全文](https://creativecommons.org/licenses/by-sa/4.0)） | 2026-12-12，下载后缩到长边 1600 | `3814e6d2646dd78e` |
| apple_silicon_xcode | `apple_silicon_xcode.jpg`（980x627） | WWDC 2020：Xcode 提示为 Apple 芯片构建 | 苹果新闻稿（2020-06-22）：[页面](https://www.apple.com/newsroom/2020/06/apple-announces-mac-transition-to-apple-silicon/) | Apple Inc. | 再分发权利未解决 | 2026-12-12，下载后缩到长边 1600 | `d38fbd4ab278cc48` |
| k03_130nm | `frames/k03_130nm.jpg`（256x192） | WWDC 2003：130 纳米工艺幻灯片 | 互联网档案馆 · WWDC 2003 主题演讲（2003-06-23）：[页面](https://archive.org/details/2003-06-23-wwdc-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 4434 秒取一帧 | `6c074a59a3d7317d` |
| k03_specs | `frames/k03_specs.jpg`（256x192） | WWDC 2003：规格对比表（Dual 2.0 GHz G5 与 Dual 3.06 GHz Xeon） | 互联网档案馆 · WWDC 2003 主题演讲（2003-06-23）：[页面](https://archive.org/details/2003-06-23-wwdc-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 5274 秒取一帧 | `3da19241e7e6e5f3` |
| k04_25 | `frames/k04_25.jpg`（256x192） | WWDC 2004：2.5 GHz 幻灯片 | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 717 秒取一帧 | `e8d537051d7418d4` |
| k04_chart | `frames/k04_chart.jpg`（256x192） | WWDC 2004：2003 与 2004 主频对比表（Intel 3.2→3.6 GHz，IBM 2.0→2.5 GHz） | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 798 秒取一帧 | `d5d65739a859ee83` |
| k91_powerpc | `frames/k91_powerpc.jpg`（720x480） | 1991 年发布会：PowerPC 要点幻灯片 | 互联网档案馆 · Apple/IBM/Motorola Alliance Press Conference Highlights（1991-10-03）：[页面](https://archive.org/details/ibm-apple-highlights) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 354 秒取一帧 | `e2c6fcde88235b08` |
| k91_kaleida | `frames/k91_kaleida.jpg`（720x480） | 1991 年发布会：Multimedia（Kaleida）幻灯片 | 互联网档案馆 · Apple/IBM/Motorola Alliance Press Conference Highlights（1991-10-03）：[页面](https://archive.org/details/ibm-apple-highlights) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 774 秒取一帧 | `75e7cfddbaefd0b8` |
| k91_taligent | `frames/k91_taligent.jpg`（720x480） | 1991 年发布会：Taligent 幻灯片 | 互联网档案馆 · Apple/IBM/Motorola Alliance Press Conference Highlights（1991-10-03）：[页面](https://archive.org/details/ibm-apple-highlights) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 在第 1016 秒取一帧 | `71279405252aabc5` |
| k04_jobs | `clips/k04_jobs`（36 帧 × 256x192） | WWDC 2004：乔布斯讲话 | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 114 秒起每秒取 12 帧，共 3 秒 | `ea47f9e7372951b0` |
| k03_wide | `clips/k03_wide`（48 帧 × 256x192） | WWDC 2003 全景：大屏上是「World’s Fastest Personal Computer」，台上的乔布斯 | 互联网档案馆 · WWDC 2003 主题演讲（2003-06-23）：[页面](https://archive.org/details/2003-06-23-wwdc-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 6712 秒起每秒取 12 帧，共 4 秒 | `6f499421595a4a2e` |
| k03_promise | `clips/k03_promise`（84 帧 × 256x192） | WWDC 2003：「2 GHz Today」→「3 GHz Within 12 months」的幻灯片（乔布斯原话见 FACTS o6） | 互联网档案馆 · WWDC 2003 主题演讲（2003-06-23）：[页面](https://archive.org/details/2003-06-23-wwdc-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 6719 秒起每秒取 12 帧，共 7 秒 | `be7949a2d72cb22a` |
| k03_inside | `clips/k03_inside`（84 帧 × 256x192） | WWDC 2003 播放的 Power Mac G5 介绍片：打开侧板，机箱内部 | 互联网档案馆 · WWDC 2003 主题演讲（2003-06-23）：[页面](https://archive.org/details/2003-06-23-wwdc-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 6953 秒起每秒取 12 帧，共 7 秒 | `042325a651719406` |
| k04_what | `clips/k04_what`（60 帧 × 256x192） | WWDC 2004：「2.5 GHz」→「3 GHz ?」，乔布斯问 What happened?（FACTS o8） | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 718 秒起每秒取 12 帧，共 5 秒 | `876d4ea618ef70a7` |
| k04_90nm | `clips/k04_90nm`（48 帧 × 256x192） | WWDC 2004 全景：大屏上是「130 → 90 nm」 | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 741 秒起每秒取 12 帧，共 4 秒 | `14a6feece2ac2e1f` |
| k04_wall | `clips/k04_wall`（60 帧 × 256x192） | WWDC 2004：乔布斯说整个行业在 90 纳米撞了墙（FACTS e10） | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 746 秒起每秒取 12 帧，共 5 秒 | `c1b2a39d795d3135` |
| k04_make | `clips/k04_make`（48 帧 × 256x192） | WWDC 2004：「One of these days we’ll make it.」（FACTS e13） | 互联网档案馆 · WWDC 2004 主题演讲（2004-06-28）：[页面](https://archive.org/details/wwdc-2004) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 842 秒起每秒取 12 帧，共 4 秒 | `551cdef6b599dc3e` |
| k05_true | `clips/k05_true`（48 帧 × 480x270） | WWDC 2005 全景：大屏上是「It’s true !」 | 互联网档案馆 · WWDC 2005 主题演讲（2005-06-06）：[页面](https://archive.org/details/wwdc-2005) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 1394 秒起每秒取 12 帧，共 4 秒 | `c86f160aeb9814de` |
| k05_switch | `clips/k05_switch`（78 帧 × 480x270） | WWDC 2005：PowerPC 芯片 → 箭头 → 英特尔芯片（FACTS f1–f2） | 互联网档案馆 · WWDC 2005 主题演讲（2005-06-06）：[页面](https://archive.org/details/wwdc-2005) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 1399 秒起每秒取 12 帧，共 6 秒 | `9e5c09f1fd155648` |
| k05_68k | `clips/k05_68k`（72 帧 × 480x270） | WWDC 2005：摩托罗拉 68K → PowerPC，「1994 - 1996」（FACTS f3） | 互联网档案馆 · WWDC 2005 主题演讲（2005-06-06）：[页面](https://archive.org/details/wwdc-2005) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 1328 秒起每秒取 12 帧，共 6 秒 | `7f342db3fd772b49` |
| k05_perwatt | `clips/k05_perwatt`（120 帧 × 480x270） | WWDC 2005：Performance per Watt 图表逐步画出（FACTS f5–f6） | 互联网档案馆 · WWDC 2005 主题演讲（2005-06-06）：[页面](https://archive.org/details/wwdc-2005) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 1494 秒起每秒取 12 帧，共 10 秒 | `2410e30e24cd1aa4` |
| k91_hall | `clips/k91_hall`（38 帧 × 480x320） | 1991 年同盟发布会全景：台上大屏写着 APPLE · IBM · MOTOROLA | 互联网档案馆 · Apple/IBM/Motorola Alliance Press Conference Highlights（1991-10-03）：[页面](https://archive.org/details/ibm-apple-highlights) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 71 秒起每秒取 12 帧，共 3 秒 | `b88b08429078014b` |
| k91_shake | `clips/k91_shake`（43 帧 × 480x320） | 1991 年同盟发布会：苹果的斯卡利与 IBM 的库勒握手 | 互联网档案馆 · Apple/IBM/Motorola Alliance Press Conference Highlights（1991-10-03）：[页面](https://archive.org/details/ibm-apple-highlights) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 79 秒起每秒取 12 帧，共 3 秒 | `1eeba0e16ee1dd6e` |
| k91_sculley | `clips/k91_sculley`（84 帧 × 480x320） | 1991 年同盟发布会：斯卡利讲「IBM and Apple are defining platform technologies」 | 互联网档案馆 · Apple/IBM/Motorola Alliance Press Conference Highlights（1991-10-03）：[页面](https://archive.org/details/ibm-apple-highlights) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 114 秒起每秒取 12 帧，共 7 秒 | `0567aeaf567f8133` |
| k00_aqua | `clips/k00_aqua`（60 帧 × 384x288） | Macworld 2000：Mac OS X 的结构图，最上面一层是 AQUA（原片第 4672.5 秒起） | 互联网档案馆 · Macworld 旧金山主题演讲（2000-01-05）：[页面](https://archive.org/details/2000-01-05-macworld-san-francisco-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 12 秒起每秒取 12 帧，共 5 秒 | `ce99535dc7712790` |
| k00_desk | `clips/k00_desk`（60 帧 × 384x288） | Macworld 2000：第一次演示的 Aqua 桌面与对话框（原片第 4965 秒起） | 互联网档案馆 · Macworld 旧金山主题演讲（2000-01-05）：[页面](https://archive.org/details/2000-01-05-macworld-san-francisco-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 0 秒起每秒取 12 帧，共 5 秒 | `1e63d750031ec16b` |
| k97_gates | `clips/k97_gates`（48 帧 × 640x480） | Macworld Boston 1997：比尔·盖茨卫星连线出现在大屏上（原片第 1780 秒起） | 互联网档案馆 · Macworld Boston 主题演讲（1997-08-06）：[页面](https://archive.org/details/macworld-boston-1997) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 0 秒起每秒取 12 帧，共 4 秒 | `ea46cad3a80f011d` |
| k97_150m | `clips/k97_150m`（48 帧 × 640x480） | Macworld Boston 1997：「Microsoft · $150 Million Investment」（原片第 1690 秒起） | 互联网档案馆 · Macworld Boston 主题演讲（1997-08-06）：[页面](https://archive.org/details/macworld-boston-1997) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 0 秒起每秒取 12 帧，共 4 秒 | `55b76f3c2ef21529` |
| k97_terms | `clips/k97_terms`（36 帧 × 640x480） | Macworld Boston 1997：协议条目页（Microsoft Office on Macintosh、Internet Explorer Browser……，原片第 1737.6 秒起） | 互联网档案馆 · Macworld Boston 主题演讲（1997-08-06）：[页面](https://archive.org/details/macworld-boston-1997) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 47 秒起每秒取 12 帧，共 3 秒 | `38d3405b110f4a94` |
| k00_genie | `clips/k00_genie`（43 帧 × 384x288） | Macworld 2000：窗口以「神灯」效果缩进 Dock（原片第 6744 秒起；窗口里正在播放的是一段电影预告片，第三方版权，同样未解决） | 互联网档案馆 · Macworld 旧金山主题演讲（2000-01-05）：[页面](https://archive.org/details/2000-01-05-macworld-san-francisco-keynote) | Apple Inc. | 再分发权利未解决 | 2026-12-12，ffmpeg 从第 104 秒起每秒取 12 帧，共 3 秒 | `ff9cfe41cc5ecb5e` |

<!-- materials:end -->

## 策划者对视觉与声音的明确要求

- 「系列使用3D风格」（2026-12-06）
- 「3D视频记得是全3D展示, 而不是一个方向运镜的本质2D. 以3D, 现代的运镜思维, 包括模拟发布会和乔布斯.」「这个系列可以大量搜索, 使用真实素材. 是积极的搜索使用.」「不是可, 而是积极, 这个系列叫XX时代, 就是要那个时代大量的真实素材」（2026-12-06）
- 旧一轮简报（2026-10-21）留有一条：美术设计高度契合那个年代的「果味」，Logo、具体产品图等可以出现。旧稿已删，这里是据删除前的记录转述，没有逐字核对。
