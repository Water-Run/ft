# 事实出处

画面与旁白里的每一项事实都要有出处。优先级：亲手做实验取得的数据 > 源码 > 官方文档 > 其他。做法见仓库 `docs/guides/research.md`。

- 取证日期：2026-11-30（第 1 稿）；2026-12-01 补历史、地位、有趣与争议（第 2 稿）；2026-12-05 第 3 稿补「八种分法」的计数实验（`research/lab/09_groups.py`），同日核对 r2 画面新增说法的出处（见「复核」）；2026-12-06 补「引擎按什么顺序试」的实验（`research/lab/10_order.py`、`10_order.js`、`10_order.php`），并据以核对 r2 回溯段的画面顺序（见「复核」）。制作方 Claude Opus 5.5（第 1–2 稿）、MiniMax M4（第 3 稿与 r2）；第 2 稿的网页取证由三个同型号子任务读取并存档到 `research/_src/`（不入库），关键引文由制作方对照存档文件抽查（下表「核查」一栏注明）
- 对象：正则表达式。演示用 Python 3.14.10 的 `re` 模块；对照 Node.js v24.21.0 的 JavaScript 正则、GNU grep 3.0；PHP 8.5.12 的 PCRE 10.44 只用于 L9 的顺序对照
- 示例文字是虚构的（`research/lab/texts.py`），不含真实单号与个人信息

## 环境与版本

| 项 | 版本 | 获取方式 |
|---|---|---|
| 系统 | Windows 11（Git Bash 下运行实验脚本；10 在 PowerShell 7.6.10 下运行） | 本机 |
| Python | 3.14.10，`re` 模块 2.2.1 | 本机安装；`out_01_build.txt` 第 1 行 |
| Node.js | v24.21.0（V8 13.6.233.17-node.53） | 本机安装；`out_04_tools.txt`、`out_07_backtrack_node.txt` |
| GNU grep | 3.0（Git for Windows 自带） | `out_04_tools.txt` |
| PHP（PCRE） | 8.5.12，PCRE 10.44（2024-06-07） | 本机安装；`out_10_order_php.txt` 第 1 行 |
| Kleene 备忘录 | RAND RM-704，扫描 PDF，101 页，SHA-256 `26a477bb5f6e099dd9bf5b2632d5fbebcd3bfd6946fffc71394184f8aa48098a` | https://www.rand.org/content/dam/rand/pubs/research_memoranda/2008/RM704.pdf（产品页 https://www.rand.org/pubs/research_memoranda/RM704.html）。PDF 不入库，按需放 `research/_src/` |
| Thompson 1968 | CACM 11(6):419–422 的期刊扫描页，4 页 | https://www.oilshell.org/archive/Thompson-1968.pdf（ACM DL 返回 403）；PDF 元数据指向 `doi.acm.org/10.1145/363347.363387`。文字层是两栏交错的 OCR，引文按第 419 页的扫描图核对 |

实验回显在 Windows 上生成：Python 的回显换行为 CRLF，Node.js 与 PHP 的回显为 LF（与 `out_07_backtrack_node.txt` 相同），按仓库约定逐字节保存。回溯实验（06、07）的耗时随机器负载变化：同一台机器上 n=24 的最快一次在不同时刻测得约 1 秒到 5 秒；**每多一个 a 耗时约翻一倍**这一比例在各次运行中稳定（n=17→24 相邻比值 1.7–2.1），旁白只用这个比例，画面上的毫秒数取 `out_06_backtrack.txt` 这一次。

## 对象与解释路径

正则表达式用一行符号描述「一类文字的样子」，而不是一个固定的词（K1）。普通字符只匹配它自己；`\d` 匹配任意一个数字；`{m}` 让前面一项重复 m 次（K1）。把日期的样子「四个数字、横杠、两个数字、横杠、两个数字」写出来就是 `\d{4}-\d{2}-\d{2}`（L1）。

一次完整的查找（L2）：从左往右，在每个起点试着把正则逐段对上；某一段对不上，这个起点失败，换下一个起点；全部对上就记下一处，并从这一处的结尾接着找（K2）。

来历：1951 年 Kleene 在 RAND 备忘录 RM-704 里研究神经元网络能响应哪些「事件」，用「或」「接着」「零次或多次」三种运算拼出「正则事件」，并欢迎提议更贴切的名称（H1–H4）；今天正则的标准定义仍是连接、或、星号三种运算（WK）。Thompson 在贝尔实验室把正则用进文本编辑器的搜索（R1），1968 年在 CACM 发表做法，并写明以往的搜索算法要回溯、他的做法是并行的、因而极快（T1）。grep 是他把这段识别程序单独拿出来做的，名字取自编辑器命令 g/re/p（M1、U1）。

地位：Perl 让「正则」的本事越来越多，别的语言纷纷借用（W1、E1、P1）；今天 POSIX 标准、JavaScript 规范、Java、数据库、Excel 都支持（X1–X6）。Perl 的作者自己说，这些「正则」和真正的正则只沾一点边（W1）。

争议：「两个问题」的玩笑（Z1）；按 RFC 822 校验邮箱的一条正则长 6343 个字符（PW）；回溯引擎遇到某些写法会把各种对法挨个试，耗时随输入长度成倍增长（L6、L7、RC）；Cloudflare 2019 年因一条回溯失控的正则全网报错 27 分钟，对策之一是改用有运行时间保证的引擎（CF）。

## 逐章

### open

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1 | Ctrl+F 搜一个写死的词 | 常识性操作描述；VS Code 文档「Find and Replace」：查找控件另有「Regular Expression」选项，即缺省按字面查找（V1） | — | VS Code 文档，页面更新 2026-11-25 | 2026-11-30 已核 |
| o2–o4 | 不说找哪个词、只说长什么样，这种说法叫正则表达式 | K1：「Most ordinary characters … simply match themselves」；特殊字符描述字符集合与重复 | L1 | Python 3.14.10 | 2026-11-30 已核 |

### what

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| w1 | 示例文字；`2026` 只匹配它自己，只找得到这个年份（两处） | `research/lab/texts.py` 的 T1；`out_01_build.txt`：`pattern '2026': 2 match(es)`，[12,16) 与 [26,30) | K1「ordinary characters … match themselves」 | 同上 | 2026-11-30 已核 |
| w2 | `\d` 代表任意一个数字 | K1：「\d Matches any decimal digit」 | L1 | 同上 | 2026-11-30 已核 |
| w3 | `{4}` 表示前面一项重复四次 | K1：「{m,n} Matches from m to n repetitions of the preceding RE」（`{m}` 为恰好 m 次） | L1 | 同上 | 2026-11-30 已核 |
| w4 | 连着的四个数字都亮了，订单号前四位混入 | `out_01_build.txt`：`pattern '\\d{4}': 3 match(es)`，含 [3,7) `'7302'` | — | 同上 | 2026-11-30 已核 |
| w5 | 接上横杠和后面两段，订单号就对不上了（第 4 稿）；画面：7302 后面那一格「6」标红 | `out_01_build.txt`：完整模式 2 处：`2026-11-28`、`2026-12-01`，不含订单号；`\d{4}-` 一步已不含 [3,7)（7302 后面是 6，不是横杠） | L4：Node.js 与 grep -P 结果相同 | 同上 | 2026-11-30 已核；2026-12-06 第 4 稿复核（Claude Opus 5.5） |

### scan

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| e1 | 正则拆成十小段 | `out_02_scan.txt` 第 2 行 `pieces`：`\d{4}-\d{2}-\d{2}` 展开为 4+1+2+1+2 = 10 段 | — | — | 2026-11-30 已核 |
| e2 | 从左往右，在每个位置一段段试着对 | K2：`re.search`「Scan through string looking for the first location where the regular expression pattern produces a match」（docs.python.org，3.15.2 文档）；本机 docstring（`out_05_docs.txt`） | L2：`Pattern.match(text, pos)` 逐个起点实测 | Python 3.14.10；文档 2026-11-30 读取 | 2026-11-30 已核。实际引擎会做优化，旁白讲的是匹配的语义 |
| e3–e4 | 订单号前四段对上，第五段要横杠却是 6；挪到下一个位置重来 | `out_02_scan.txt`：`3 '7' fail depth= 4 want='-' got='6'`，下一行起点为 4 | — | 同上 | 2026-11-30 已核 |
| e5 | 十段全对记下一处；一行走完找出两个日期 | `out_02_scan.txt`：`12 '2' MATCH '2026-11-28' depth=10`；末行 `finditer: [(12, 22, '2026-11-28'), (26, 36, '2026-12-01')]`；K2：`finditer`「all non-overlapping matches」 | L4 | 同上 | 2026-11-30 已核 |

### hist

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| h1 | 「正则」这个名字，来自 1951 年的一份数学备忘录（第 4 稿） | H1：RM-704 封面「15 December 1951」；H4：第 46 页「a class of events which we will call "regular events."」——「正则」（regular）一词出自这里 | H5：「Regular expressions originated in 1951, when mathematician Stephen Cole Kleene described regular languages using his mathematical notation called regular events.」 | — | 2026-11-30 已核（看过扫描页）；2026-12-06 第 4 稿改措辞，依据不变 |
| h2 | 研究神经元网络能对哪些事件做出反应 | H2：RM-704 Summary「To what kinds of events can a McCulloch-Pitts nerve net respond by firing a certain neuron?」（PDF 第 4 页） | RAND 产品页摘要同文 | — | 2026-11-30 已核 |
| h3 | 用「或」「接着」「零次或多次」拼出一类事件 | H3：RM-704 第 48 页（PDF 第 51 页）：「Our class of regular events will be defined inductively, starting with the definite events, and using three operations E∨F, EF, E*F」；第 49 页：E*F「zero or more consecutive occurrences of E preceded by one of F」 | H5 | — | 2026-11-30 已核（第 48、49 页看过扫描页） |
| h4–h5 | 叫作「正则事件」，括号里欢迎提议更贴切的名称 | H4：RM-704 第 46 页（PDF 第 49 页）§7.1：「We shall presently describe a class of events which we will call "regular events." (We would welcome any suggestions as to a more descriptive term.)」 | H5 | — | 2026-11-30 已核 |
| h6、画面 | 这三种运算至今是正则的骨架；星号即「零次或多次」 | WK：维基百科「Formal definition」：「The following definition is standard, and found as such in most textbooks on formal language theory」，运算为 concatenation、alternation、Kleene star；「Many textbooks use the symbols ∪, +, or ∨ for alternation instead of the vertical bar」 | H5「* (derived from the Kleene star)」；K1「"*" Matches 0 or more」 | 维基百科 2026-12-01 读取（`_src/history/wiki_regex_raw.txt`） | 2026-12-01 已核（制作方读原文） |
| h7–h8 | 六十年代，贝尔实验室的汤普森让编辑器的搜索认得了正则；在那之前编辑器只能搜写死的词 | R1：Ritchie「An incomplete history of the QED Text Editor」：Thompson「among the first things he did on arriving [at Bell Labs] was to write a new version for the MIT CTSS system … most notably in introducing regular expressions for specifying strings to seek within the document being edited … Until that time, text editors could search for a literal string, and substitute for one, but not specify more general strings.」 | T1：「This compile-search algorithm is incorporated as the context search in a time-sharing text editor.」署名单位「Bell Telephone Laboratories, Inc., Murray Hill」；专利 US 3,568,156「Filed Aug. 9, 1967」（T2） | Ritchie 页面：Nokia 镜像（现行）与 1998-02-20 的存档副本，该段一字不差；「六十年代」依据专利 1967 年申请、论文 1968 年发表 | 2026-12-01 已核（制作方读 Nokia 镜像存档与论文扫描页） |
| 画面（h7） | 大号年份从 1951 数到 1968，在「六十年代」一句上出现 | 起止年份即 h1、h9 的出处：H1（RM-704 封面「15 December 1951」）、T1（页脚「June, 1968」）；画面只把两个已有年份连起来数一遍，不表示正则进入编辑器发生在哪一年 | — | — | 2026-12-06 已核（MiniMax M4）；r3 起画面已删去 |
| h9–h10 | 1968 年他在论文里写：以往的搜索走不通要退回去；他让所有可能同时往前走，从不回头，所以极快（第 4 稿） | T1 第 419 页「The Algorithm」一节：「Previous search algorithms involve backtracking when a partially successful search path fails. … The parallel nature of this algorithm makes it extremely fast.」；每个字符「is examined in sequence against a list of all possible current characters」；页脚「June, 1968」 | RC「Thompson introduced the multiple-state simulation approach in his 1968 paper」「This multi-state approach tries both paths at the same time, reading the input only once.」 | 「所有可能同时往前走」是简化说法，限定见 f13 行 | 2026-12-01 已核（看过第 419 页扫描图）；2026-12-06 第 4 稿复核（Claude Opus 5.5） |
| 画面（h7–h8） | 编辑器里同一行字「ad abd acd abcbd axd」：按写死的词 `abd` 找到 1 处；按正则 `a(b|c)*d`（a，接着任意个 b 或 c，接着 d）找到 4 处 | 例子是制作方用三种运算拼的，不是论文原例；匹配由画面构建时浏览器的 JavaScript 正则算出（与 L4 同一种引擎），`axd` 不匹配 | WK：三种运算即连接、或、星号 | — | 2026-12-06（Claude Opus 5.5） |
| 画面（h9–h10、f5–f6、f13–f14） | 两棵「走法树」：左边一个点按顺序走、走到死路退回上一个岔口（12 段）；右边到岔口分头同时走、死路上的点熄灭（4 段） | 示意图，不是实测：树的形状由制作方设定，段数是这棵树的性质。语义依据 T1（以往回溯、他的做法并行）与 RC「guess one option, and if that doesn't work, try the other」「guess both options simultaneously」 | — | 画面标「示意」 | 2026-12-06（Claude Opus 5.5） |

### status

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| s1–s2 | 到了 Perl，正则的本事越做越多，别的语言纷纷照搬 | W1：Larry Wall，Apocalypse 5（2002-06-04）：「what we call "regular expressions", which are only marginally related to real regular expressions. Nevertheless, the term has grown with the capabilities of our pattern matching engines」；「other languages have been borrowing Perl's regular expressions as fast as they can」 | E1：ECMA-262 第 17 版 §22.2 注：「The form and functionality of regular expressions is modelled after the regular expression facility in the Perl 5 programming language.」；P1：PCRE「implement regular expression pattern matching using the same syntax and semantics as Perl 5」；X2：Java `Pattern` 有「Comparison to Perl 5」一节 | Apocalypse 5 页面注明已过时、为历史保留；ECMA-262 2026 年 6 月版 | 2026-12-01 已核（制作方 grep 存档文本） |
| s2–s3 | 今天，从各种编程语言、数据库到 Excel 都认它 | X1：POSIX.1-2024 第 9 章「Regular Expressions (REs) provide a mechanism to select specific strings from a set of character strings.」；E1；X2：Java SE 27 `java.util.regex.Pattern`「A compiled representation of a regular expression.」；K1（Python） | X3：PostgreSQL 19 §9.7「POSIX-style regular expressions」；X4：MySQL 8.0 `REGEXP_LIKE`；X5：Excel `REGEXTEST`「check whether any part of supplied text matches a regular expression」，适用于 Excel for Microsoft 365 | 各文档 2026-12-01 读取 | 2026-12-01 已核（制作方抽查 Excel 一条） |
| s4–s5、画面 | Perl 的作者说这样的「正则」和数学上真正的正则只沾一点边；画面注解「真正的正则：只有「或」「接着」「零次或多次」三种运算」 | W1（同上）「only marginally related to real regular expressions」；画面注解：WK「The following definition is standard, and found as such in most textbooks on formal language theory」，三种运算为 concatenation、alternation、Kleene star（存档 `wiki_regex_raw.txt` 第 79 行起），与 H3 的 E∨F、EF、E*F 相同 | R1：后来的 ed 加了反向引用，「"regular" expressions, which now didn't quite include all the regular languages nor context-free languages」 | — | 2026-12-01 已核；2026-12-05 MiniMax M4 复看 WK 存档（画面注解） |

### fun

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| f1–f2、画面 | 照邮件标准校验地址的一条正则，六千多个字符；画面一格一个字符（6343 格），颜色按每个字符的记号种类 | PW：Paul Warren，Mail::RFC822::Address 页面：「a Perl module to validate email addresses according to the RFC 822 grammar」；页面上的正则去掉硬换行后 6343 个字符（81 行 × 78 + 25，子任务计数，并在 Python `re` 中可编译） | 页面自述「I did not write this regular expression by hand. It is generated by the Perl module」——旁白只说「一条正则」，不说「有人写出」 | 页面落款 17/09/2012；读的是 Wayback 2025-01-02 存档（现址返回 403） | 2026-12-01 已核（制作方读计数文件：6343 字节） |
| f2–f4 | 流传很广的玩笑：「我用正则吧」，现在两个问题 | Z1：Jeffrey Friedl 的考证（regex.info，2006-09-15）引 Jamie Zawinski 1997-08-12 的新闻组帖子：「Some people, when confronted with a problem, think "I know, I'll use regular expressions." Now they have two problems.」 | 同页：更早有 sed、AWK 版本；Zawinski 2007 年留言「I was repurposing the older "sed" quote」 | — | 2026-12-01 已核 |
| f5–f6、画面 | 今天很多引擎对不上时，还是会退回去，换一种对法重试（第 4 稿加「今天」「还是」，接回 h9）；画面「回溯：走不通，就退回上一个岔口，换一条再试」，列出 Perl · Python · Java · PHP · Ruby · JavaScript | CF：「The Lua WAF uses PCRE internally, and it uses backtracking for matching」；RC：标题列出 Java、Perl、PHP、Python、Ruby；X2：Java「traditional NFA-based matching with ordered alternation as occurs in Perl 5」；JavaScript 一项依据 L7（Node.js 在同一写法上耗时成倍增长） | L6、L7 | — | 2026-12-01 已核；2026-12-06 第 4 稿复核（Claude Opus 5.5） |
| f7–f10、画面 | 这条正则（`(a+)+$`）只要一串 a 接着行尾；四个 a 加个 b 注定对不上（b 不是 a，也不是行尾）；引擎把四个 a 的八种分法挨个试完才认输；每多一个 a，分法翻一倍，耗时也差不多翻一倍。画面：注解「一串 a」「这样的一组，可以有好几组」「行尾」；八行分法按引擎试的顺序逐行列出、每行「对不上」，计数「试了 n / 8 种」；输入上的琥珀框跟着当前在试的分法；实测耗时柱（n=14…24）、「24 个 a：838 万种分法」、「写成 a+$：每次 1.7–3.7 微秒」 | `(a+)+$` 能对上的文字与 `a+$` 相同（一个或多个 a 后接行尾），L6 正是拿 `a+$` 作对照；L8：n=4 有 8 种分法、n=24 有 8388608 种（2ⁿ⁻¹）；L9：第一个起点上的顺序；L6：`out_06_backtrack.txt` n=14…24 的毫秒数与 `a+$` 的 1.7–3.7 µs | L7；RC「O(2ⁿ) time」 | 本机，耗时随负载变化；计数只数第一个起点 | 2026-12-05、12-06 已核（MiniMax M4）；2026-12-06 第 4 稿复核（Claude Opus 5.5） |
| f11–f12 | 2019 年 Cloudflare 的一条正则吃满 CPU，用它的网站全是报错页，27 分钟 | CF：「Details of the Cloudflare outage on July 2, 2019」（2019-07-12，John Graham-Cumming）：「a regular expression that backtracked enormously and exhausted CPU used for HTTP/HTTPS serving」「seeing a 502 error page when visiting any Cloudflare domain」「went down for 27 minutes」 | 同文时间线：13:42 部署，14:07 全局关闭 WAF，14:09 恢复 | — | 2026-12-01 已核（制作方 grep 存档文本） |
| f13、画面 | 对策之一：换成不会这样卡死的引擎；画面：Cloudflare 原话（中文在前、英文原句在后）；「保证运行时间：最坏的情况下，耗时也只和正则的长度 × 文字的长度成正比，不会翻着倍涨」，注「Rust regex 的文档：worst case O(m * n)」（r3） | CF：「Switching to either the re2 or Rust regex engine which both have run-time guarantees. (ETA: July 31)」；对照：RC「If the string does not match, the machine must try all possible execution paths before giving up.」「A more efficient … way to simulate perfect guessing is to guess both options simultaneously. … the simulation allows the machine to be in multiple states at once.」「This multi-state approach tries both paths at the same time, reading the input only once.」「Thompson introduced the multiple-state simulation approach in his 1968 paper.」（存档 `rsc.txt` 第 388–395、397–401、408–409、431–432 行）；T1：每个字符「is examined in sequence against a list of all possible current characters」 | RS：Rust regex 文档「all regex searches in this crate have worst case `O(m * n)` time complexity」 | 博文写的是计划（ETA），旁白只说「对策之一」。「所有走法同时走」是简化说法：引擎同时推进的是可达状态的集合，不记录每条走法（RC 第 419–422 行「tracking the set of reachable states but not which paths were used to reach them」），画面用走法树上同时前进的几个点表示（示意） | 2026-12-01 已核；2026-12-05 MiniMax M4 复看 RC 存档与 T1 扫描页（对照面板） |
| f14、画面 | 汤普森 1968 年的做法本来就不回头；画面（r3）：右边一棵走法树按汤普森的走法同时走一遍，标「汤普森，1968：所有可能同时往前走」「一遍走完，不退回去」（示意）；论文原话已在 h9–h10 的旁白里 | T1：「Previous search algorithms involve backtracking when a partially successful search path fails. … The parallel nature of this algorithm makes it extremely fast.」（第 419 页左栏「The Algorithm」一节末句） | RC：「Thompson NFA … requires twenty microseconds to match the string」（对照 Perl 「over sixty seconds」） | — | 2026-12-01 已核（看过第 419 页扫描图）；2026-12-05 MiniMax M4 看同一扫描图（`thompson_p1.png`）核对画面引文逐字相同 |

### end

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c1–c2 | 总结：一行符号描述样子；生在数学里，如今到处都是；电脑是去试的 | 复述 o2–o4、h1、s2–s3、e2 | — | — | — |

## 出处编号

| 编号 | 出处 |
|---|---|
| K1 | 本机 Python 3.14.10 `re` 模块的文档字符串（`python -c "import re; print(re.__doc__)"`） |
| K2 | https://docs.python.org/3/library/re.html 的 `re.search`、`re.finditer`（3.15.2 文档，2026-11-30 读取）；本机 docstring 见 `out_05_docs.txt` |
| L1–L4 | `research/lab/01_build.py`、`02_scan.py`、`03_more.py`、`04_tools.sh` 及其 `out_*.txt` |
| L6 | `research/lab/06_backtrack.py` → `out_06_backtrack.txt` |
| L7 | `research/lab/07_backtrack_node.js` → `out_07_backtrack_node.txt` |
| L8 | `research/lab/09_groups.py` → `out_09_groups.txt`（2026-12-05） |
| L10 | `research/lab/11_email_kinds.py` → `out_11_email_kinds.txt`（2026-12-06）：读 `_src/controversy/pdw_regex_joined.txt`（PW 页面的正则去掉硬换行，6343 字节，SHA-256 `4eb4bf5d…c357`），按画面语法着色的同一套规则给每个字符分类：转义类 3962、量词 798、分组 916、或 180、普通字符 487 |
| L9 | `research/lab/10_order.py`、`10_order.js`、`10_order.php` → `out_10_order.txt`、`out_10_order_node.txt`、`out_10_order_php.txt`（2026-12-06） |
| V1 | https://code.visualstudio.com/docs/editor/codebasics ，「Find and Replace」与「Search across files」两节（页面更新 2026-11-25，2026-11-30 读取） |
| V2 | https://npp-user-manual.org/docs/searching/ （Notepad++ 用户手册，v8.9.9，2026-11-30 读取） |
| V3 | https://www.jetbrains.com/help/idea/tutorial-finding-and-replacing-text-using-regular-expressions.html （IntelliJ IDEA 2026.3 Help，2026-11-30 读取） |
| H1–H4 | S. C. Kleene, *Representation of Events in Nerve Nets and Finite Automata*, RAND RM-704, 15 December 1951，扫描 PDF，页码为备忘录自身页码 |
| H5 | https://en.wikipedia.org/wiki/Regular_expression 「History」「Formal definition」节（2026-11-30 读取） |
| WK | 同上「Formal definition」节原文（`action=raw`，2026-12-01 读取，`_src/history/wiki_regex_raw.txt`） |
| T1 | K. Thompson, *Regular Expression Search Algorithm*, CACM 11(6):419–422, June 1968；扫描本 https://www.oilshell.org/archive/Thompson-1968.pdf；第 419 页扫描图存为 `research/_src/history/thompson_p1.png` |
| T2 | US Patent 3,568,156 *Text Matching Algorithm*，https://patentimages.storage.googleapis.com/pdfs/US3568156.pdf |
| R1 | D. M. Ritchie, *An incomplete history of the QED Text Editor*，https://www.nokia.com/bell-labs/about/dennis-m-ritchie/qed.html ；原址 bell-labs.com/usr/dmr/www/qed.html 返回 410，另读 1998-02-20 的 Wayback 存档 |
| M1 | M. D. McIlroy, *A Research UNIX Reader: Annotated Excerpts from the Programmer's Manual, 1971-1986*，https://www.cs.dartmouth.edu/~doug/reader.pdf；存档 `research/_src/history/mcilroy_research_unix_reader.txt` |
| U1 | Unix 第 4 版手册 ed(1)、grep(1)：https://www.tuhs.org/cgi-bin/utree.pl?file=V4/usr/man/man1/grep.1 及同目录 ed.1；`Readme.v4man` |
| W1 | L. Wall, *Apocalypse 5: Pattern Matching*，2002-06-04，https://www.perl.com/pub/2002/06/04/apo5.html/ |
| P1 | https://www.pcre.org/ 首页（Wayback 2025-12-24 存档；现址连接失败） |
| E1 | ECMA-262 第 17 版（ECMAScript 2026），§22.2，https://262.ecma-international.org/17.0/ |
| X1 | The Open Group Base Specifications Issue 8 / IEEE Std 1003.1-2024，第 9 章，https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap09.html |
| X2 | Java SE 27 `java.util.regex.Pattern`，https://docs.oracle.com/en/java/javase/27/docs/api/java.base/java/util/regex/Pattern.html |
| X3 | PostgreSQL 19 文档 §9.7 Pattern Matching，https://www.postgresql.org/docs/current/functions-matching.html |
| X4 | MySQL 8.0 Reference Manual §14.8.2，https://dev.mysql.com/doc/refman/8.0/en/regexp.html |
| X5 | Microsoft 支持页 REGEXTEST、REGEXEXTRACT、REGEXREPLACE（https://support.microsoft.com/en-us/excel/functions/regextest-function 等，页面元数据更新 2026-11-19）；Microsoft 365 Insider 博客 2024-05-20 宣布预览 |
| Z1 | J. Friedl, *Source of the famous "Now you have two problems" quote*，https://regex.info/blog/2006-09-15/247 |
| PW | P. Warren, *Mail::RFC822::Address*，https://pdw.ex-parrot.com/Mail-RFC822-Address.html（Wayback 2025-01-02 存档） |
| CF | J. Graham-Cumming, *Details of the Cloudflare outage on July 2, 2019*，https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/ |
| RC | R. Cox, *Regular Expression Matching Can Be Simple And Fast*，2007-01，https://swtch.com/~rsc/regexp/regexp1.html；存档 `research/_src/controversy/rsc.txt`（2026-12-01 读取） |
| RS | Rust `regex` crate 1.13.2 的 `src/lib.rs` 文档注释，https://github.com/rust-lang/regex |
| SO | Stack Exchange API：answer 1732454（bobince，2009-11-13，score 4393）；Stack Overflow 2016-07-20 事故报告（Wayback 存档 stackstatus.net/post/147710624694） |

## 取证中发现、没有进入成片的事实

- grep 的来历（第 4 稿删去，原 h10–h13）：文件太大、编辑器装不下，汤普森把正则识别程序单独拿出来，起名 grep，取自 ed 命令 g/re/p（M1 存档第 394–396 行；U1：第 4 版 ed(1)「(1,$)g/regular expression/command list」、grep(1) 首见于第 4 版）。与「电脑怎么试」的主线无关，又多一个新名字，删去。

- 写法不处处通用：GNU grep 3.0 的 `-E` 模式里，`\d` 不表示数字（`out_04_tools.txt`）。只在一个 grep 版本上实测、手册未读到，不进旁白。
- `2026-13-45` 照样匹配，`datetime.date(2026, 13, 45)` 报错（`out_03_more.txt`）：第 1 稿的「边界」一段，第 2 稿为腾时间删去，可换回。
- `.` `+` `[]` `|` `*` 在示例文字上的实测效果（`out_03_more.txt`）：第 1 稿的符号速览，第 2 稿删去。
- 年份：没有一份读到的材料写明正则进入 QED 的具体年份；可确定的锚点是专利 1967-08-09 申请、论文 1968 年 6 月发表。旁白只说「六十年代」与「1968 年发表」。
- 机型：Ritchie 写「IBM 7090 assembly language」，Thompson 的论文与专利写「IBM 7094」。不进旁白。
- Stack Overflow 2016-07-20 宕机 34 分钟：一条去掉首尾空白的正则 `^[\s‌]+|[\s‌]+$` 遇到约 20000 个连续空白字符，报告自述「not classic catastrophic backtracking … O(n²)」。报告里的「199,990,000」算错了（应为 200,010,000），引用时不要照抄。与 Cloudflare 重复，未进旁白。
- bobince 2009 年的回答「You can't parse [X]HTML with regex.」（score 4393）：需要先解释「嵌套」，未进旁白。
- 「两个问题」的玩笑有前身：D. Tilbrook 约 1985 年的 AWK 版本、1992 年的 sed 版本（Z1）。
- PCRE 1997 年首次发布，作者 Philip Hazel（P1 与 PCRE 手册）；Excel 的正则函数用 PCRE2 风格（X5）。
- Russ Cox 2007 年的文章：在他构造的例子上，Perl 匹配 29 个字符要六十多秒，按 Thompson 的做法只要二十微秒，「a million times faster」（RC）。Thompson 1968 年的论文本身只说「extremely fast」，没有给出对照数字。

## 复核

2026-12-06（第 4 稿与 r3，Claude Opus 5.5）：改动的旁白 w5、h1、h9–h10、f5–f10 逐句对照上表；删去的 h11–h13（grep）移到「没有进入成片的事实」。新增画面说法：h7–h8 的编辑器例子（制作方用三种运算拼的，匹配由浏览器算出）、走法树（示意图，画面标明）、邮箱正则的逐字符着色（L10，新做）、f13 的「保证运行时间」白话（RS 原话「worst case O(m * n)」，画面注出处）、f7 的白话（`(a+)+$` 与 `a+$` 能对上的文字相同）。第 1–3 稿已核的出处未逐项重查；这一轮没有改动的旁白沿用原依据。右上仪表在 Cloudflare 一段显示正则末尾的 `.*(?:.*=.*)`：CF 博文解释 CPU 耗尽时说可以把整条正则当作 `.*.*=.*` 来看（存档 `cloudflare.txt` 第 1872–1876 行），仪表显示的就是这一段。

2026-12-05（第 3 稿，MiniMax M4）：改动只涉及 e2、e5、h9、f7、f8 五句。逐句对照上表：e2、e5、h9 的依据未变（K2/L2、T1），只改措辞；f7–f8 新增的「八种分法」由 L8 重新计数（8 种，2ⁿ⁻¹），「引擎会挨个去试」依据 RC 与 CF，「耗时差不多翻一倍」沿用 L6（n=17→24 比值 1.67–2.14）。没有新增其他事实。第 1–2 稿的出处未逐项重查。

2026-12-05（r2 画面，MiniMax M4）：新增的画面文字逐条对照存档原文与扫描页——hist 的「装不下」（M1 存档第 394–396 行）、status 的「真正的正则：只有「或」「接着」「零次或多次」三种运算」（WK 存档第 79 行起，与 H3 的三种运算相同）、fun 的「回溯：对不上 → 退回去 → 换个对法」（RC 第 368–369、384–387 行）、「四个 a 的括号，有 8 种分法」与「已试 n / 8」（L8，顺序相同；只数第一个起点）、对照面板的「回溯：一种一种试」与「不回溯：所有走法同时走」（RC 第 388–395、397–401、408–409、419–422、431–432 行，T1）、汤普森卡引文（T1 第 419 页扫描图，逐字相同）。「所有走法同时走」是简化说法，限定已写进 f11 行。这一轮没有新增旁白事实。

2026-12-06（r2 回溯段的顺序与年份计数，MiniMax M4）：画面把八种分法按「先分长的」逐行列出、游标自上而下扫，输入大字先后显示 `(aaaa)`、`(aaa)(a)`。为核对「引擎确实按这个顺序试」，写了 L9：按回溯语义展开 `(a+)+$` 的参照实现给出第一个起点上的顺序 `(aaaa) (aaa)(a) (aa)(aa) (aa)(a)(a) (a)(aaa) (a)(aa)(a) (a)(a)(aa) (a)(a)(a)(a)`，与 L8 的枚举顺序相同。Python `re` 2.2.1、Node.js v24.21.0（V8 13.6）、PHP 8.5.12（PCRE 10.44）在等价写法上各做 8 次查询，引擎最先停下的分法都是目标分法（8/8），与参照实现一致。等价写法是把外层 `+` 写成嵌套的可选层，第 j 层是第 j 轮的 `(a+)`，每层后面跟零宽前瞻 `(?=a{r})`，只放行「这一轮之后剩下的 a 不少于目标分法」的分支；排在目标之前的分法都被剪掉，引擎最先停下的就是它在放行的分法里最先试到的那一种。把内层换成懒惰量词后，同一套问法的答案有 4 次不同，且都与参照实现的懒惰顺序一致，说明这套问法分得清顺序。局限：测的是等价写法，不是原式逐字节的逐步记录——本机的 Python `re`、V8 发行版与经 PHP 调用的 PCRE 都拿不到逐步记录；原式的顺序依据是回溯语义（同一实验里的参照实现）。hist 的大号年份 1951→1968：起止年份分别是 H1、T1，画面不表示正则进入编辑器的具体年份。
