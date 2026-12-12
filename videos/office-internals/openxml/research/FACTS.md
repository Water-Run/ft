# 从包找到工作表

## 对象与解释路径

在一份未加密的 .xlsx 里，按包关系找到工作簿，按表名选中工作表引用，再到工作簿自己的关系中匹配目标。只改一个目标文件的路径，做一次断开、一次修复，最后沿修复的路径读回 A1。

## 取证环境

2026-12-12 在 Windows 本机独立生成无宏样本。读书会及人数是教学设定。以下结论限于表中所述格式和本次样本。官网未标日期的条目以本次访问日为准。

| 环节 | 版本和复查入口 |
|---|---|
| 写入与解读 | Python 3.14.10，XlsxWriter 3.2.9、openpyxl 3.1.5。[01 源码](lab/01_route.py) 与 [结构回显](lab/out_01_route.json) |
| 应用复查 | PowerShell 7.7，桌面 Excel 16.0.17932.21216。[02 只读脚本](lab/02_desktop.ps1) 与 [桌面回显](lab/out_02_desktop.json) |
| 图像 | [原版产品图标及权利说明](MATERIALS.md)。文件内容与坐标来自以上回显，重新排版的画面标明示意。 |

依序运行 01 和 02。样本保存在本集 `out/lab/`。仅在对应应用未启动时运行 02，以免接触其他会话。校验以回显记录的样本哈希和断言为准。断开与接通副本只改包内路径、声明和指向。

## 逐章

| 章节或位置 | 陈述 | 原始出处与定位（结构回显） | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| open | 普通的 .xlsx、.docx、.pptx 都使用 Office Open XML 的 ZIP 包装。本例可以直接列出包内文件。 | parts，ZipFile 实际读取；实验文件不设密码 | [微软支持](<https://support.microsoft.com/en-us/office/vba/open-xml-formats-and-file-name-extensions>) 的 Compact files 与扩展名表、[OPC 基础](<https://learn.microsoft.com/en-us/previous-versions/windows/desktop/opc/open-packaging-conventions-overview>) 的 Existing ZIP-Based Package Formats（2018-05-31） | 2026-12-12 已核 |
| entry | 部件各自承载一部分内容。内容类型表描述该按什么类型读，关系描述从何处指向何处。包级关系中的 officeDocument 指向 xl/workbook.xml。 | cases[0].main、declared、content，01 脚本 follow 对 _rels/.rels 匹配关系类型 | [OPC 基础](<https://learn.microsoft.com/en-us/previous-versions/windows/desktop/opc/open-packaging-conventions-overview>) 的 Parts、Relationships 及 Relationships Parts（2018-05-31），Excel 读回报名表 | 2026-12-12 已核 |
| sheet | 报名是表名。工作簿中它的关系号是 rId1，须在 xl/_rels/workbook.xml.rels 查找。目标 worksheets/sheet1.xml 相对于 xl/workbook.xml 解析。包级 rId1 另有所指。 | cases[0].tab、root_id、rid、rels、target、path | [工作簿结构](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/structure-of-a-spreadsheetml-document>) 的工作表引用（2025-01-14），[按表名定位单元格](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/how-to-retrieve-the-values-of-cells-in-a-spreadsheet>) 中 GetPartById（2025-01-10），openpyxl 回读 | 2026-12-12 已核 |
| rename | 副本将 sheet1.xml 改为 hall.xml，类型表也改名。旧目标缺失。修正关系后，桌面 Excel 仍显示报名和蓝厅。 | cases[1..2] 的 declared、target、found、readback，relocate 函数 | 桌面 results[0..1]、[OPC 关系源和目标](<https://learn.microsoft.com/en-us/previous-versions/windows/desktop/opc/open-packaging-conventions-overview>) | 2026-12-12 已核 |
| outro / 补充 | 工作表中 A1 的类型是 s，值写作 0，应用显示蓝厅。 | cases[0] 和 cases[2] 的 type、value、readback | 桌面两次 A1，[共享字符串](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-the-shared-string-table>)（2025-01-14） | 2026-12-12 已核 |

## 取舍与边界

o1–o7 的“报名”指工作簿中的表名。封面文件夹是 ZIP 的示意，抽出的三个名称是现有路径的节选，包内实际层级以关系和回显为准。

包关系与工作簿关系恰好都用了 rId1。断开的副本只做目标存在性检测，不推断各版 Excel 的修复提示。

## 复核

本轮比对了源文件、回显和桌面应用值。成片未制作，成片复核未做。
