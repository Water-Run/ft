# 补报与缓存

## 对象与解释路径

沿工作表的地址找到格子，结合类型解释数值。再分开看 B3 的公式和缓存。写一个未重算的副本，比较缓存读取与桌面强制重算，决定通知上写多少人。

## 取证环境

2026-12-12 在 Windows 本机独立生成无宏样本。读书会及人数是教学设定。以下结论限于表中所述格式和本次样本。官网未标日期的条目以本次访问日为准。

| 环节 | 版本和复查入口 |
|---|---|
| 写入与解读 | Python 3.14.10，XlsxWriter 3.2.9、openpyxl 3.1.5。[01 源码](lab/01_cache.py) 与 [结构回显](lab/out_01_cache.json) |
| 应用复查 | PowerShell 7.7，桌面 Excel 16.0.17932.21216。[02 只读脚本](lab/02_desktop.ps1) 与 [桌面回显](lab/out_02_desktop.json) |
| 图像 | [原版产品图标及权利说明](MATERIALS.md)。文件内容与坐标来自以上回显，重新排版的画面标明示意。 |

依序运行 01 和 02。样本保存在本集 `out/lab/`。仅在对应应用未启动时运行 02，以免接触其他会话。校验以回显记录的样本哈希和断言为准。原表与《引入 OpenXML》中的原表独立生成，SHA-256 相同。

## 逐章

| 章节或位置 | 陈述 | 原始出处与定位（结构回显） | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| open / values | 原表两批 12、18，共 30。补报副本直接改 B2，变为 19。此时只读缓存合计仍为 30，重算是 31。 | original / edited 的 rows、cached、total，changed 函数仅换一个值 | 桌面 results 的 b2 与 total；[公式与缓存](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-formulas>) 的 CellValue（2025-01-14） | 2026-12-12 已核 |
| values | A1 与 A2 的地址在 r，t="s" 时 v 是共享字符串表的编号。两格的 0 都选中首项蓝厅，A3 的 1 选中合计。也可把文字直接存进格内。 | original.cells、table 与 openpyxl 普通模式逐项对照 | [共享字符串表](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-the-shared-string-table>) 关于索引和内联字符串（2025-01-14）、[读取单元格](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/how-to-retrieve-the-values-of-cells-in-a-spreadsheet>) 的 DataType 分支（2025-01-10） | 2026-12-12 已核 |
| values | 对照副本 B1 的 v 也是 0，未标字符串类型，读回数值零。 | zero.cells.B1、zero.rows[0]，只取该格作对照 | [读取单元格](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/how-to-retrieve-the-values-of-cells-in-a-spreadsheet>) 的空 DataType 分支，openpyxl 读值 | 2026-12-12 已核 |
| formula | B3 的 f 写 SUM(B1:B2)，v 写 30。桌面公式栏带等号。v 是可缺省的缓存，不代表公式已按现有输入重算。 | original.cells.B3、formula、edited.cells.B3，写入器显式提供初始缓存 | 桌面 results.formula；[公式](<https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-formulas>) 的 CellFormula、CellValue（2025-01-14） | 2026-12-12 已核 |
| report | 在受控副本上 Excel 执行 CalculateFull 得 31，两个源文件以只读方式打开且未保存。蓝厅共 31 人作为给通知的文字。 | edited.total 与 02 脚本 CalculateFull、Close | 桌面 results[1].total 及公式按 12 加 19 手工复算 | 2026-12-12 已核 |

## 取舍与边界

按一人一座安排读书会，o4 与 d2 的座位数分别对应旧缓存与重算值。这是本片情境，并非 Excel 的座位功能。

没有改 Excel 的自动计算选项。写入器直接改包造成的旧缓存，不能当成正常编辑时的 Excel 行为。

## 复核

本轮比对了源文件、回显和桌面应用值。成片未制作，成片复核未做。
