# 通知里的格式

## 对象与解释路径

蓝厅共31人。这句通知中只有数字加粗。比较整句字面搜索和按顺序读取文本节点的结果，再把颜色的来源分成段落样式与局部指定，在 Word 读回三份通知。

## 取证环境

2026-12-12 在 Windows 本机独立生成无宏样本。读书会及人数是教学设定。以下结论限于表中所述格式和本次样本。官网未标日期的条目以本次访问日为准。

| 环节 | 版本和复查入口 |
|---|---|
| 写入与解读 | Python 3.14.10，python-docx 1.2.0、lxml 6.2.1。[01 源码](lab/01_runs.py) 与 [结构回显](lab/out_01_runs.json) |
| 应用复查 | PowerShell 7.7，桌面 Word 16.0.17932.21216。[02 只读脚本](lab/02_desktop.ps1) 与 [桌面回显](lab/out_02_desktop.json) |
| 图像 | [原版产品图标及权利说明](MATERIALS.md)。文件内容与坐标来自以上回显，重新排版的画面标明示意。 |

依序运行 01 和 02。样本保存在本集 `out/lab/`。仅在对应应用未启动时运行 02，以免接触其他会话。校验以回显记录的部件哈希和断言为准。

## 逐章

| 章节或位置 | 陈述 | 原始出处与定位（结构回显） | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| open / pieces | 通知的正文在 word/document.xml。一个 w:p 段落里有三个 w:r 文字片段，各有 w:t 存字。这份样本三个片段拼起来才得到整句。 | before.paragraph、raw_match、runs，01 脚本按节点拼接并与 python-docx 比较 | 桌面 results[0].runs，[WordprocessingML 结构](<https://learn.microsoft.com/en-us/office/open-xml/word/structure-of-a-wordprocessingml-document>) 的基本结构（2024-01-12） | 2026-12-12 已核 |
| pieces | 31 所在片段单独加粗。相同格式不保证文字一定写在同一个片段里。 | before.runs[1].bold，首尾为常规字重 | [文字片段与段落](<https://python-docx.readthedocs.io/en/latest/user/text.html>) 的 Block-level vs. inline objects，微软的 run 定义允许多个片段，未要求合并 | 2026-12-12 已核 |
| style | 正文段落引用 Notice。word/styles.xml 的该样式由蓝色改为绿色，正文部件哈希相同，Word 中三段都变绿，数字仍粗。 | before 和 changed 的 style、color、document_sha256、styles_sha256 | 桌面 results[0..1] 三段 RGB 与字重；[创建段落样式](<https://learn.microsoft.com/en-us/office/open-xml/word/how-to-create-and-add-a-paragraph-style-to-a-word-processing-document>) 的 styleId 和 styles part（2024-02-13） | 2026-12-12 已核 |
| override / outro | 保持绿色段落样式，在中间片段直接指定蓝色，31 变蓝并保持粗体，左右仍绿。该句手工写作汇报标题。 | changed 与 direct 的 styles_sha256、runs[1].direct | 桌面 results[2]；[python-docx 字体色](<https://python-docx.readthedocs.io/en/latest/user/text.html>) 的 Font color | 2026-12-12 已核 |

## 取舍与边界

d1–d4 用相同的文字作为汇报标题是活动的情境，不宣称 Office 自动同步两个文件。文中的搜索目标是正文 XML 的连续原文。

只处理没有域、修订、表格和换行的正文段落。原始 XML 连续字符串搜索与 Word 的查找功能是两个操作。

## 复核

本轮比对了源文件、回显和桌面应用值。成片未制作，成片复核未做。
