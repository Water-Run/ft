# 标题框的位置

## 对象与解释路径

用两张标题外观起初相同的幻灯片，比较页面、版式和母版上实际写入的位置。每次只改一层，验证标题框和普通矩形的顶边。最后把标题读回蓝厅读书会的通知，收回开头的问题。

## 取证环境

2026-12-12 在 Windows 本机独立生成无宏样本。读书会及人数是教学设定。以下结论限于表中所述格式和本次样本。官网未标日期的条目以本次访问日为准。

| 环节 | 版本和复查入口 |
|---|---|
| 写入与解读 | Python 3.14.10，python-pptx 1.0.2、lxml 6.2.1、XlsxWriter 3.2.9、python-docx 1.2.0。[01 源码](lab/01_titles.py) 与 [结构回显](lab/out_01_titles.json) |
| 应用复查 | PowerShell 7.7，桌面 PowerPoint 16.0.17932.21216。[02 只读脚本](lab/02_desktop.ps1) 与 [桌面回显](lab/out_02_desktop.json) |
| 图像 | [原版产品图标及权利说明](MATERIALS.md)。文件内容与坐标来自以上回显，重新排版的画面标明示意。 |

依序运行 01 和 02。样本保存在本集 `out/lab/`。仅在对应应用未启动时运行 02，以免接触其他会话。校验以回显记录的部件哈希和断言为准。

## 逐章

| 章节或位置 | 陈述 | 原始出处与定位（结构回显） | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| open / layers | 两页分别写蓝厅共31人。和读书会安排，页宽 32 厘米、高 18 厘米。标题框顶边起初都在 1 厘米处。 | before.text、size、top，position 函数 | 桌面 results[0].pages，[PresentationML 结构](<https://learn.microsoft.com/en-us/office/open-xml/presentation/structure-of-a-presentationml-document>)（2024-11-26） | 2026-12-12 已核 |
| layers | 标题是有预定用途的占位符。两页都指向 slideLayout6.xml，它再指向 slideMaster1.xml。标题位置可从上层继承，本页直接设置优先。 | before.edges 和 layers，层次依次为两页、版式、母版，y 为原始坐标，null 表示本层没写 | [占位符的继承](<https://python-pptx.readthedocs.io/en/latest/user/placeholders-understanding.html>) 的 Placeholders inherit；[微软版式说明](<https://learn.microsoft.com/en-us/office/open-xml/presentation/working-with-slide-layouts>)（2024-09-18）与两轮桌面实验 | 2026-12-12 已核 |
| master | 母版标题框顶边从 1 改到 4 厘米。第一页随之移动，第二页保留本页写入的 1 厘米。 | before / master 对比 layers、top 与 sha256 | 桌面 results[0..1].pages；[母版中的形状](https://learn.microsoft.com/en-us/office/open-xml/presentation/working-with-slide-masters) 的 CommonSlideData（2024-09-17） | 2026-12-12 已核 |
| layout | 再给版式的标题框指定 2 厘米，母版仍为 4 厘米，两页分别是 2 和 1 厘米。各页自身的 XML 逐字节未改。 | layout.layers、top 与三个版本中 slide1.xml、slide2.xml 的哈希 | 桌面 results[2] 与 python-pptx 重新打开的 top 值 | 2026-12-12 已核 |
| layout / close | 橙色短线是页内的普通矩形，无标题占位符标记。它由预设矩形、偏移和尺寸描述，三轮顶边均距页顶 9 厘米。 | 01 脚本 add_shape 和样本中 prstGeom、ph 断言，三轮 rule | 桌面三轮 ruleCm，另见 [占位符和普通形状](<https://python-pptx.readthedocs.io/en/latest/user/placeholders-understanding.html>) | 2026-12-12 已核 |
| end | 回看时从包级关系进入工作簿，再用工作簿关系定位工作表。两个格子共用一份地点，通知分三段。重建的三个片段合起来与桌面读回的第一页标题相同。 | 本集 [03 重建](lab/03_recap.py) 和 [独立回显](lab/out_03_recap.json)，main、relation、path、cells、runs、title | [工作表引用](https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/structure-of-a-spreadsheetml-document)（2025-01-14）、[共享字符串](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-the-shared-string-table>)（2025-01-14）、[段落与片段](<https://learn.microsoft.com/en-us/office/open-xml/word/structure-of-a-wordprocessingml-document>)（2024-01-12）及桌面 results[2].pages[0].title | 2026-12-12 已核 |

## 取舍与边界

e1–e9 回看教学样本，三份文件分别写入。第一张幻灯片的标题取字于本页、取位置于改版式后的版式。末帧三种字色对应产品，非实际字体颜色。

只讨论样本里标题框的几何位置。对照组是创建时明确写入本页的位置，没有宣称所有手动移动或所有版式都会有相同效果。

## 复核

本轮比对了源文件、回显和桌面应用值。成片未制作，成片复核未做。
