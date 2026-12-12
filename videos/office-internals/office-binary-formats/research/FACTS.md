# 旧工作簿里的文字

## 对象与解释路径

同一张报名表保存成两种文件。旧表从目录定位 Workbook 流，按记录类型、长度解出 A1 与 A2，沿编号找到同一份“蓝厅”。新表直接用 ZIP 工具列出工作簿和工作表。只比较定位内容的方式，不据此推断微软的产品决策。

## 取证环境

2026-12-12 在 Windows 本机独立生成无宏样本。读书会及人数是教学设定。以下结论限于表中所述格式和本次样本。官网未标日期的条目以本次访问日为准。

| 环节 | 版本和复查入口 |
|---|---|
| 写入与解读 | Python 3.14.10，xlwt 1.3.0、olefile 0.47、xlrd 2.0.2、XlsxWriter 3.2.9。[01 源码](lab/01_records.py) 与 [结构回显](lab/out_01_records.json) |
| 应用复查 | PowerShell 7.7，桌面 Excel 16.0.17932.21216。[02 只读脚本](lab/02_desktop.ps1) 与 [桌面回显](lab/out_02_desktop.json) |
| 图像 | [原版产品图标及权利说明](MATERIALS.md)。文件内容与坐标来自以上回显，重新排版的画面标明示意。 |

依序运行 01 和 02。样本保存在本集 `out/lab/`。仅在对应应用未启动时运行 02，以免接触其他会话。校验以回显记录的样本哈希和断言为准。

## 逐章

| 章节或位置 | 陈述 | 原始出处与定位（结构回显） | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| open | 读书会两批报名都在蓝厅。两份表的 A1、A2 都显示蓝厅，B 列依次为 12 和 18。旧样本是 Excel 97–2003 的 .xls 二进制工作簿。 | rows、format、biff 与 files，xlrd 报 80（BIFF8） | 桌面读回两表，另见 [Excel 文件格式](<https://support.microsoft.com/en-us/excel/file-formats-that-are-supported-in-excel>) 的 Excel 97–2003 Workbook 行（访问日） | 2026-12-12 已核 |
| stream | 本例的 .xls 是复合文件，可按名称取出数据流。工作簿信息在 Workbook 流里。 | streams，olefile 读流后取记录 | [MS-CFB 介绍](<https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-cfb/50708a61-81d9-49c8-ab9c-43c98a795242>) 与 [MS-XLS §1.3](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/b0bd153a-9fad-456e-ac69-af652e6ef021)（2022-02-15），[§2.1.2](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/f67ac5ed-b0a7-4b2c-9b7a-28933eeaac7e)（2019-02-14） | 2026-12-12 已核 |
| stream | 同一时期的二进制 .doc、.ppt 也采用复合文件，分别包含 WordDocument 和 PowerPoint Document 数据流。 | [MS-DOC 文件结构](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-doc/4eaddc8f-4abd-43bb-8fd4-aef9c6121737)、[WordDocument](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-doc/d7fae142-670d-4cd5-869a-708366984a71) 和 [MS-PPT 数据流](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-ppt/1fc22d56-28f9-4818-bd45-67c2bf721ccf) | 美国国会图书馆格式档案的结构说明 [DOC](https://www.loc.gov/preservation/digital/formats/fdd/fdd000509.shtml)、[PPT](https://www.loc.gov/preservation/digital/formats/fdd/fdd000511.shtml)，限 97–2003 系列，未另做两个旧格式的实验 | 2026-12-12 已核 |
| stream | 记录前两字节是类型，后两字节是数据长度。这里 FD 00 是 LabelSst，0A 00 表示随后的 10 字节，按小端序解读。 | labels[].hex、length 与偏移，01 脚本按长度走到下一条记录 | [MS-XLS §2.1.4](<https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/170e90ce-87d7-4758-9331-dcf14cd72388>) 的 record type / size，[字节序](<https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/bc969080-8cb9-4dfe-afc0-059dfc43cd56>)（2020-10-15），xlrd 读回两个地址 | 2026-12-12 已核 |
| index | 两条记录的行号不同，末四字节的索引都是 0。编号从 0 起，SST 的第一项就是蓝厅。这个流里这串文字只有一份。 | labels、sst、UTF-16LE 次数断言，偏移以流首为零点 | [MS-XLS §2.4.149 isst](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/3f52609d-816f-44a7-aad1-e0fe2abccebd) 和 [§2.4.265 cstTotal / cstUnique](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/b6231b92-d32e-4626-badd-c3310a672bab)（2019-02-14），桌面结果 A1、A2 | 2026-12-12 已核 |
| outro | 同一内容写成普通 .xlsx 后，ZIP 可列出 xl/workbook.xml、xl/worksheets/sheet1.xml 和 xl/sharedStrings.xml。旧样本不是 ZIP。 | files[].zip、parts 及两个文件头 | [微软关于 Office Open XML 的说明](<https://support.microsoft.com/en-us/office/vba/open-xml-formats-and-file-name-extensions>) 中 Compact files 与扩展名表，[SpreadsheetML 结构](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/structure-of-a-spreadsheetml-document>)（2025-01-14） | 2026-12-12 已核 |
| A1、A2、B2 | 文件头前三个字节是 D0 CF 11。记录的行号、列号、格式编号各占 2 字节，后两条格式编号均为 17。该样本中文字的 UTF-16LE 字节为 DD 84 85 53。 | files[0].signature、labels[].hex、style、sst.hex，生成时逐字段解码断言 | xlrd 独立读取两个格式索引。[MS-XLS Cell](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/6bb50f66-faf0-48f9-b6a9-f0f452a77598)（2019-02-14）、[IXFCell](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/f9bc4767-4570-4f60-9a8e-6fd3f32ddf3b)（2019-03-21），与 Excel 读回文字核对 | 2026-12-12 已核 |

## 取舍与边界

片头三份文件是系列的叙事设定。保存窗口和指针为原创示意。位串取自样本头部，不能拿它定位单元格。

旧样本里工作表的文本索引可以跨记录引用，片中不展开扇区链、格式索引和续记录。两份文件由不同的写入器生成，未做体积和性能归因。

## 复核

本轮比对了源文件、回显和桌面应用值。成片未制作，成片复核未做。
