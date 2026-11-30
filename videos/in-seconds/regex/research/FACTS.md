# 事实出处

画面与旁白里的每一项事实都要有出处。优先级：亲手做实验取得的数据 > 源码 > 官方文档 > 其他。做法见仓库 `docs/guides/research.md`。

- 取证日期：2026-11-30（制作方 Claude Opus 5.5）
- 对象：正则表达式。演示用 Python 3.14.10 的 `re` 模块；对照 Node.js v24.21.0 的 JavaScript 正则、GNU grep 3.0
- 示例文字是虚构的（`research/lab/texts.py`），不含真实单号与个人信息

## 环境与版本

| 项 | 版本 | 获取方式 |
|---|---|---|
| 系统 | Windows 11（Git Bash 下运行实验脚本） | 本机 |
| Python | 3.14.10，`re` 模块 2.2.1 | 本机安装；`out_01_build.txt` 第 1 行 |
| Node.js | v24.21.0 | 本机安装；`out_04_tools.txt` |
| GNU grep | 3.0（Git for Windows 自带） | `out_04_tools.txt` |
| Kleene 备忘录 | RAND RM-704，扫描 PDF，101 页，SHA-256 `26a477bb5f6e099dd9bf5b2632d5fbebcd3bfd6946fffc71394184f8aa48098a` | https://www.rand.org/content/dam/rand/pubs/research_memoranda/2008/RM704.pdf（产品页 https://www.rand.org/pubs/research_memoranda/RM704.html）。PDF 不入库，按需放 `research/_src/` |

实验回显在 Windows 上生成，换行为 CRLF，按仓库约定逐字节保存。

## 对象与解释路径

正则表达式用一行符号描述「一类文字的样子」，而不是一个固定的词（K1）。普通字符只匹配它自己；`\d` 匹配任意一个数字；`{m}` 让前面一项重复 m 次（K1）。把日期的样子「四个数字、横杠、两个数字、横杠、两个数字」写出来就是 `\d{4}-\d{2}-\d{2}`（L1）。

一次完整的查找（L2）：从左往右，在每个起点试着把正则逐段对上；某一段对不上，这个起点失败，换下一个起点；全部对上就记下一处，并从这一处的结尾接着找（`finditer` 返回不重叠的结果，K2）。示例文字里，订单号 `730261` 的前四位能对上 `\d{4}`，第五段要 `-` 却遇到 `6`，于是失败；两个日期各自十段全部对上。

边界：正则只看字符的样子，`2026-13-45` 同样匹配；日期是否存在要另外检查（L3）。

来历：1951 年 Kleene 在 RAND 备忘录 RM-704 里研究 McCulloch–Pitts 神经元网络能响应哪些「事件」，用「或」（∨）、「接着」（并列 EF）、`E*F`（E 连续出现零次或多次，再接 F）从简单事件拼出「正则事件」，并在括号里写「欢迎提议更贴切的名称」（H1–H4）。今天正则里的 `*` 同样表示零次或多次（K1）；维基百科把正则表达式的起源记为 Kleene 1951 年的「regular events」，`*` 记为源自 Kleene star（H5）。

未弄清、不进旁白：Thompson 1968 年论文的原文（ACM 页面与镜像均 403/404，未读到）；grep 名字的由来（只有二手材料）。

## 逐章

### open

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1 | Ctrl+F 搜一个写死的词 | 常识性操作描述；VS Code 文档「Find and Replace」：查找控件另有「Regular Expression」选项，即缺省按字面查找（V1） | — | VS Code 文档，页面更新 2026-11-25 | 2026-11-30 已核 |
| o2–o3 | 日期很多，不能逐个搜 | 叙述，无事实断言 | — | — | — |

### what

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| w1–w2 | 正则描述的是一类文字的样子 | K1：「Most ordinary characters … simply match themselves」；特殊字符描述字符集合与重复 | L1 实测 | Python 3.14.10 | 2026-11-30 已核 |
| w3–w5、画面 | 日期的样子写成 `\d{4}-\d{2}-\d{2}` | L1：该模式在 T1 上恰好找到两个日期 | L4：Node.js 与 grep -P 结果相同 | 同上 | 2026-11-30 已核 |
| w7 | 编辑器的搜索框认正则 | V1：VS Code 文档「Tip: VS Code also supports regular expression searching in the search box.」；查找控件有「Regular Expression」选项 | V2：Notepad++ 用户手册查找对话框的 Search Mode「Regular Expression: Uses the Boost regular expression engine …」；V3：IntelliJ IDEA 2026.3 帮助「Click [the Regex icon] to enable regular expressions.」 | VS Code 文档更新 2026-11-25；Notepad++ 手册 v8.9.9；IntelliJ IDEA 2026.3 | 2026-11-30 已核 |
| w7 | Python、JavaScript 认这种写法 | L1（Python `re`）、L4（Node.js `String.prototype.match`）对同一模式给出相同结果 | 两种实现互证 | Python 3.14.10、Node.js v24.21.0 | 2026-11-30 已核 |

### build

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| b1 | 示例文字：一个订单号、两个日期 | `research/lab/texts.py` 的 T1 | — | 虚构示例 | — |
| b2 | `2026` 只匹配它自己，找到两处 | `out_01_build.txt`：`pattern '2026': 2 match(es)`，[12,16) 与 [26,30) | K1「ordinary characters … match themselves」 | Python 3.14.10 | 2026-11-30 已核 |
| b3 | `\d` 代表任意一个数字 | K1：「\d Matches any decimal digit」 | L1 | 同上 | 2026-11-30 已核 |
| b4 | 每个数字单独亮起 | `out_01_build.txt`：`pattern '\\d': 22 match(es)`，每处长度为 1 | — | 同上 | 2026-11-30 已核 |
| b5 | `{4}` 表示前面一项重复四次 | K1：「{m,n} Matches from m to n repetitions of the preceding RE」（`{m}` 为恰好 m 次） | L1 | 同上 | 2026-11-30 已核 |
| b6 | 找到连着的四个数字，订单号前四位混入 | `out_01_build.txt`：`pattern '\\d{4}': 3 match(es)`，含 [3,7) `'7302'` | — | 同上 | 2026-11-30 已核 |
| b7–b8 | 补全后只剩两个日期；订单号那四位（7302）后面是 6，不是横杠 | `out_01_build.txt`：`\d{4}-` 起订单号即不再出现；完整模式 2 处：`2026-11-28`、`2026-12-01` | L4 | 同上 | 2026-11-30 已核 |

### scan

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| e1 | 从左往右，在每个位置试着对上 | K2：`re.search`「Scan through string looking for the first location where the regular expression pattern produces a match」（docs.python.org，3.15.2 文档）；本机 docstring「Scan through string looking for a match」（`out_05_docs.txt`） | L2：`Pattern.match(text, pos)` 逐个起点实测 | Python 3.14.10；文档 2026-11-30 读取 | 2026-11-30 已核。说明：实际引擎会做优化，旁白讲的是匹配的语义 |
| e2 | 第一个字不是数字，第一段就失败 | `out_02_scan.txt`：`0 '订' fail depth= 0` | — | 同上 | 2026-11-30 已核 |
| e3–e4 | 订单号前四段对上，第五段要横杠却是 6 | `out_02_scan.txt`：`3 '7' fail depth= 4 want='-' got='6'` | — | 同上 | 2026-11-30 已核 |
| e5 | 对不上就从下一个位置重来 | `out_02_scan.txt`：失败后起点加 1 | — | 同上 | 2026-11-30 已核 |
| e6 | 十段全部对上，记下一处，从它后面接着找 | `out_02_scan.txt`：`12 '2' MATCH '2026-11-28' depth=10`，下一行起点为 22；K2：`finditer`「all non-overlapping matches」（`out_05_docs.txt`） | — | 同上 | 2026-11-30 已核 |
| e7 | 结果是两个日期 | `out_02_scan.txt` 末行 `finditer: [(12, 22, '2026-11-28'), (26, 36, '2026-12-01')]` | L4 | 同上 | 2026-11-30 已核 |
| 画面 | 「十段」：`\d{4}-\d{2}-\d{2}` 展开为 4+1+2+1+2 = 10 段 | `out_02_scan.txt` 第 2 行 `pieces` | — | — | 2026-11-30 已核 |

### tools

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| t1 | `.` 任意一个字符；`+` 一次或多次 | K1：「"." Matches any character except a newline」「"+" Matches 1 or more」 | `out_03_more.txt`：`2026-1.` → `2026-11`、`2026-12`；`\d+` → `730261` 等 7 处 | Python 3.14.10 | 2026-11-30 已核。画面注「换行除外」时用 K1 原意 |
| t2 | `[]` 其中任选一个；`|` 或者 | K1：「[] Indicates a set of characters」「A\|B … match either A or B」 | `out_03_more.txt`：`2026-1[12]`、`发货\|送达` | 同上 | 2026-11-30 已核 |
| t3 | `*` 零次或多次 | K1：「"*" Matches 0 or more (greedy) repetitions of the preceding RE」 | `out_03_more.txt`：`\d*` 含空匹配 | 同上 | 2026-11-30 已核 |
| h1 | 1951 年，数学家 Kleene 的一份备忘录 | H1：RM-704 封面「Representation of Events in Nerve Nets and Finite Automata / S. C. Kleene / RM-704 / 15 December 1951」（PDF 第 1 页） | RAND 产品页「Published 1951」 | — | 2026-11-30 已核（看过扫描页） |
| h2 | 研究神经元网络能对哪些事件做出反应 | H2：RM-704 Summary「To what kinds of events can a McCulloch-Pitts nerve net respond by firing a certain neuron?」（PDF 第 4 页） | RAND 产品页摘要同文 | — | 2026-11-30 已核 |
| h3–h4 | 用「或」「接着」「零次或多次」三种运算拼出事件；星号是零次或多次 | H3：RM-704 第 48 页（PDF 第 51 页）：「Our class of regular events will be defined inductively, starting with the definite events, and using three operations E∨F, EF, E*F」；E∨F「occurs if E occurs or F occurs」；EF「E having just occurred preceded immediately by F having occurred」。第 49 页（PDF 第 52 页）：「by E*F we shall mean the event which consists of zero or more consecutive occurrences of E preceded by one of F」 | H5 | — | 2026-11-30 已核（第 48、49 页看过扫描页） |
| h5–h6 | 叫作「正则事件」，并欢迎提议更贴切的名称 | H4：RM-704 第 46 页（PDF 第 49 页）§7.1：「We shall presently describe a class of events which we will call "regular events." (We would welcome any suggestions as to a more descriptive term.)」 | H5：维基百科「Regular expressions originated in 1951, when mathematician Stephen Cole Kleene described regular languages using his mathematical notation called regular events.」 | — | 2026-11-30 已核 |

### edge

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| x1–x2 | `2026-13-45` 照样匹配 | `out_03_more.txt`：`'\\d{4}-\\d{2}-\\d{2}' on '截止 2026-13-45': [(3, 13, '2026-13-45')]` | L4：Node.js、grep -P、grep -E `[0-9]` 版本同样匹配 | Python 3.14.10 等 | 2026-11-30 已核 |
| x3 | 日期是否存在要另外检查 | `out_03_more.txt`：`datetime.date(2026, 13, 45) -> ValueError: month must be in 1..12, not 13` | — | 同上 | 2026-11-30 已核 |

### end

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c1–c2 | 总结 | 复述 w1–w2、e1 | — | — | — |

## 出处编号

| 编号 | 出处 |
|---|---|
| K1 | 本机 Python 3.14.10 `re` 模块的文档字符串（`python -c "import re; print(re.__doc__)"`，与源码 `Lib/re/__init__.py` 一同发布） |
| K2 | https://docs.python.org/3/library/re.html 的 `re.search`（3.15.2 文档，2026-11-30 读取）；本机 docstring 见 `out_05_docs.txt` |
| L1 | `research/lab/01_build.py` → `out_01_build.txt` |
| L2 | `research/lab/02_scan.py` → `out_02_scan.txt` |
| L3 | `research/lab/03_more.py` → `out_03_more.txt` |
| L4 | `research/lab/04_tools.sh` → `out_04_tools.txt` |
| V1 | https://code.visualstudio.com/docs/editor/codebasics ，「Find and Replace」与「Search across files」两节（页面更新 2026-11-25，2026-11-30 读取） |
| V2 | https://npp-user-manual.org/docs/searching/ （Notepad++ 用户手册，v8.9.9，2026-11-30 读取） |
| V3 | https://www.jetbrains.com/help/idea/tutorial-finding-and-replacing-text-using-regular-expressions.html （IntelliJ IDEA 2026.3 Help，2026-11-30 读取） |
| H1–H4 | S. C. Kleene, *Representation of Events in Nerve Nets and Finite Automata*, RAND RM-704, 15 December 1951，扫描 PDF（见「环境与版本」），页码为备忘录自身页码 |
| H5 | https://en.wikipedia.org/wiki/Regular_expression 「History」节；https://en.wikipedia.org/wiki/Regular_expression 「Formal definition」节「* (derived from the Kleene star)」（2026-11-30 读取） |

## 取证中发现、没有进入成片的事实

- 写法不处处通用：GNU grep 3.0 的 `-E` 模式里，`\d` 不表示数字，只匹配字母 `d`；`\d{4}-\d{2}-\d{2}` 在 T1 上无结果（exit=1），改写成 `[0-9]{4}-[0-9]{2}-[0-9]{2}` 或用 `-P` 才找到日期（`out_04_tools.txt`）。只在一个 grep 版本上实测，GNU grep 手册与 NEWS 未读到（429/502），所以不进旁白。
- Python 的 `\d` 在字符串模式下缺省匹配全部 Unicode 数字，加 ASCII 标志才等于 `[0-9]`（K1）。
- `\d*` 会在每个非数字位置产生空匹配（`out_03_more.txt`）。
- Ken Thompson 1968 年在 CACM 发表 *Regular expression search algorithm*（11(6):419–422），把正则用于 QED 编辑器：只读到 Russ Cox 的二手转述（https://swtch.com/~rsc/regexp/regexp1.html）与维基百科，论文原文未读到。

## 复核

未做。
