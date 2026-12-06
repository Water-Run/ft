# 讲解对象的材料

讲解对象自己的视觉材料，供设计取用（经验规则 F16）。每一项写明取自哪里、怎样取得、取得的日期。这里只记**材料与约束**，不写怎么用——用法由制作方在 README 的「设计」里决定（`docs/roles.md` 第 3 节）。

本集的对象是闪存。本片需要的真实素材是闪存出现前后那些具体实物：闪存的前身、闪存芯片本身、装着闪存的各类卡与盘，以及拆开之后能看见 NAND 芯片的内部。

## 真实照片（15 张）

全部取自 Wikimedia Commons，许可为公有领域、CC0、CC BY 或 CC BY-SA，无 NC / ND 项。图片为 1280 像素宽的缩略图（原图链接与原图 SHA-1 记在 `research/materials.json`）。下载脚本：`tools/fetch_materials.py`，只用 Python 标准库，可重复运行。

| 文件 | 内容 | 作者 | 许可 | 来源 | 取得日期 |
|---|---|---|---|---|---|
| `eprom-chip.jpg` | EPROM 可擦除只读存储器芯片实物，闪存的前身形态（整片擦除后重写） | WestonChants | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:EPROM_Chip.jpg) | 2026-12-07 |
| `flash-rom-chip-25p20.jpg` | ST Micro 25P20 闪存 ROM 芯片特写，片上可见厂商标识与型号 | Travis Goodspeed | CC BY 2.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:25P20_Flash_ROM,_ST_Micro_(5068788301).jpg) | 2026-12-07 |
| `compactflash-sandisk-8mb.jpg` | SanDisk 为尼康相机做的 8 MB CompactFlash 卡，开壳状态，可见 SanDisk 与 CF 标志 | Threecharlie | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:SanDisk_CompactFlash_card_8MB_for_Nikon.jpg) | 2026-12-07 |
| `sd-card-toshiba-16mb.jpg` | 东芝 16 MB SD 卡，早期 SD 卡实物 | Raimond Spekking | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:16_MB_SD_Card,_Toshiba-2724.jpg) | 2026-12-07 |
| `sd-card-sandisk-128mb.jpg` | SanDisk 128 MB SD 卡 | Mister rf | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:SanDisk_128MB_SD_card.jpg) | 2026-12-07 |
| `sd-card-samsung-pro-plus-512gb.jpg` | 三星 PRO Plus 512 GB SD 卡正面（2021 版） | Dinkun Chen | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:SAMSUNG_SD_CARD_PRO_PLUS_512_GB_(2021_EDITION)_FRONT.jpg) | 2026-12-07 |
| `sd-card-size-comparison.jpg` | SD 卡、microSD 卡与一枚美分的尺寸对照 | Nashucks | CC0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:Size_comparison_of_SD_card,_microSD_card,_and_dime.jpg) | 2026-12-07 |
| `microsd-2gb.jpg` | microSD 卡特写，焦点合成，侧面可见厚度 | Afrank99 | CC BY-SA 3.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:MicroSD_card_2GB_focus-stacked.jpg) | 2026-12-07 |
| `usb-flash-drive-sandisk-cruzer.jpg` | SanDisk Cruzer 4 GB U 盘，ThumbDrive 造型 | Evan-Amos | Public domain | [Commons 文件页](https://commons.wikimedia.org/wiki/File:SanDisk-Cruzer-USB-4GB-ThumbDrive.jpg) | 2026-12-07 |
| `usb-flash-drive-disgo-16mb.jpg` | Disgo 16 MB U 盘，早期小容量 U 盘 | Towel401 | Public domain | [Commons 文件页](https://commons.wikimedia.org/wiki/File:16Mb_Disgo_flash_drive.jpg) | 2026-12-07 |
| `usb-flash-drive-1tb.jpg` | 1 TB 容量 U 盘 | EU+Mexico | CC0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:USB_flash_drive,_1TB.jpg) | 2026-12-07 |
| `usb-flash-drive-interior.jpg` | 拆开的 U 盘内部，可见 NAND 闪存芯片、控制器芯片与 USB 接头 | Killarnee | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:Dynet_USB_flash_drive_-_device_interior_-_03.jpg) | 2026-12-07 |
| `nand-chip-samsung-k9f1g08u0d.jpg` | 三星 K9F1G08U0D NAND 闪存芯片特写，可读到丝印型号 | Raimond Spekking | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:Epson_H428B_-_board_1_-_Samsung_K9F1G08U0D-2728.jpg) | 2026-12-07 |
| `hdd-samsung-120gb.jpg` | 三星 HM121HC 120 GB 机械硬盘（IDE 接口；Commons 标注为 2.5 英寸硬盘）。原登记误写成「1.8 英寸固态硬盘」，2026-12-07 更正 | Sadenäyttely | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:Samsung_120GB_HM121HC.jpg) | 2026-12-07 |
| `ssd-m2-patriot-viper.jpg` | M.2 2230 M-key NVMe 固态盘与 microSD 卡并置比较 | Phiarc | CC BY-SA 4.0 | [Commons 文件页](https://commons.wikimedia.org/wiki/File:M.2_2230_M-key_SSD_in_comparison_with_Micro-SD_card.jpg) | 2026-12-07 |

许可链接：CC BY-SA 4.0 <https://creativecommons.org/licenses/by-sa/4.0>；CC BY-SA 3.0 <https://creativecommons.org/licenses/by-sa/3.0>；CC BY 2.0 <https://creativecommons.org/licenses/by/2.0>；CC0 <http://creativecommons.org/publicdomain/zero/1.0/deed.en>。公有领域项按其自身声明使用。

## 对象自身的标识与材料（取自官方页面）

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| SD 卡标志 | SD 标志（由松下与东芝沿用 Super Density Disc 的字形设计） | [Wikipedia: SD card](https://en.wikipedia.org/wiki/SD_card)「Origins and standardization」 | 网页原文，2026-12-07 |
| SD 卡尺寸 | 标准 SD 32 × 24 × 2.1 mm；miniSD 21.5 × 20 × 1.4 mm；microSD 15 × 11 × 1 mm | [Wikipedia: SD card](https://en.wikipedia.org/wiki/SD_card) infobox | 网页原文，2026-12-07 |
| microSD 体积 | 面积略多于 1.5 cm²，厚度不到 1 mm | [Wikipedia: Flash memory](https://en.wikipedia.org/wiki/Flash_memory)「Later developments」 | 网页原文，2026-12-07 |
| CompactFlash 尺寸与形态 | Type I 43 × 36 × 3.3 mm；Type II 43 × 36 × 5 mm | [Wikipedia: CompactFlash](https://en.wikipedia.org/wiki/CompactFlash) infobox | 网页原文，2026-12-07 |
| SD 卡的物理层 | SDHC 4–32 GB；SDXC 至 2 TB；SDUC 至 128 TB | [Wikipedia: SD card](https://en.wikipedia.org/wiki/SD_card) infobox | 网页原文，2026-12-07 |
| 三星 990 PRO 规格 | M.2 2280，80 × 22 × 2.3 mm；Samsung V-NAND TLC；顺序读 7,450 MB/s；TRIM 与自动垃圾回收 | [三星官网产品页](https://www.samsung.com.cn/memory-storage/nvme-ssd/990-pro-2tb-nvme-pcie-gen-4-mz-v9p2t0bw/) | 网页原文，2026-12-07 |
| Kingston microSD 规格 | Canvas Go! Plus：容量至 1 TB，读 200 MB/s，写 160 MB/s | [Kingston 官网产品页](https://www.kingston.com/en/memory-cards/canvas-go-plus-microsd-card) | 网页原文，2026-12-07 |

## 策划者对视觉与声音的明确要求

策划者 2026-12-06 原话（见本片 README「简报」）：

> 自主发挥, 实现存储介质 的视频. 三个视频同步开发, 画风一致, 内容连续. 画面3D, 富有质感. 必要的部分, 比如有历史质感的, 体现: 使用真实的素材等.

其中「使用真实的素材」落在本表：历史段落可用的真实照片即上列 15 张；其余内容由制作方按系列约定的三维「标本台」方案自行设计。
