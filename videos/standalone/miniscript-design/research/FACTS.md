# 事实出处

画面与旁白里的每一项事实都要有出处。优先级：亲手做实验取得的数据 > 源码 > 官方文档 > 其他。做法见仓库 `docs/guides/research.md`：读原始来源、做独立交叉核查；模型输出、记忆与搜索摘要只作线索。待核实的内容不能进入定稿，标题、字幕、封面与译文同样要核查。

实验脚本与完整回显放在 `research/lab/`（`run_all.sh` 按顺序重跑全部）；第三方源码、安装包等大文件放在 `research/_src/`（不入库），这里只记版本与获取方式。

## 环境与版本

| 项 | 版本 | 获取方式 |
|---|---|---|
| 对象 | MiniScript 2.0.0（官方发布版）。本片只讲 2.0.0，1.6.2 只用于对照 | 见下面各行 |
| 实验用的解释器 | 官方 GitHub Release `v2.0.0` 的 `miniscript-win.zip`：1,408,948 字节，SHA-256 `8a410ed0c59c968b421846a992bc5cac23ffb9f3b8f7c4ab7c45f970244013f4`；其中 `miniscript.exe` 1,967,616 字节，SHA-256 `d23ec71e97c14991cb1cd3991349818b2164f3330aecefed23fc00acb6e9c7be`；自报 `MiniScript 2.0.0`、`C++ (goto) version, built Oct 22 2026 14:45:34` | `https://github.com/JoeStrout/miniscript2/releases/download/v2.0.0/miniscript-win.zip`，2026-12-05 下载，解压在 `research/_src/release-2.0.0-win/miniscript-win/`。登记见「回显」`out_03_release.txt` |
| 源码（引用行号都用它） | `JoeStrout/miniscript2` 的标签 `v2.0.0`：提交 `a5a546a9960430aab31eb713f65bfe4a46b37c05`，提交时间 2026-10-23T09:13:36-07:00；`git archive --format=tar v2.0.0` 的 SHA-256 `8d60753387e9f9b2152b3139c10ef46c1e94e554addd6d19d97eb014f2f7b3c8` | `git clone https://github.com/JoeStrout/miniscript2` 后 `git fetch --depth 1 origin tag v2.0.0`，再 `git archive` 导出到 `research/_src/miniscript2-v2.0.0/` |
| 源码（对照） | 同仓库 `main` 的提交 `de22c278ff85dcc6388f459f2acdd307ec86109c`，2026-12-04T14:43:29-07:00，在 `v2.0.0` 之后 28 次提交；archive 的 SHA-256 `3a73dbcebdcd6bf690ab3d5045a25ea54063352f898b1d2a01e70f5dd38b06b0` | 同上，浅克隆在 `research/_src/miniscript2/`。「回显」`out_01_environment.txt`、`out_03_release.txt` |
| 1.x 源码（对照） | `JoeStrout/miniscript` 的标签 `v1.6.2`：提交 `9134d7fc58029c978ccfe8a96c1304c64d0e34be`，2024-02-19T11:04:57-07:00；archive 的 SHA-256 `bc6a9eae322192cfd8dd9274f9b483eb7ef915c8dce9be94605be2e6254cd675` | `git clone --depth 1 --branch v1.6.2 https://github.com/JoeStrout/miniscript`，在 `research/_src/miniscript-v1.6.2/` |
| 许可 | 两份仓库的 `LICENSE` 都是 MIT（版权行分别为 2025、2019 Joe Strout） | 「回显」`out_01_environment.txt` |
| 手册 | *MiniScript Manual*，`Version 2.0`，`Tuesday, September 29, 2026`，36 页；`docs/MiniScript-Manual.pdf`（`v2.0.0` 标签内），SHA-256 前 16 位 `b38e11fce84a3416` | 与官方发布包里的是同一个文件（字节数同为 472,854）；「回显」`out_11_docs.txt` |
| 速查表 | *MiniScript QuickRef* version 1.5，1 页，62,211 字节，SHA-256 `1ab6fe8a93f5f2118f448a063a89ae7ac65cf6cb5ca48b50c02e48865da65838` | `https://miniscript.org/files/MiniScript-QuickRef.pdf`，2026-12-05 下载，存 `research/_src/web/` |
| 论文 | Joseph Strout, *MiniScript: A New Language for Computer Programming Education*, iSTEM-Ed 2021, Pattaya, Thailand, 2021-11-10 至 12；188,086 字节，SHA-256 `c6e16288dfbac6fbceb66687b3ddfb8eaa487a52f3ff7181ce6f97011ca084a2` | `https://miniscript.org/files/Strout_iSTEM-Ed2021.pdf`，2026-12-05 下载 |
| 博客 | Joe Strout, *Why MiniScript?*, 2019-09-06；20,672 字节，SHA-256 前 16 位 `16e404b9e76ade29` | `https://luminaryapps.com/blog/miniscript-why/`，2026-12-05 抓取 |
| 路线图 | Joe Strout, *MiniScript Road Map for 2026*（2025 年底发布） | `https://dev.to/joestrout/miniscript-road-map-for-2026-17mh`，2026-12-05 抓取；只用于理解 2.0 的范围 |
| 官网 | 首页、`/cmdline/`、`/news/index.html`、`/books/index.html` | 2026-12-05 抓取原始 HTML 存 `research/_src/web/`；「回显」`out_11_docs.txt` 摘出要引用的句子 |
| 发布说明 | `MiniScript-Release-Notes.txt`，17,655 字节，SHA-256 前 16 位 `6c2da96d16682dde` | `https://miniscript.org/files/MiniScript-Release-Notes.txt`，2026-12-05 下载 |

**出处简称。** 「回显」= `research/lab/out_*.txt` 里的同名片段（`a1`、`p2` 这样的编号各对应脚本里的一段代码）；「源码」= `v2.0.0` 标签的 `cs/`、`notes/`、`tools/`，写成「文件:行」；「1.x 源码」= `v1.6.2` 标签；「手册」= 手册的印刷页码；「论文」「博客」「官网」「路线图」「说明文档」= 上表各项，「说明文档」指 `v2.0.0` 标签里的 `docs/NewInMS2.md`。

## 取证环境

| 项 | 记录 |
|---|---|
| 日期 | 2026-12-05。UTC 11:53 至 12:24 取材料并做实验，回显里的时间都是 UTC |
| 机器 | 本机 Windows（`MINGW64_NT-10.0-26340`），Git Bash 5.3.15；不是容器或新装的系统。「回显」`out_01_environment.txt` |
| 解释器 | 05 至 10 组实验全部运行官方发布包里的 `miniscript.exe`；脚本文件放在本片目录内，用相对路径调用 |
| 其他工具 | `04` 用 Python 3.14.10 数源码；`11` 用 pdftotext 取 PDF 的页数与文字；`02` 的编译用 MinGW-W64 g++ 16.2.0，只用来记录「从源码能编过」 |
| 本机编译的那一份 | 从 `main` 编译成功（52 个源文件，31 秒，3 条告警，`out_02_build.txt`），但读脚本文件时段错误（退出码 139），用 `-c` 直接给代码正常；原因没有查。它不参与任何实验。`out_03_release.txt` |
| 官方发布包的退出码 | 程序出错时仍返回 0（`out_08_errors.txt` 各段的退出码），不能靠退出码判断成败 |
| 脱敏 | `run_all.sh` 末尾逐个检查回显里没有个人目录；链接器写出的路径在脚本里换成 `C:/Users/user`。`-d` 的输出只去掉了结果值两端的终端颜色转义序列，其余照录 |
| 随机输出 | `out_06_syntax.txt` 的 `m1` 用了 `rnd`，每次重跑得到的数字不同 |

## 对象与解释路径

MiniScript 是 Joe Strout 设计的脚本语言，2017 年首次发布，定位是给学习编程的人用，也供别的程序嵌入（官网、手册第 4 页）。本片的对象是 2.0.0：2026-10-23 发布，语言核心与命令行宿主整个重写，语法大体沿用（「说明文档」、官网 `/cmdline/`）。

**语法设计的几条主线**（手册、论文、博客）：

1. **代码块用关键字。** `if … then` 开始，`end if` 结束；`while`、`for`、`function` 同理。没有大括号，缩进不参与语法（手册第 5 页；回显 `out_05_call.txt` 的 `d4`）。
2. **调用语句不写括号。** 调用本身就是整条语句时，参数的括号省略；嵌在别的表达式里的调用照常写括号（论文第 2 页；手册第 6 页；回显 `a1`–`a5`、`m1`）。
3. **空格因此在两处有含义。** 一是语句最外层的表达式后面，留空格的 `(`、`[` 开始参数列表；二是减号：前面有空格、后面没有空格的减号只可能是负号（`notes/UNARY_MINUS_QUIRK.md`；源码 `cs/Lexer.cs:404-417`、`cs/Parser.cs:267-300`；回显 `b1`–`b7`、`c1`–`c6`）。
4. **函数是值，map 是唯一的复合对象。** 定义函数就是赋值（博客）；map 的点语法在值是函数时自动调用（论文第 3 页；回显 `g1`、`g2`）；面向对象靠 `new`、`self`、`super` 建在 map 的 `__isa` 链上（论文第 3 页；博客；回显 `h1`–`h3`）。

**2.0.0 的实现**（源码；「回显」`out_04_source_size.txt`、`out_07_pipeline.txt`）：

源码 → **词法分析**（`cs/Lexer.cs`，455 行：切记号，每个记号带「前面有没有空格」的标记）→ **语法分析**（`cs/Parser.cs` 907 行加 `cs/Parselet.cs` 351 行、`cs/LangConstants.cs` 89 行：Pratt 解析器，产出由 27 种节点组成的抽象语法树）→ **代码生成**（`cs/CodeGenerator.cs` 等）→ **虚拟机执行**（`cs/VM.cs`：寄存器式，32 位定长指令，63 种操作类型）。

C# 是唯一的源码，C++ 版由 `tools/transpile.ms` 转译生成（`README.md`、`notes/adr/0001-transpile-cs-to-cpp.md`）。一次完整的过程：`print double(21)`（回显 `p2`）主程序 13 条指令、函数 `double` 6 条；`21` 进 `r1`，乘 2 得 `42` 放进 `r0`，返回后交给 `print`。

**没有弄清或不采用的环节：** 性能只有作者自己的测试（「说明文档」、`notes/adr/0003-no-int-type.md`），本片没有复测；手册的算符优先级表与源码不一致（见文末）；1.x 的 C++ 版实现没有逐行对照。

## 逐章

核对状态写「已核」的，都是 2026-12-05 对照原始来源读过的；实验只在「取证环境」写的条件下做过。第 3 稿（2026-12-06）由制作方整稿重写，句号按场景顺次重排；第 4 稿（同日）按策划者「大多数观众压根不知道什么是 MiniScript」的要求改了开场与第 01 章；第 5 稿（同日）按「介绍还是太短太突兀」的要求，在开场加了四句引入（o1–o4），第 01 章相应收窄（a1–a4），其余各章与第 3、4 稿相同；第 6 稿（同日）按「稿件更贴近大致大一大二本科计算机水平的介绍文章，典型的介绍文章风格」整稿改写措辞，句号再次顺次重排，新增一处（04 章 e6「记号是代码里最小的、有意义的单位」，是本片下的定义）；确认之后策划者授权「可以放宽 400s 上限, 只要你觉得有利于叙事. 不用问我, 自主实现」，制作方据此补回三处（开场 o13「这是作者印在封面上的自我评价」、01 章 a3「语法大体沿用 1.x 的写法」、02 章 b3「while、for、function 也一样」）并新增两处（开场 o4–o5「所谓嵌入，就是放进一个游戏或者软件里，让用户在里面写脚本」），句号随之重排。下面各表的「原始出处与定位」「独立印证」「适用版本、环境与截至日期」三栏沿用第 1、2 稿已核的条目，只把句号换成现行稿的，事实本身没有变。

**章节编号按第 6 稿修订**（01–06），与第 2–5 稿相同。第 1、2 稿的逐章条目整节保留在后面「第 1、2 稿的逐章条目」一节里，按旧句号查。现稿是第 9 稿，句号对照见后面「第 9 稿」一节；本节各表按第 6 稿修订的句号保留，供对照。

不含事实陈述的过渡与提问（交代位置、引出下一章，或把前面各章再问一遍），逐条列在这里，其余句号见下面各章：

| 句号 | 内容 | 为什么不列入事实表 |
|---|---|---|
| o14 | 那么，这种容易是怎么设计出来的？又是怎么实现的？ | 全片的核心问题；答案见下面各章 |
| a5 | 不过，规则少不等于容易，要看写出来是什么样。 | 从「小」转到「容易」 |
| b10–b11 | 括号省掉以后，读代码的程序必须自己分辨：一个括号到底属于谁。 | 引出下一章的问题，不是事实陈述 |
| c1 | 回到开头那两行代码。 | 回到开场的例子 |
| e1 | 语法部分讲完了，下面看实现。 | 从语法设计转到实现 |
| e7 | 开头那两行代码，就从这一步开始。 | 把开场的例子接到第一步；没有新的事实 |
| i1 | 回到开头的问题。 | 结尾的开头 |

### open

第 3 稿把第 2 稿的 o5（这门语言叫 MiniScript）与 o9（带路的，是它官网上的吉祥物）合写成一句，开场第一句就点名 MiniScript；o4 由「空格有时候是语法的一部分」改成「一个空格就能改变意思」。第 4 稿按「大多数观众压根不知道什么是 MiniScript」的要求，把「它是一门编程语言」放到开场第一句（o1），两行代码与结果顺延为 o2–o4，吉祥物与手册两句改为 o6、o7。第 5 稿按「介绍还是太短太突兀」的要求，在开场前四句加一段引入（o1–o4：是什么、什么时候发布、谁设计的、给谁用、有多小），两行代码与结果改为 o5–o7，吉祥物与手册两句改为 o9、o10。第 6 稿按介绍文章的风格改写措辞：o7 写成「用它写的两行代码只差一个空格，结果却不相同」，o11 写成「接下来的讲解，由官网上的吉祥物带路」，两句问题合成 o14。确认之后的修订新增 o4–o5（嵌入的定义）与 o13（作者印在封面上的自我评价），其余句号顺延。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1 | MiniScript 是一门脚本语言，2017 年首次发布 | 官网首页的标题与首句；发布说明：`Version 1.0: Apr 27, 2017 — Initial release.` | 官网新闻页：`since MiniScript's first release in 2017`；手册封面 | 截至 2026-12-05 | 2026-12-05 已核（第 5 稿移到开场；出处同第 1 稿的 a2 条目与第 2 稿的 o5 条目） |
| o2 | 它是 Joe Strout 设计的 | 官网首页：`MiniScript is written and maintained by Joe Strout, with help from the community.` | 手册封面署名 `Joe Strout`；论文作者 | 截至 2026-12-05 | 2026-12-05 已核（第 5 稿移到开场；出处同第 1 稿的 a1 条目） |
| o3 | 它的用途有两个：给学编程的人用，也能嵌进别的程序里 | 官网首页：`a clean, simple language for embedding or learning to program` | 手册第 4 页：`designed as an embedded programming language` | 截至 2026-12-05 | 2026-12-05 已核（第 5 稿移到开场；出处同第 1 稿的 a4–a5 条目） |
| o4–o5 | 所谓嵌入，就是放进一个游戏或者软件里，让用户在里面写脚本 | 手册第 4 页：`you will usually use it inside some other program, such as a video game, or the command-line MiniScript program` | 博客「Easy to Embed」一节 | 2.0.0 | 2026-12-05 已核（第 6 稿修订新增；出处同第 1、2 稿的 a6–a7 条目） |
| o6 | 它很小，整个语言的核心印在一页速查表上 | 速查表 PDF 共 1 页（回显 `out_11_docs.txt`） | 博客「Right-Sized」一节：`The core can be described in a one-page reference.` | 速查表 version 1.5；2026-12-05 | 2026-12-05 已核（第 5 稿移到开场；出处同第 1 稿的 a8 条目） |
| o7–o9 | 用它写的两行代码只差一个空格，结果却不相同：`print(2 + 1) * 2` 先打印 3 再报错；`print (2 + 1) * 2` 打印 6 | 回显 `out_05_call.txt` 的 `c4`、`c3` | 源码 `cs/Parser.cs:267-300` 的 `GetPrecedence`：留空格的 `(` 在允许调用语句的地方开始参数列表 | MiniScript 2.0.0，官方 Windows 发布包 | 2026-12-05 已核 |
| o10 | 也就是说，一个空格就能改变程序的意思 | `notes/UNARY_MINUS_QUIRK.md`「The Quirk」一节：多数情况忽略空格，有两处例外 | 回显 `b1`–`b7`、`c1`–`c6` | 同上；手册第 5 页「空格随便加」说的只是运算符之间 | 2026-12-05 已核（第 2 稿的原句是「空格有时候是语法的一部分」，第 3 稿改成与 c12 同一说法） |
| o11 | 接下来的讲解，由官网上的吉祥物带路 | 官网首页的标志图 `img/Icon-flipped.png`（首页 HTML 里是 `<img class="logo" alt="MiniScript logo" width="128" height="128" src="img/Icon-flipped.png"/>`；存 `research/_src/web/miniscript-org-home.html` 与 `miniscript-org-Icon-flipped.png`，256×256） | 作者博客《Why MiniScript?》「OK, but why a chinchilla?」一节：`That cute character to the left is Minnie, the MiniScript chinchilla. The chinchilla was selected for the mascot because…`（存 `research/_src/web/luminaryapps-why-miniscript.html`） | 截至 2026-12-06 | 2026-12-06 已核（对照两份原始文件读过后再写）。旁白只说「官网上的吉祥物」，不说是哪种动物：出处写的是 chinchilla（龙猫），不是老鼠 |
| o12 | 它的手册封面上印着一句话：世界上最容易的计算机语言 | 手册封面：`Learn to read, write, and speak the world's easiest computer language`（回显 `out_11_docs.txt`） | 无第二出处。这是作者印在封面上的自我评价，不是测量结果；片名里的「最简单」对应这一句 | 手册 Version 2.0（2026-09-29） | 2026-12-05 已核。只此一处出处，旁白写成「它的手册封面上印着」，不说成客观事实 |
| o13 | 这是作者印在封面上的自我评价 | 同 o12 的手册封面 | 同 o12：只有这一处出处，是作者的自我评价，不是测量结果 | 手册 Version 2.0（2026-09-29） | 2026-12-06 已核（第 6 稿修订补回；出处同 o12） |

### 01 它有多简单

第 5 稿把作者、年份、用途与速查表移到开场（o1–o4），本章只留版本、重写、关键字与控制结构和转折。第 6 稿改写措辞：a1 写成「这一节以 2.0 版为例，它在 2026 年 10 月发布」，a2 写成「这一版把语言核心和命令行程序整个重写了」，a5 写成「不过，规则少不等于容易，要看写出来是什么样」；确认之后的修订补回 a3「语法大体沿用 1.x 的写法」（出处见后面第 1、2 稿的 a3 条目），句号 a1–a5。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| a1 | 这一节以 2.0 版为例，它在 2026 年 10 月发布 | 官网 `/cmdline/` 的版本历史：`2.0  Oct 23 2026` | 官网新闻：`2026-10-23 Announcing MiniScript 2.0!`；`v2.0.0` 标签的提交时间 2026-10-23 | 截至 2026-12-05 | 2026-12-05 已核 |
| a2 | 这一版把语言核心和命令行程序整个重写了 | 官网 `/cmdline/`：`Complete rewrite of both the MiniScript core, and the command-line host.` | 「说明文档」开头：`MiniScript 2.0 is a complete rewrite of MiniScript`；`README.md:3` | 2.0.0 | 2026-12-05 已核（第 5 稿新增，取自第 1 稿的 a3 条目） |
| a3 | 语法大体沿用 1.x 的写法 | 「说明文档」「What hasn't changed」一节：`the syntax, the standard intrinsics, the lib modules … No intrinsic from 1.6.2 was removed.` | 同文开头：`the great majority of 1.x programs run unchanged`；文档列出的例外：`^` 改成右结合、`super.x = v` 的含义变了、个别赋值在编译期报错 | 2.0.0 对 1.6.2 | 2026-12-05 已核（第 6 稿修订补回；出处同第 1、2 稿的 a3 条目）。「大体」对应这些例外 |
| a4 | 关键字 21 个 | 回显 `out_04_source_size.txt`：`Lexer.cs` 里 21 个关键字分支 | 手册各章出现的保留字与之相符 | 2.0.0（`main` 后来把 `true`、`false`、`null` 也设为关键字，见文末） | 2026-12-05 已核 |
| a4 | 控制结构只有三种：if、while、for | 论文第 2 页：`MiniScript uses three control flow constructs: if/else, while, and for.` | 速查表「Control Flow」一栏；回显 `e1`–`e3` | 2.0.0 | 2026-12-05 已核 |

### 02 括号去哪了

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| b1–b3 | 多数语言用大括号或者缩进划分代码块；MiniScript 改用关键字：一段代码从 if 开始，到 end if 结束；while、for、function 也一样 | 手册第 5 页：`code blocks always begin with a keyword (if, for, while, or function) and end with a matching end statement` | 论文第 2 页：`code blocks are delimited by keywords rather than curly braces or parentheses`；回显 `e1` | 2.0.0 | 2026-12-05 已核。「多数语言」的依据是手册同一句对 C 系语言的描述；第 6 稿修订补回「while、for、function 也一样」，出处同第 1、2 稿的 b3 条目 |
| b4–b5 | 多数语言调用函数要写括号；MiniScript 里，调用本身就是整条语句时，可以不写 | 论文第 2 页：`they can (and should) be omitted any time a function call is the statement itself, rather than part of some larger expression` | 手册第 6 页第 2 条：`except when the function call is the entire statement` | 2.0.0 | 2026-12-05 已核 |
| b6–b9 | 括号没有全部消失：调用嵌在别的表达式里时仍然要写；`print ceil(rnd * 10)` 里最外层的 print 不写括号，里面的 ceil 要写 | 论文第 2 页：`only ceil requires parentheses (because it takes arguments but is not the statement root)` | 手册第 6 页：`print cos(0) // parens needed`；回显 `m1`（正常输出）、`a5`（去掉 ceil 的括号后编译错误） | 2.0.0 | 2026-12-05 已核 |

### 03 空格的代价

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c2–c3 | 第一行 `print(2 + 1) * 2`：括号紧跟在 print 后面，是一次普通的调用，打印出 3；后面那个乘 2 没有东西可乘，报错 | 回显 `c4`：输出 `3`，然后 `Runtime Error: Uncaught Type error: can't apply '*' to null and number` | 源码 `cs/Parser.cs:327-341` 的 `AtCallArgument`：不留空格的 `(` 不算参数的开始 | 2.0.0，官方 Windows 发布包 | 2026-12-05 已核。「没有东西可乘」对应报错里的 `null` |
| c4–c6 | 第二行 print 和括号之间多了一个空格：括号不再属于 print，而是参数的开头；括号先算，再乘 2，结果才是参数，打印出 6 | 源码 `cs/Parser.cs:293-295`：留空格的 `(` 在允许调用语句的地方开始参数列表 | 回显 `c3`（输出 6）、`c5`（`s.show (2 + 1) * 2` 传进去的是 6） | 2.0.0 | 2026-12-05 已核 |
| c7–c8 | 负号也受空格影响；f 后面多一个空格再写减 5，是调用 f，参数是负 5 | `notes/UNARY_MINUS_QUIRK.md` 的表 | 回显 `b1`–`b4`：`f -5` 输出 `f 收到 -5`；另三种先输出 `f 收到 `（没带参数），再报 `can't apply '-' to null and number` | 2.0.0，官方 Windows 发布包；f 在语句的最外层 | 2026-12-05 已核 |
| c9–c10 | 判断的依据是减号前后的空格：前面有空格、后面没有，它才可能是参数的负号 | 源码 `cs/Lexer.cs:404-417`：这样的减号给 `STRONG_NEGATE` 记号，其余给 `MINUS` | 回显 `b1`–`b4` | 2.0.0 | 2026-12-05 已核 |
| c11 | 而且这条规则只在语句的最外层成立 | 源码 `cs/Parser.cs:279-287`（`STRONG_NEGATE` 只在 `callStatementAllowed` 时让位）与 `cs/Parser.cs:348-352` 的注释（开关只对语句最外层的表达式为真） | `notes/UNARY_MINUS_QUIRK.md`「MiniScript 2 Implementation」；回显 `b6`（`print f -5` 按减法报错）、`b7`（`x = f -5` 按减法报错） | 2.0.0 | 2026-12-05 已核 |
| c12 | 一个空格就能改变程序的意思，这是省掉括号的代价 | 由 c2–c11 归纳 | `notes/miniscript.g4:245-258` 把这两条规则列为语法写法表达不了的东西 | 2.0.0 | 2026-12-05 已核 |

### 04 实现：切成记号

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| e2–e4 | 读懂源代码的程序统称为解析程序；从源代码到运行起来要经过四步：切成记号，排成树，编成指令，最后执行指令 | 源码的文件划分：`cs/Lexer.cs`、`cs/Parser.cs` 加 `cs/AST.cs`、`cs/CodeGenerator.cs` 加 `cs/Bytecode.cs`、`cs/VM.cs`（回显 `out_04_source_size.txt`） | 回显 `p1`–`p5`：`-d` 先给 `Disassembly`，再逐步执行 | 2.0.0 | 2026-12-05 已核。「解析程序」「四步」是本片对这些文件的统称与划分 |
| e5 | 第一步是词法分析，把字符切成一个个记号 | 回显 `out_04_source_size.txt`：`Lexer.cs` 455 行 | 源码 `cs/Lexer.cs:1`：`Hand-written lexer for MiniScript` | 2.0.0 | 2026-12-05 已核 |
| e6 | 记号是代码里最小的、有意义的单位 | 本片下的定义：e5 说词法分析把字符切成记号，e8–e9 给出实际的切法 | — | — | 2026-12-06 新增（第 6 稿）；本片下的定义，不是引用 |
| e8–e9 | 连续的字母和数字归成一个名字；括号、减号这些符号各自是一个记号 | 源码 `cs/Lexer.cs:152-160`（标识符的字符规则）与 `cs/Lexer.cs:410-440`（单字符记号） | 回显 `out_07_pipeline.txt` 的反汇编：`print`、`"Hi"` 各是一个操作数 | 2.0.0 | 2026-12-05 已核 |
| e10 | 每个记号还多带一个标记：它前面有没有空格 | 源码 `cs/Lexer.cs:22`：`public Boolean AfterSpace; // True if whitespace preceded this token` | `notes/UNARY_MINUS_QUIRK.md`「MiniScript 1.x Implementation」（1.x 已有同样的标记） | 2.0.0 | 2026-12-05 已核 |
| e11–e12 | 这个标记平时用不上；解析调用语句的时候，才靠它分辨括号和减号属于谁 | 源码 `cs/Parser.cs:267-300`：`GetPrecedence` 里读 `AfterSpace` 的两处判断 | 回显 `c3`、`c4`、`c1`、`c2` | 2.0.0 | 2026-12-05 已核 |

### 05 实现：一张优先级表

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| f1 | 第二步是语法分析：把一串记号排成一棵树 | 源码 `cs/Parser.cs:1-2`、`cs/AST.cs`（27 种节点类） | 回显 `out_04_source_size.txt` | 2.0.0 | 2026-12-05 已核 |
| f2–f3 | 这棵树要反映运算的先后顺序：先乘后加，括号算给谁；MiniScript 用的是 Pratt 解析器 | 源码 `cs/Parser.cs:1-2`：`Pratt parser for MiniScript / Uses parselets to handle operator precedence and associativity` | 源码 `notes/miniscript.g4:3-7`：`hand-written lexer and Pratt parser` | 2.0.0 | 2026-12-05 已核 |
| f4–f5 | 它的核心是一张优先级表：or 最低，往上依次是 and、not、比较、加减、乘除 | 源码 `cs/LangConstants.cs:9-25` 的 `enum Precedence` | 回显 `out_10_precedence.txt`：`not 0.5 == 0.5` 得 0（not 低于比较）、`2 and 1 == 1` 得 1 | 2.0.0 | 2026-12-05 已核。表里 or 之上还有一级 `ASSIGNMENT`，2.0.0 的解析器不用它，旁白从 or 说起 |
| f6–f7 | 读到一个记号，先看它怎么开始一个表达式；再看下一个记号，只要优先级够高就接着往后读 | 源码 `cs/Parser.cs:344-385` 的 `ParseExpressionAt`，循环在 `:365`：`while ((Int32)minPrecedence < (Int32)GetPrecedence(callStatementAllowed))` | 源码 `cs/Parselet.cs:31-38`（前缀与中缀两类） | 2.0.0 | 2026-12-05 已核 |
| f8 | 可省略括号的调用，这张优先级表表达不了 | 源码 `cs/Parser.cs:267-300`：`GetPrecedence` 在查中缀表之前先有三条特判，都读记号的 `AfterSpace` 和最外层开关；`notes/miniscript.g4:3-10`：`This grammar is a reading aid … Two things in MiniScript resist an ANTLR grammar entirely … the call statement with no parentheses, and the unary-minus rule that follows from it.` | 同文件 `:245-258` 的两段散文说明（这两条没有写成规则） | 2.0.0 | 2026-12-05 已核。「规则」指该文件用的 ANTLR 语法规则；「这张表表达不了」的依据是查表之前必须先做那三条特判 |
| f9 | 开头第二行那个空格，就是在这里被分辨的 | 源码 `cs/Parser.cs:267-300`：`GetPrecedence` 在查中缀表之前先做三条特判，读记号的 `AfterSpace` 与最外层开关；留空格的 `(` 在允许调用语句的地方开始参数列表 | 回显 `out_05_call.txt` 的 `c3`、`c4`：第二行打印 6，第一行打印 3 后报错 | 2.0.0 | 2026-12-06 已核（定位与 f8、f10–f14、c4–c6 是同一处） |
| f10–f11 | 解析程序只好另想办法：加一个开关；读到语句最外层的表达式时，开关是打开的 | 源码 `cs/Parser.cs:327-341` 的 `AtCallArgument`、`cs/Parser.cs:454-475`（把后面的表达式收作参数）、`cs/Parser.cs:353`（`ParseExpressionAt` 的 `callStatementAllowed`） | 回显 `a1`、`b1` | 2.0.0 | 2026-12-05 已核 |
| f12 | 一进参数、等号右边或括号里面，开关就关上了 | 源码 `cs/Parser.cs:348-352` 的注释：`true only for the outermost expression of a statement -- never for an argument, an assignment's right-hand side, a condition, or anything inside brackets` | 回显 `a7`（`print double 21` 编译错误）、`b6`、`b7` | 2.0.0 | 2026-12-05 已核 |
| f13–f14 | 所以 f 后面多一个空格再写减 5，在最外层是调用，放进 print 的参数里就是减法 | 回显 `b1`、`b6` | 源码 `cs/Parser.cs:279-287` | 2.0.0 | 2026-12-05 已核 |

### 06 实现：指令和寄存器

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| g1–g2 | 第三步把语法树编成指令，第四步执行指令；执行指令的这一部分叫虚拟机 | 源码 `cs/CodeGenerator.cs`、`cs/VM.cs`；`notes/VM_DESIGN.md:3` | 回显 `p1` 的 `Executing @main with VM...` | 2.0.0 | 2026-12-05 已核。后半句是本片下的定义 |
| g3–g4 | 用调试模式运行，能看到真实编出来的指令；打印一句 Hi 一共 7 条 | 回显 `p1`：`-d` 输出 `@main: 7 instructions`，七条依次是 `GLOADV`、`LOAD`、`ARGBLK`、`ARG`、`CALL`、`ERRCHK`、`RETURN` | 源码 `cs/Disassembler.cs` | 2.0.0，官方 Windows 发布包 | 2026-12-05 已核 |
| g5–g6 | 前两条把 print 和字符串各放进一个格子；这种格子叫寄存器，编号从 r0 开始 | 回显 `p1`：`GLOADV r1, g0`、`LOAD r2, k0`；`Local var registers: 4` | `notes/VM_DESIGN.md:3`（寄存器式）、`:5`「Registers」；调试输出固定只打印前三个寄存器（`cs/VM.cs:1273-1277`），`CALL r0, r3, r1` 里还用到 r3 | 2.0.0 | 2026-12-05 已核。「格子」是本片下的定义；这个程序有 4 个寄存器，执行记录只打出 r0 到 r2，所以不说「编号 r0 到 r2」 |
| g7 | 中间三条把参数交给 print，再调用它 | 回显 `p1`：`ARGBLK 1`、`ARG r2`、`CALL r0, r3, r1` | `notes/FUNCTION_CALLS.md`「Example」 | 2.0.0 | 2026-12-05 已核 |
| g8–g10 | 再看一个带函数的程序：double 是一个把参数乘 2 的函数，被单独编成 6 条指令 | 回显 `p2`：`double(x) [function 1]` 的 6 条指令 | — | 2.0.0 | 2026-12-05 已核 |
| g11 | 主程序把 print、double 和 21 各放进一个寄存器 | 回显 `p2`：`GLOADV r1, g1`（print）、`GLOADV r2, g0`（double）、`LOAD r3, 21`；`CALL r4, r4, r2` 之后是 `ARGBLK`、`ARG r4`、`CALL r0, r5, r1` | — | 2.0.0 | 2026-12-05 已核 |
| g12–g13 | 21 进了 r1，乘 2 以后 r0 是 42；函数返回，42 交给 print 打印出来 | 源码 `cs/VM.cs:1272-1278`：`DebugMode` 下每条指令之前打印 `r0:{3}, r1:{4}, r2:{5}`，只有这三个；回显 `p2` 的执行记录：`double 0000: NAME r1, k0 … r1:21`；`MUL r0, r2, r3 … r0:42`；`RETURN … r0:42`；回到 `@main 0008: ARGBLK 1`，输出 `42` | — | 2.0.0 | 2026-12-05 已核 |
| g14 | 主程序 13 条，函数 6 条；这是 2.0 才有的做法 | 回显 `p2`：`@main: 13 instructions`、`double: 6 instructions`；`README.md:3`：`MiniScript 2.0 is a complete rewrite` | 「说明文档」开头；路线图：`a complete rewrite of the compiler, bytecode, and virtual machine` | 2.0.0 | 2026-12-05 已核 |

### end

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| i2–i4 | MiniScript 的容易来自几条设计上的决定：调用是整条语句时不写括号，代码块用关键字开头、关键字结尾 | 归纳自第 02 章：手册第 5、6 页；论文第 2 页 | 回显 `a1`、`e1` | 2.0.0 | 2026-12-05 已核 |
| i5–i7 | 这些决定没有让解析程序少做事，只是把它从写代码的人那里挪到了写解析器的人那里：词法分析多带一个空格标记，解析器多一个开关 | 源码 `cs/Lexer.cs:22`（标记）、`cs/Parser.cs:353`（开关） | `notes/miniscript.g4:8-10`；`notes/UNARY_MINUS_QUIRK.md` | 2.0.0 | 2026-12-05 已核。「没有少做事、只是挪了地方」是本片的归纳 |
| i8 | 开头那两行，就是这样被分开的 | 源码 `cs/Lexer.cs:22`（记号带空格标记）与 `cs/Parser.cs:267-300`、`cs/Parser.cs:353`（最外层开关） | 回显 `out_05_call.txt` 的 `c3`、`c4`：两行只差一个空格，一行打印 3 后报错，一行打印 6 | 2.0.0，官方 Windows 发布包 | 2026-12-06 已核（定位与 o5–o7、c4–c6、e9–e11、f10–f14 是同一处） |
| i9–i10 | 一门语言的语法能省到哪一步，取决于解析程序愿意替人分辨多少东西 | 本片的结论，由 i5–i7 推出 | — | — | 归纳，不是引用 |

## 第 7 稿（已被第 8 稿取代）

第 7 稿（2026-12-06）由制作方按策划者「整个推导重做, 文案最好控制在3:30-4:30, 不要询问我自己修改」的要求整条重写：章节改成开场、01 括号去哪了、02 一个空格、03 解析程序怎么分辨、04 指令和寄存器、结尾、片尾，句号按场景顺次重排。**没有新增的事实**：每一句都能在前面「逐章」一节（第 6 稿修订的句号）已核的条目里找到出处；下表只做句号对照，出处、印证与适用版本看对应的旧条目。

| 第 7 稿句号 | 陈述 | 对应第 6 稿修订的已核条目 |
|---|---|---|
| o1 | MiniScript 是一门脚本语言，2017 年发布 | open o1 |
| o2 | 它的设计者是 Joe Strout | open o2 |
| o3–o4 | 手册封面上印着一句话：世界上最容易的计算机语言 | open o12。只有这一处出处，是作者印在封面上的自我评价；由画面上的出处标签注明 |
| o5–o7 | 两行代码只差一个空格，结果却不相同：上面一行先打印 3 然后报错，下面一行打印 6 | open o7–o9（回显 `out_05_call.txt` 的 `c4`、`c3`） |
| o8 | 一个空格，为什么能改变程序的意思？ | 提问，不含事实陈述（open o10 的说法改成问句） |
| o9 | 带路的，是官网上的吉祥物 | open o11 |
| a1 | 关键字 21 个，控制结构只有三种 | 01 它有多简单 a4（两行） |
| a2 | 规则少不等于容易，要看写出来是什么样 | 过渡句（原 01 章 a5） |
| a3–a4 | 多数语言调用函数都要写括号；MiniScript 里调用是整条语句时可以不写 | 02 括号去哪了 b4–b5 |
| a5–a7 | 调用嵌在别的表达式里时仍然要写括号；`print ceil(rnd * 10)` 里最外层的 print 不写括号，里面的 ceil 要写 | 02 括号去哪了 b6–b9 |
| a8–a9 | 括号省掉了，读代码的程序就得自己分辨：一个括号到底属于谁 | 引出下一章的问题（原 02 章 b10–b11） |
| c1 | 回到开头那两行 | 过渡句（原 03 章 c1） |
| c2–c3 | 第一行括号紧跟 print，是一次普通的调用，打印出 3；后面的乘 2 没有东西可乘，报错 | 03 空格的代价 c2–c3 |
| c4–c6 | 第二行多了一个空格，括号不再属于 print 而是参数的开头；括号先算，再乘 2，结果才是参数，打印出 6 | 03 空格的代价 c4–c6 |
| c7 | 而且这条规则只在语句的最外层成立 | 03 空格的代价 c11 |
| e1 | 2.0 版在 2026 年 10 月发布，实现整个重写过 | 01 它有多简单 a1、a2 |
| e2 | 读懂源代码的程序，统称为解析程序 | 04 实现：切成记号 e2–e4 |
| e3–e4 | 从源代码到运行要经过四步：切成记号，排成树，编成指令，最后执行指令 | 04 实现：切成记号 e2–e4 |
| e5 | 第一步是词法分析，把字符切成一个个记号 | 04 实现：切成记号 e5 |
| e6 | 每个记号还多带一个标记：它前面有没有空格 | 04 实现：切成记号 e10 |
| e7 | 解析调用语句时，才靠这个标记分辨括号属于谁 | 04 实现：切成记号 e11–e12 |
| e8 | 第二步是语法分析，把记号排成一棵树 | 05 实现：一张优先级表 f1 |
| e9 | MiniScript 用的是 Pratt 解析器 | 05 实现：一张优先级表 f2–f3 |
| e10 | 核心是一张优先级表 | 05 实现：一张优先级表 f4–f5 |
| e11 | 可省略括号的调用，这张表表达不了 | 05 实现：一张优先级表 f8 |
| e12–e14 | 解析程序只好加一个开关：读到语句最外层的表达式时打开，一进参数或括号里面就关上 | 05 实现：一张优先级表 f10–f12 |
| e15 | 开头第二行那个空格，就是在这里被分辨的 | 05 实现：一张优先级表 f9 |
| g1 | 第三步把树编成指令，第四步由虚拟机执行 | 06 实现：指令和寄存器 g1–g2 |
| g2–g3 | 用调试模式运行 `print double(21)`：主程序 13 条，函数 double 6 条 | 06 实现：指令和寄存器 g8–g10、g14（回显 `out_07_pipeline.txt` 的 `p2`） |
| g4–g5 | 21 进了寄存器 r1，乘 2 以后 r0 是 42；函数返回，42 交给 print 打印出来 | 06 实现：指令和寄存器 g12–g13 |
| i1 | 回到开头的问题 | 过渡句（原 end i1） |
| i2–i3 | MiniScript 的容易来自一条设计上的决定：调用本身就是整条语句时，不写括号 | end i2–i4 |
| i4–i7 | 这没有让解析程序少做事，只是把分辨的工作从写代码的人那里挪到了写解析器的人那里：词法分析多带一个空格标记，解析器多一个开关 | end i5–i7（「没有少做事、只是挪了地方」是本片的归纳） |
| i8–i9 | 语法能省到哪一步，取决于解析程序愿意替人分辨多少东西 | end i9–i10（归纳，不是引用） |

## 第 8 稿（已被第 9 稿取代）

第 8 稿（2026-12-07）由制作方按策划者「然后结尾过于冗长 叙事也优化 目前缺乏吸引观众的观看兴趣 比较一脸懵逼 标准是 假设观众从B站首页点进来 看得懂 看得下 你可以自主修改」的要求改写：开场先给两行代码的谜题，01 章从 `print("Hello")` 讲起，03 章删去版本与重写的交代和 Pratt 解析器这个词、末尾用开头那两行把「空格标记 + 开关」走一遍，结尾收成三句；句号按场景顺次重排。**没有新增的事实**：每一句都能在第 1–7 稿已核的条目里找到出处；下表只做句号对照，出处、印证与适用版本看对应的旧条目。02 章（c1–c7）与第 7 稿逐字相同。

| 第 8 稿句号 | 陈述 | 对应已核条目 |
|---|---|---|
| o1 | 两行代码，只差一个空格 | 引子，不含事实陈述；两行代码与输出见 o2–o3 |
| o2–o3 | 上面一行先打印 3 然后报错；下面一行打印 6 | 第 7 稿 o5–o7（回显 `out_05_call.txt` 的 `c4`、`c3`） |
| o4 | 一个空格，凭什么改变程序的意思？ | 提问，不含事实陈述（第 7 稿 o8） |
| o5 | 这门语言叫 MiniScript，它的手册封面上写着 | 第 7 稿 o1（open o1）与 o3–o4（open o12） |
| o6 | 世界上最容易的计算机语言 | 第 7 稿 o3–o4（open o12）。只有这一处出处，是作者印在封面上的自我评价；由画面上的出处标签注明 |
| o7 | 它还有一条规矩：调用函数时，括号有时可以省略 | 第 7 稿 a3–a4（02 括号去哪了 b4–b5） |
| o8 | 我是官网上的吉祥物 | 第 7 稿 o9（open o11） |
| o9 | 语法省下的东西，是谁在背后补回来的？ | 全片的核心问题，提问，不含事实陈述 |
| a1 | 多数语言里，调用函数都要写一对括号 | 第 7 稿 a3–a4（02 括号去哪了 b4–b5） |
| a2 | 比如 `print("Hello")`，括号里是它要打印的内容 | 第 1、2 稿 b9–b10（回显 `out_05_call.txt` 的 `a2`：`print("Hello")` 输出 `Hello`）。「括号里是它要打印的内容」是对这个例子的说明 |
| a3–a4 | MiniScript 里，调用本身就是整条语句时，括号可以省略 | 第 7 稿 a3–a4（02 括号去哪了 b4–b5） |
| a5–a7 | 调用嵌在别的算式里时照样要写；`print ceil(rnd * 10)` 里最外层的 print 不写括号，里面的 ceil 要写 | 第 7 稿 a5–a7（02 括号去哪了 b6–b9） |
| a8–a9 | 括号省掉了，读代码的程序就得自己分辨：一个括号到底属于谁 | 引出下一章的问题（第 7 稿 a8–a9） |
| c1–c7 | 与第 7 稿逐字相同 | 第 7 稿 c1–c7 |
| e1 | 读懂源代码的程序，统称为解析程序 | 第 7 稿 e2（04 实现：切成记号 e2–e4） |
| e2–e3 | 从源代码到运行要经过四步：切成记号，排成树，编成指令，最后执行指令 | 第 7 稿 e3–e4（同上） |
| e4 | 第一步，把字符切成一个个记号 | 第 7 稿 e5（04 实现：切成记号 e5） |
| e5 | 记号是代码里最小的、有意义的单位 | 04 实现：切成记号 e6（第 6 稿新增；本片下的定义，不是引用） |
| e6 | 每个记号还多带一个标记：它前面有没有空格 | 第 7 稿 e6（04 实现：切成记号 e10） |
| e7 | 平时用不上，解析调用语句时，才靠它分辨括号属于谁 | 第 7 稿 e7（04 实现：切成记号 e11–e12） |
| e8 | 第二步，把记号排成一棵树 | 第 7 稿 e8（05 实现：一张优先级表 f1） |
| e9 | 谁先算、谁后算，靠的是一张优先级表 | 第 7 稿 e10（05 实现：一张优先级表 f4–f5） |
| e10 | 可省略括号的调用，这张表表达不了 | 第 7 稿 e11（05 实现：一张优先级表 f8） |
| e11–e13 | 解析程序只好加一个开关：读到语句最外层的表达式时打开，一进参数或括号里面就关上 | 第 7 稿 e12–e14（05 实现：一张优先级表 f10–f12） |
| e14–e15 | 回到那两行。第一行，括号前面没有空格，开关不起作用，括号照旧跟着 print | 第 7 稿 c2–c3、e6–e7、e12–e14 的合用。源码 `cs/Parser.cs:329-330`（`AtCallArgument`：前面没有空格的 `(` 不算参数的开始）、`cs/Parser.cs:388`（`ParseExpressionFrom` 传 `true`）；回显 `c4` |
| e16–e17 | 第二行，括号前面有空格，开关又是打开的，括号就成了参数的开头 | 第 7 稿 c4–c6、e6–e7、e12–e14 的合用。源码 `cs/Parser.cs:459-467`（语句最外层、标识符后面跟着前面有空格的 `(`：按不带括号的调用语句解析参数）；回显 `c3` |
| g1 | 第三步把树编成指令，第四步由虚拟机执行 | 第 7 稿 g1（06 实现：指令和寄存器 g1–g2） |
| g2–g3 | 用调试模式运行 `print double(21)`：主程序 13 条，函数 double 6 条 | 第 7 稿 g2–g3（06 实现：指令和寄存器 g8–g10、g14；回显 `out_07_pipeline.txt` 的 `p2`） |
| g4 | 虚拟机手边有几个小格子，叫寄存器 | 第 7 稿 g4–g5（06 实现：指令和寄存器 g12–g13）。「小格子」是本片下的说法（第 1 稿 g8「各放进一个格子」） |
| g5–g6 | 21 进了寄存器 r1，乘 2 以后 r0 是 42；函数返回，42 交给 print 打印出来 | 第 7 稿 g4–g5（同上） |
| i1 | 回到开头的问题：一个空格，凭什么改变程序的意思？ | 提问，不含事实陈述（第 7 稿 o8） |
| i2 | 因为括号省掉以后，解析程序要靠空格来分辨它属于谁 | 第 7 稿 i4–i7（end i5–i7）与 a8–a9 的合用 |
| i3 | 语法能省到哪一步，取决于解析程序愿意替人分辨多少 | 第 7 稿 i8–i9（end i9–i10；归纳，不是引用） |

**e14–e17 的说法与源码的对应。** 这四句把「空格标记」和「开关」合起来走一遍，是第 8 稿新写的，2026-12-07 对照 `v2.0.0` 的 `cs/Parser.cs` 核过：两行都在语句的最外层，这一层允许调用语句（`ParseExpressionFrom` 传 `true`，`cs/Parser.cs:388`）；不同的是括号前面有没有空格。第一行 `print(2 + 1) * 2`：`AtCallArgument()` 见到前面没有空格的 `(` 就返回 false（`cs/Parser.cs:329-330`），括号照旧是 print 的参数括号，打印 3。第二行 `print (2 + 1) * 2`：括号前面有空格，`AtCallArgument()` 返回 true（`cs/Parser.cs:459`），整条语句按不带括号的调用来解析，`(2 + 1) * 2` 算出来是 6，作为参数传给 print。对标识符开头的语句（如 `print`），决定这一步的是 `AtCallArgument()` 里的空格标记；开关本身在 `GetPrecedence` 里起作用，场合是标识符以外的表达式（如 `m.f (2 + 1) * 2`，`cs/Parser.cs:282-289` 的注释与判断）。旁白里「开关不起作用」「开关又是打开的」说的是这一层的状态，是简化说法。

## 第 9 稿（现稿）

第 9 稿（2026-12-07）由制作方按策划者「自我对抗迭代一两个版本. 另外片尾那个字幕不要那么拖沓, 然后开场还是直接说MiniScript」的要求改写：开场第一句直接点名 MiniScript，结尾收成两句，片尾名单缩短；其余各章与第 8 稿逐字相同，句号不变。**没有新增的事实**：每一句都能在第 1–8 稿已核的条目里找到出处；下表只列改动的句子，出处、印证与适用版本看对应的旧条目。

| 第 9 稿句号 | 陈述 | 对应已核条目 |
|---|---|---|
| o1 前半 | MiniScript 是一门编程语言 | 第 8 稿 o5（open o1：「MiniScript 是一门脚本语言」；第 4 稿起开场第一句用过「它是一门编程语言」）。「编程语言」是「脚本语言」的上位说法；画面上的术语卡写的是「一门脚本语言」 |
| o1 后半 | 两行代码，只差一个空格 | 第 8 稿 o1（引子，不含事实陈述；两行代码与输出见 o2–o3） |
| o5 | 这门语言的手册封面上写着 | 第 8 稿 o5（open o12） |
| i1 | 括号省掉了，解析程序就得靠空格来分辨它属于谁 | 第 8 稿 i2（end i5–i7）与 a8–a9 的合用 |
| i2 | 语法省下的，解析程序补回来 | 第 8 稿 i3（end i9–i10；归纳，不是引用） |
| o2–o4、o6–o9、a1–a9、c1–c7、e1–e17、g1–g6 | 与第 8 稿逐字相同 | 第 8 稿对应条目 |
## 第 1、2 稿的逐章条目（已不上屏，保留供复核）

句号是第 1、2 稿的；第 3 稿按场景顺次重排了句号，对应关系见上面各表。

核对状态写「已核」的，都是 2026-12-05 对照原始来源读过的；实验只在「取证环境」写的条件下做过。第 2 稿（2026-12-06）新增的条目另注核查日期。

**章节编号按第 2 稿**（01–06）；第 1 稿的编号写在标题后的括号里。第 2 稿删去的句号在各章标题下注明，条目保留供复核，不再上屏。

不含事实陈述的过渡与提问（交代位置、引出下一章，或把前面各章再问一遍），逐条列在这里，其余句号见下面各章：

| 句号 | 内容 | 为什么不列入事实表 |
|---|---|---|
| o7–o8 | 它到底有多容易？这份容易是怎么设计出来的，又是怎么实现的？ | 全片的核心问题；答案见下面各章 |
| a11 | 不过，小不等于容易。容易要看写起来是什么样。 | 从「小」转到「容易」 |
| c1 | 回到开头那两行。 | 回到开场的例子 |
| e1 | 语法定下来，轮到实现。 | 从语法设计转到实现 |
| e17 | 开头那两行，先在这一步被切开。 | 把开场的例子接到第一步；「被切开」就是 e5 说的词法分析，没有新的事实 |
| i1 | 回到开头的问题。 | 结尾的开头 |

### open

第 2 稿把 o1 的「画面上两行代码」改成「这两行代码」（只去掉指屏幕的说法，含义没变），并新增 o9。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1–o3 | 这两行代码只差一个空格：`print(2 + 1) * 2` 先打印 3 再报错；`print (2 + 1) * 2` 打印 6 | 回显 `out_05_call.txt` 的 `c4`、`c3` | 源码 `cs/Parser.cs:267-300` 的 `GetPrecedence`：留空格的 `(` 在允许调用语句的地方开始参数列表 | MiniScript 2.0.0，官方 Windows 发布包 | 2026-12-05 已核 |
| o4 | 在这门语言里，空格有时候是语法的一部分 | `notes/UNARY_MINUS_QUIRK.md`「The Quirk」一节：多数情况忽略空格，有两处例外 | 回显 `b1`–`b7`、`c1`–`c6` | 同上；手册第 5 页「空格随便加」说的只是运算符之间 | 2026-12-05 已核 |
| o5 | 这门语言叫 MiniScript | 官网首页的标题与首句 | 手册封面 | 截至 2026-12-05 | 2026-12-05 已核 |
| o6 | 手册封面上印着一句话：世界上最容易的计算机语言 | 手册封面：`Learn to read, write, and speak the world's easiest computer language`（回显 `out_11_docs.txt`） | 无第二出处。这是作者印在封面上的自我评价，不是测量结果；片名里的「最简单」对应这一句 | 手册 Version 2.0（2026-09-29） | 2026-12-05 已核。只此一处出处，旁白写成「手册封面上印着」，不说成客观事实 |
| o9 | 带路的，是它官网上的吉祥物 | 官网首页的标志图 `img/Icon-flipped.png`（首页 HTML 里是 `<img class="logo" alt="MiniScript logo" width="128" height="128" src="img/Icon-flipped.png"/>`；存 `research/_src/web/miniscript-org-home.html` 与 `miniscript-org-Icon-flipped.png`，256×256） | 作者博客《Why MiniScript?》「OK, but why a chinchilla?」一节：`That cute character to the left is Minnie, the MiniScript chinchilla. The chinchilla was selected for the mascot because…`（存 `research/_src/web/luminaryapps-why-miniscript.html`） | 截至 2026-12-06 | 2026-12-06 已核（第 2 稿新增，制作方对照两份原始文件读过后再写）。旁白只说「官网上的吉祥物」，不说是哪种动物：出处写的是 chinchilla（龙猫），不是老鼠 |

### 01 它有多简单

第 2 稿删去 a3、a4–a7、a10：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| a1 | MiniScript 是 Joe Strout 设计的脚本语言 | 官网首页：`MiniScript is written and maintained by Joe Strout, with help from the community.` | 手册封面署名 `Joe Strout`；论文作者 | 截至 2026-12-05 | 2026-12-05 已核 |
| a2 | 2017 年第一次发布 | 发布说明：`Version 1.0: Apr 27, 2017 — Initial release.` | 官网新闻页：`since MiniScript's first release in 2017` | 截至 2026-12-05 | 2026-12-05 已核 |
| a2 | 2.0 版在 2026 年 10 月发布 | 官网 `/cmdline/` 的版本历史：`2.0  Oct 23 2026` | 官网新闻：`2026-10-23 Announcing MiniScript 2.0!`；`v2.0.0` 标签的提交时间 2026-10-23 | 截至 2026-12-05 | 2026-12-05 已核 |
| a3 | 2.0 把整个实现重写了 | 官网 `/cmdline/`：`Complete rewrite of both the MiniScript core, and the command-line host.` | 「说明文档」开头：`MiniScript 2.0 is a complete rewrite of MiniScript`；`README.md:3` | 2.0.0 | 2026-12-05 已核 |
| a3 | 语法基本没变 | 「说明文档」「What hasn't changed」一节：`the syntax, the standard intrinsics, the lib modules … No intrinsic from 1.6.2 was removed.` | 同文开头：`the great majority of 1.x programs run unchanged`。文档列出的例外：`^` 改成右结合、`super.x = v` 的含义变了、个别赋值在编译期报错 | 2.0.0 对 1.6.2 | 2026-12-05 已核。「基本」对应这些例外 |
| a4–a5 | 定位是给学习编程的人用，也给别的程序嵌进去用 | 官网首页：`a clean, simple language for embedding or learning to program` | 手册第 4 页：`designed as an embedded programming language` | 截至 2026-12-05 | 2026-12-05 已核 |
| a6–a7 | 嵌入的意思是，放进一个游戏或者软件里，让用户在里面写脚本 | 手册第 4 页：`you will usually use it inside some other program, such as a video game, or the command-line MiniScript program` | 博客「Easy to Embed」一节 | 2.0.0 | 2026-12-05 已核 |
| a8 | 整个语言的核心，印在一页速查表上 | 速查表 PDF 共 1 页（回显 `out_11_docs.txt`） | 博客「Right-Sized」一节：`The core can be described in a one-page reference.` | 速查表 version 1.5；2026-12-05 | 2026-12-05 已核 |
| a9 | 关键字 21 个 | 回显 `out_04_source_size.txt`：`Lexer.cs` 里 21 个关键字分支 | 手册各章出现的保留字与之相符 | 2.0.0（`main` 后来把 `true`、`false`、`null` 也设为关键字，见文末） | 2026-12-05 已核 |
| a9 | 控制结构只有三种：if、while、for | 论文第 2 页：`MiniScript uses three control flow constructs: if/else, while, and for.` | 速查表「Control Flow」一栏；回显 `e1`–`e3` | 2.0.0 | 2026-12-05 已核 |
| a10 | 数据类型主要也是四种：数字、字符串、列表和映射 | 手册第 13 页：`there are four primary data types: numbers, strings, lists, and maps` | 论文第 2 页（2021 年时写的是「恰好六种」）；回显 `i1` 用 `info(x).type` 报出 7 种类型名 | 2.0.0 | 2026-12-05 已核。旁白说「主要」，因为另有 funcRef、null、error |

### 02 括号去哪了

第 2 稿删去 b3、b4、b5、b7、b9、b10、b13、b15、b16：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| b1–b2 | 多数语言用大括号或者缩进划分代码块；MiniScript 用关键字：if 开始，end if 结束 | 手册第 5 页：`code blocks always begin with a keyword (if, for, while, or function) and end with a matching end statement` | 论文第 2 页：`code blocks are delimited by keywords rather than curly braces or parentheses`；回显 `e1` | 2.0.0 | 2026-12-05 已核。「多数语言」的依据是手册同一句对 C 系语言的描述 |
| b3 | while、for、function 也一样 | 手册第 5 页（同上句括号里的四个关键字） | 源码 `cs/Parser.cs:575` 的 `RequireEndKeyword` 分别要求 `end if`、`end while`、`end for`、`end function`；回显 `x3`：`got Keyword(while) where Keyword(if) is required` | 2.0.0 | 2026-12-05 已核 |
| b4 | 缩进只是给人看的，写不写都行 | 手册第 5 页：`MiniScript doesn't care how or whether you indent your code` | 回显 `d4`：不缩进与乱缩进的程序输出相同 | 2.0.0 | 2026-12-05 已核 |
| b6、b8 | 多数语言调用函数要写括号；MiniScript 里，调用本身就是整条语句时，括号不用写 | 论文第 2 页：`they can (and should) be omitted any time a function call is the statement itself, rather than part of some larger expression` | 手册第 6 页第 2 条：`except when the function call is the entire statement` | 2.0.0 | 2026-12-05 已核 |
| b9–b10 | `print "Hello"` 与 `print("Hello")` 结果一样 | 回显 `a1`、`a2` | 手册第 6 页的倒计时例子；回显 `m2` | 2.0.0，官方 Windows 发布包 | 2026-12-05 已核 |
| b11、b12、b14 | 括号没有全部消失：嵌在别的表达式里的调用要写括号；`print ceil(rnd * 10)` 里只有 ceil 要括号 | 论文第 2 页：`only ceil requires parentheses (because it takes arguments but is not the statement root)` | 手册第 6 页：`print cos(0) // parens needed`；回显 `m1`（正常输出）、`a5`（去掉 ceil 的括号后编译错误） | 2.0.0 | 2026-12-05 已核 |
| b15–b16 | 作者在 2021 年的论文里说，这样写出来的代码干净，标点很少 | 论文第 2 页：`The result of this policy is clean, syntax-light code characterized by very little punctuation.` | 博客「Clean, Minimal Syntax」一节 | 2.0.0（论文写于 1.x 时期，这条规矩没变） | 2026-12-05 已核 |
| b17–b18 | 去掉括号以后，计算机怎么知道一个括号属于谁 | 引出下一章的问题，不是事实陈述 | — | — | — |

### 03 空格的代价

第 2 稿删去 c5、c7–c9、c12、c16、c17：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c2–c3 | `print(2 + 1) * 2`：括号紧跟 print 是一次普通的调用，打印出 3；后面的乘 2 没有东西可乘，报错 | 回显 `c4`：输出 `3`，然后 `Runtime Error: Uncaught Type error: can't apply '*' to null and number` | 源码 `cs/Parser.cs:327-341` 的 `AtCallArgument`：不留空格的 `(` 不算参数的开始 | 2.0.0，官方 Windows 发布包 | 2026-12-05 已核。「没有东西可乘」对应报错里的 `null` |
| c4、c6 | print 和括号之间空一格，括号的含义变了：括号不再属于 print，而是第一条参数的开头；括号先算，再乘 2，整个结果才是参数，打印出 6 | 源码 `cs/Parser.cs:293-295`：留空格的 `(` 在允许调用语句的地方开始参数列表 | 回显 `c3`（输出 6）、`c5`（`s.show (2 + 1) * 2` 传进去的是 6） | 2.0.0 | 2026-12-05 已核 |
| c7–c8 | 手册说，空格可以随便加；运算符两边多几个少几个，是同一个程序 | 手册第 5 页：`x=4*10+2` 与 `x = 4 * 10 + 2`「exactly the same, as far as MiniScript is concerned」 | 源码 `cs/Lexer.cs` 的 `SkipWhitespace`：跳过空白，只记下有没有 | 2.0.0 | 2026-12-05 已核 |
| c9 | 调用语句是例外 | `notes/UNARY_MINUS_QUIRK.md`「The Quirk」：两处例外都在调用语句上 | 回显 `c3`、`c4`、`b1`、`b6` | 2.0.0 | 2026-12-05 已核 |
| c10、c11 | f 空格减 5 是在调用 f，参数是负 5 | `notes/UNARY_MINUS_QUIRK.md` 的表 | 回显 `b1`–`b4`：`f -5` 输出 `f 收到 -5`；另三种先输出 `f 收到 `（没带参数），再报 `can't apply '-' to null and number` | 2.0.0，官方 Windows 发布包；f 在语句的最外层 | 2026-12-05 已核 |
| c13–c14 | 判断依据是减号前后的空格：前面有空格、后面没有，它才可能是参数的负号 | 源码 `cs/Lexer.cs:404-417`：这样的减号给 `STRONG_NEGATE` 记号，其余给 `MINUS` | 回显 `b1`–`b4` | 2.0.0 | 2026-12-05 已核 |
| c15 | 这条规则只在语句的最外层算数 | 源码 `cs/Parser.cs:279-287`（`STRONG_NEGATE` 只在 `callStatementAllowed` 时让位）与 `cs/Parser.cs:348-352` 的注释（开关只对语句最外层的表达式为真） | `notes/UNARY_MINUS_QUIRK.md`「MiniScript 2 Implementation」；回显 `b6`（`print f -5` 按减法报错）、`b7`（`x = f -5` 按减法报错） | 2.0.0 | 2026-12-05 已核 |
| c18–c19 | 一个空格能改变程序的意思，这是去掉括号的代价 | 由 `c2`–`c17` 归纳 | `notes/miniscript.g4:245-258` 把这两条规则列为语法写法表达不了的东西 | 2.0.0 | 2026-12-05 已核 |

### 04 没有类，只有映射（第 1 稿 04；第 2 稿整章删去）

第 2 稿整章不上屏：条目保留供复核。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| d1–d3 | 函数和数据用同一种写法：定义一个函数，就是把一段函数赋给一个变量，和赋一个数字没有区别 | 博客「First-class functions」：`just an ordinary assignment statement … the value being assigned, in this case, is a function literal` | 回显 `f1`、`p2`；`notes/LANGUAGE_CHANGES.md`「Function Expressions」：2.0 里 `function…end function` 是表达式 | 2.0.0 | 2026-12-05 已核 |
| d4 | 函数也能放进列表，或者当参数传给别的函数 | 论文第 3 页：`Functions in MiniScript are first-class objects and may be stored in variables, passed as parameters, etc.` | 回显 `f2`（列表里放 `@double`、`@inc`）；速查表「Functions」一栏：`Use @ to reference a function without invoking` | 2.0.0 | 2026-12-05 已核。放进列表的是用 `@` 取到的函数本身，不带 `@` 是调用 |
| d5–d6 | 装东西的结构只有列表和 map；map 里可以放数字，也可以放函数 | 手册第 13 页（四种主要类型）；速查表「Maps」：`Keys and values may be any type` | 论文第 2 页第 3、4 条；回显 `g1`、`h1` | 2.0.0 | 2026-12-05 已核 |
| d7–d10 | 读的时候写法一样（点号后面跟名字）：x 存的是数字，读出来是数字；magnitude 存的是函数，读到它时函数自动执行，读出来是算好的结果 | 论文第 3 页：`This is mostly equivalent to the normal square-bracket syntax, unless the value associated with the key is a function reference` | 回显 `g1`：`point.x` 输出 3，`point.magnitude` 输出 5；速查表：`Functions invoked via dot syntax get a self variable` | 2.0.0 | 2026-12-05 已核 |
| d11 | 换成方括号去读同一个名字，拿到的是函数本身 | 回显 `g1`：`point["magnitude"]` 输出 `point.magnitude=function()` | 论文第 3 页（同上：方括号不触发调用） | 2.0.0 | 2026-12-05 已核 |
| d12–d13 | 2.0 的说明文档把这条写成设计原则：把存起来的和算出来的区别，对用的人藏起来 | `docs/NewInMS2.md:243`：`One of MiniScript's design principles is to hide the difference between storage and computation from users of a class.` | 论文第 2 页：`It also makes the difference between computed and stored properties an implementation detail` | 2.0.0 | 2026-12-05 已核 |
| d14 | 面向对象也建在 map 上，没有另外一套类的语法 | 博客「Object-oriented programming」：`Classes in MiniScript are a simple extension of maps.` | 论文第 2 页第 4 条：`Maps also form the basis of the class/object system`；回显 `h1`、`h2` 里没有 `class` 一类的写法 | 2.0.0 | 2026-12-05 已核 |
| d15–d16 | new 复制出一份新的 map，并且记下它是从谁那里来的；自己没有的东西，沿着这条来路往上找 | 论文第 3 页：`creating it with the new operator, which sets a special "__isa" key … the dot operator … will walk this __isa chain until a match is found` | 速查表「Classes & Objects」；回显 `h3`（`rex isa Dog`、`rex isa Animal` 都是 1，`rex.legs` 沿链找到 4） | 2.0.0 | 2026-12-05 已核 |
| d17 | 方法里，self 是调用它的对象，super 是上一级 | 论文第 3 页：`it gets an implicit argument self that refers to the map on which it was invoked`；`a special super keyword allows reference to the base map of the map on which the function was found` | 回显 `h2`（`super.describe` 调到上一级的 `describe`） | 2.0.0 | 2026-12-05 已核 |
| d18 | 就这三样：new、self、super | 博客（同节）：`A couple of additional keywords (new, self, and super) are all that's needed to provide simple but powerful OOP support.` | 论文第 3 页的两段 | 2.0.0 | 2026-12-05 已核 |

### 04 实现：切成记号（第 1 稿 05）

第 2 稿删去 e6、e9、e13–e16：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| e2–e4 | 读懂代码的程序叫解析程序；从源代码到运行起来要经过四步：切成记号，排成树，编成指令，最后执行指令 | 源码的文件划分：`cs/Lexer.cs`、`cs/Parser.cs` 加 `cs/AST.cs`、`cs/CodeGenerator.cs` 加 `cs/Bytecode.cs`、`cs/VM.cs`（回显 `out_04_source_size.txt`） | 回显 `p1`–`p5`：`-d` 先给 `Disassembly`，再逐步执行 | 2.0.0 | 2026-12-05 已核。「解析程序」「四步」是本片对这些文件的统称与划分 |
| e5 | 第一步叫词法分析，把字符切成一个个记号 | 回显 `out_04_source_size.txt`：`Lexer.cs` 455 行 | 源码 `cs/Lexer.cs:1`：`Hand-written lexer for MiniScript` | 2.0.0 | 2026-12-05 已核 |
| e7–e8 | 连续的字母和数字归成一个名字；减号、括号这些符号各自是一个记号 | 源码 `cs/Lexer.cs:152-160`（标识符的字符规则）与 `cs/Lexer.cs:410-440`（单字符记号） | 回显 `out_07_pipeline.txt` 的反汇编：`print`、`"Hi"` 各是一个操作数 | 2.0.0 | 2026-12-05 已核 |
| e9 | 换行和分号被认成同一种记号，都表示一句话结束了 | 源码 `cs/Lexer.cs:436-437`：`;` 与 `\n` 都给 `TokenType.EOL` | 回显 `d3`（分号连写三句）；手册第 4 页 | 2.0.0 | 2026-12-05 已核 |
| e10 | 每个记号还多带一个标记：它前面有没有空格 | 源码 `cs/Lexer.cs:22`：`public Boolean AfterSpace; // True if whitespace preceded this token` | `notes/UNARY_MINUS_QUIRK.md`「MiniScript 1.x Implementation」（1.x 已有同样的标记） | 2.0.0 | 2026-12-05 已核 |
| e11–e12 | 这个标记平时用不上；只有解析调用语句的时候，才用它分辨括号和减号属于谁 | 源码 `cs/Parser.cs:267-300`：`GetPrecedence` 里读 `AfterSpace` 的两处判断 | 回显 `c3`、`c4`、`c1`、`c2` | 2.0.0 | 2026-12-05 已核 |
| e13–e14 | 减号的情形，词法分析直接给出两种记号：普通的减号，和前面有空格、后面没有空格的减号 | 源码 `cs/Lexer.cs:404-417`（`STRONG_NEGATE` 与 `MINUS`） | 回显 `b1`–`b4`；`cs/LangConstants.cs:34-35` | 2.0.0 | 2026-12-05 已核 |
| e15–e16 | 它还认得出从排版软件里粘贴过来的符号，比如这个乘号，报错时提醒该换成什么 | 源码 `cs/Lexer.cs:35-90` 的 `Confusables` 表与报错文字 | 回显 `k3`：`Compiler Error: invalid character '×' (U+00D7 multiplication sign); use '*' instead` | 2.0.0 | 2026-12-05 已核 |

### 05 实现：一张优先级表（第 1 稿 06）

第 2 稿删去 f2、f7–f9、f12、f14–f16、f19、f20：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| f1–f2 | 第二步叫语法分析：把一串记号排成一棵树，叫抽象语法树 | 源码 `cs/Parser.cs:1-2`、`cs/AST.cs`（27 种节点类） | 回显 `out_04_source_size.txt` | 2.0.0 | 2026-12-05 已核 |
| f3–f4 | 难点在先后顺序；MiniScript 用的办法叫 Pratt 解析器 | 源码 `cs/Parser.cs:1-2`：`Pratt parser for MiniScript / Uses parselets to handle operator precedence and associativity` | 源码 `notes/miniscript.g4:3-7`：`hand-written lexer and Pratt parser` | 2.0.0 | 2026-12-05 已核 |
| f5–f6 | 核心是一张优先级表：or 最低，往上依次是 and、not、比较、加减、乘除 | 源码 `cs/LangConstants.cs:9-25` 的 `enum Precedence` | 回显 `out_10_precedence.txt`：`not 0.5 == 0.5` 得 0（not 低于比较）、`2 and 1 == 1` 得 1 | 2.0.0 | 2026-12-05 已核。表里 or 之上还有一级 `ASSIGNMENT`，2.0.0 的解析器不用它，旁白从 or 说起 |
| f7 | 点号、下标和调用，比乘除还高 | 源码 `cs/LangConstants.cs:9-25`：`PRODUCT` 之上依次是 `UNARY_MINUS`、`POWER`、`CALL`；`cs/Parselet.cs:271`、`:305`、`:342`（`CallParselet`、`IndexParselet`、`MemberParselet` 都是 `Precedence.CALL`） | 回显 `out_10_precedence.txt`：`m.a[1]` 得 20 | 2.0.0 | 2026-12-05 已核。`CALL` 之上还有 `ADDRESS_OF`（`@`），所以旁白不说「最紧」 |
| f8–f9 | 除了这张表，还有 35 个小程序，每个管一种记号 | 源码 `cs/Parser.cs:47-102` 的 `RegisterParselets`；`cs/Parselet.cs` | 回显 `out_04_source_size.txt`：`RegisterPrefix` 16 处、`RegisterInfix` 19 处 | 2.0.0 | 2026-12-05 已核。16 个管表达式怎么开始，19 个管怎么接着读；`-`、`(`、`[` 各有两个，有些记号一个也没有，所以不说「每种记号一个」 |
| f10、f11 | 读到一个记号，先看它怎么开始一个表达式；再看下一个记号，只要优先级够高就接着往后读 | 源码 `cs/Parser.cs:344-385` 的 `ParseExpressionAt`，循环在 `:365`：`while ((Int32)minPrecedence < (Int32)GetPrecedence(callStatementAllowed))` | 源码 `cs/Parselet.cs:31-38`（前缀与中缀两类） | 2.0.0 | 2026-12-05 已核 |
| f13 | 免括号的调用，这张优先级表表达不了 | 源码 `cs/Parser.cs:267-300`：`GetPrecedence` 在查中缀表之前先有三条特判，都读记号的 `AfterSpace` 和最外层开关；`notes/miniscript.g4:3-10`：`This grammar is a reading aid … Two things in MiniScript resist an ANTLR grammar entirely … the call statement with no parentheses, and the unary-minus rule that follows from it.` | 同文件 `:245-258` 的两段散文说明（这两条没有写成规则） | 2.0.0 | 2026-12-05 已核。「规则」指该文件用的 ANTLR 语法规则；「这张表表达不了」的依据是查表之前必须先做那三条特判 |
| f24 | 开头第二行那个空格，就是在这里被分辨的 | 源码 `cs/Parser.cs:267-300`：`GetPrecedence` 在查中缀表之前先做三条特判，读记号的 `AfterSpace` 与最外层开关；留空格的 `(` 在允许调用语句的地方开始参数列表 | 回显 `out_05_call.txt` 的 `c3`、`c4`：第二行打印 6，第一行打印 3 后报错 | 2.0.0 | 2026-12-06 已核（第 2 稿新增，定位与 f13–f16、c4–c6 是同一处） |
| f17、f18 | 解析程序只好另外处理，办法是一个开关：读到一条语句最外层的表达式时，开关是打开的 | 源码 `cs/Parser.cs:327-341` 的 `AtCallArgument`、`cs/Parser.cs:454-475`（把后面的表达式收作参数）、`cs/Parser.cs:353`（`ParseExpressionAt` 的 `callStatementAllowed`） | 回显 `a1`、`b1` | 2.0.0 | 2026-12-05 已核 |
| f21 | 进了参数、等号右边或者括号里面，开关就关上了 | 源码 `cs/Parser.cs:348-352` 的注释：`true only for the outermost expression of a statement -- never for an argument, an assignment's right-hand side, a condition, or anything inside brackets` | 回显 `a7`（`print double 21` 编译错误）、`b6`、`b7` | 2.0.0 | 2026-12-05 已核 |
| f22–f23 | 所以 f 空格减 5，在语句最外层是调用，放进 print 的参数里就成了减法 | 回显 `b1`、`b6` | 源码 `cs/Parser.cs:279-287` | 2.0.0 | 2026-12-05 已核 |

### 06 实现：指令和寄存器（第 1 稿 07）

第 2 稿删去 g5–g7、g11、g15、g17、g18：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| g1–g2 | 第三步把树编成指令，第四步执行这些指令；专门负责执行指令的这一部分叫虚拟机 | 源码 `cs/CodeGenerator.cs`、`cs/VM.cs`；`notes/VM_DESIGN.md:3` | 回显 `p1` 的 `Executing @main with VM...` | 2.0.0 | 2026-12-05 已核。后半句是本片下的定义 |
| g3–g4 | 用调试模式运行能看到真实编出来的指令；打印 Hi 这一句话是 7 条 | 回显 `p1`：`-d` 输出 `@main: 7 instructions`，七条依次是 `GLOADV`、`LOAD`、`ARGBLK`、`ARG`、`CALL`、`ERRCHK`、`RETURN` | 源码 `cs/Disassembler.cs` | 2.0.0，官方 Windows 发布包 | 2026-12-05 已核 |
| g5–g6 | 每条指令 32 位：高 8 位是操作类型，其余 24 位是操作数 | `notes/VM_DESIGN.md:3`：`Instructions are fixed-width, 32-bit values, with 8 bits for the opcode and 24 bits for the operand(s)` | 源码 `cs/Bytecode.cs:167`：`OP(instruction) => (Byte)((instruction >> 24) & 0xFF)`；回显 `p1` 每条指令的 8 位十六进制 | 2.0.0 | 2026-12-05 已核 |
| g7 | 操作类型一共 63 种 | 回显 `out_04_source_size.txt`：`enum Opcode` 63 个 | 源码 `cs/Bytecode.cs:20-85` | 2.0.0 | 2026-12-05 已核 |
| g8–g9 | 前两条指令把 print 函数和字符串各放进一个格子；寄存器就是虚拟机里这样的格子，编号从 r0 起 | 回显 `p1`：`GLOADV r1, g0`、`LOAD r2, k0`；`Local var registers: 4` | `notes/VM_DESIGN.md:3`（寄存器式）、`:5`「Registers」；调试输出固定只打印前三个寄存器（`cs/VM.cs:1273-1277`），`CALL r0, r3, r1` 里还用到 r3 | 2.0.0 | 2026-12-05 已核。「格子」是本片下的定义；这个程序有 4 个寄存器，执行记录只打出 r0 到 r2，所以不说「编号 r0 到 r2」 |
| g10 | 中间三条指令把参数交给 print，并且调用它 | 回显 `p1`：`ARGBLK 1`、`ARG r2`、`CALL r0, r3, r1` | `notes/FUNCTION_CALLS.md`「Example」 | 2.0.0 | 2026-12-05 已核 |
| g11 | 倒数第二条检查结果是不是出错了，最后一条是返回 | 回显 `p1`：`ERRCHK r0`、`RETURN` | `notes/VM_DESIGN.md`「Discarded errors: `ERRCHK`」 | 2.0.0 | 2026-12-05 已核 |
| g12–g14 | 带函数的程序：double 是把参数乘 2 的函数，被单独编成 6 条指令 | 回显 `p2`：`double(x) [function 1]` 的 6 条指令 | — | 2.0.0 | 2026-12-05 已核 |
| g15 | 主程序先用两条指令，把这个函数存进变量 double | 回显 `p2`：`FUNCREF r1, k0`、`GSTORE r1, g0`（`g0. double`） | — | 2.0.0 | 2026-12-05 已核 |
| g16 | 再把 print、double 和 21 各放进一个寄存器 | 回显 `p2`：`GLOADV r1, g1`（print）、`GLOADV r2, g0`（double）、`LOAD r3, 21`；`CALL r4, r4, r2` 之后是 `ARGBLK`、`ARG r4`、`CALL r0, r5, r1` | — | 2.0.0 | 2026-12-05 已核 |
| g19、g20 | 21 进了 r1，乘 2 以后 r0 是 42；函数返回，42 作为参数交给了 print | 源码 `cs/VM.cs:1272-1278`：`DebugMode` 下每条指令之前打印 `r0:{3}, r1:{4}, r2:{5}`，只有这三个；回显 `p2` 的执行记录：`double 0000: NAME r1, k0 … r1:21`；`MUL r0, r2, r3 … r0:42`；`RETURN … r0:42`；回到 `@main 0008: ARGBLK 1`，输出 `42` | — | 2.0.0 | 2026-12-05 已核 |
| g21 | 主程序 13 条，函数 6 条；这种做法是 2.0 才有的 | 回显 `p2`：`@main: 13 instructions`、`double: 6 instructions`；`README.md:3`：`MiniScript 2.0 is a complete rewrite` | 「说明文档」开头；路线图：`a complete rewrite of the compiler, bytecode, and virtual machine` | 2.0.0 | 2026-12-05 已核 |

### 08 换一种执行方式（第 1 稿 08；第 2 稿整章删去）

第 2 稿整章不上屏：条目保留供复核。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| h1–h3 | 之前的 1.x 做法不一样：把代码解析成三地址码；每一行是四个格子：结果、运算、两个操作数 | 1.x 源码 `MiniScript-cs/MiniscriptTAC.cs:58-61`：`lhs`、`op`、`rhsA`、`rhsB` | 回显 `out_04_source_size.txt`：`TAC.Line` 的 `enum Op` 33 个 | 1.6.2 | 2026-12-05 已核 |
| h4 | 执行时一行一行地读，每读一行，都重新判断是什么运算 | 1.x 源码 `MiniscriptTAC.cs:194` 起的 `Evaluate`：逐个比较 `op` | 同文件 `:558` 的 `lineNum`（下一行要执行的行号） | 1.6.2 的 C# 版 | 2026-12-05 已核。C++ 版没有逐行对照 |
| h5 | 2.0 换成了前面看到的这种指令，也就是字节码 | `README.md:5`：`The VM uses 32-bit fixed-width instructions` | 路线图：`a complete rewrite of the compiler, bytecode, and virtual machine (VM)`；回显 `p1`–`p5` | 2.0.0 | 2026-12-05 已核 |
| h7–h8 | 2.0 先用 C# 写成，再由一个转译程序翻译成 C++ | `README.md:5`：`developed in C# and transpiled to C++ for production performance` | `notes/adr/0001-transpile-cs-to-cpp.md` | 2.0.0 | 2026-12-05 已核 |
| h9–h10 | 这个转译程序有 1924 行，它自己就是用 MiniScript 写的 | `tools/transpile.ms`：1924 行；文件开头：`C# -> C++ Transpiler for MiniScript 2.0`，用法 `miniscript transpile.ms …` | `README.md` 的 `tools/build.sh transpile` 一步 | 2.0.0 | 2026-12-05 已核 |
| h11–h12 | 解析器、代码生成器这些部分只写一遍，C# 版和 C++ 版不会各走各的 | `notes/adr/0001-transpile-cs-to-cpp.md`：「Consequences」：`parser, compiler, code generator, test code, etc. can be written just once, in C#`；「Context」：1.x 手工移植是 `a frequent source of bugs and minor behavior differences` | 「说明文档」里 1.x 两版行为不一致的例子（字符串按什么计数、map 的顺序） | 2.0.0 | 2026-12-05 已核 |
| h13–h14 | 作者拿 2.0 和 1.6.2 比过：C++ 版平均快 25 倍左右，C# 版平均快 3 倍左右 | `docs/NewInMS2.md:12`：`the C++ build of 2.0 runs 5-50x faster than 1.6.2 depending on the workload, averaging around 25x; the C# build averages about 3x faster` | `notes/adr/0003-no-int-type.md` 的测试表（作者的另一次测试）：平均 0.225 秒对 1.6.2 的 6.420 秒 | 2.0.0 对 1.6.2 | 2026-12-05 已核出处。本片没有复测，旁白写明是作者的测试；第 2 稿整章删去，不再上屏 |

### end

第 2 稿删去 i5、i8：条目保留供复核，不再上屏。

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| i2–i4 | MiniScript 的容易来自几条拿定了的主意：调用是整条语句时不写括号，块用关键字开头和结尾 | 归纳自第 02 章：手册第 5、6 页；论文第 2 页 | 回显 `a1`、`e1` | 2.0.0 | 2026-12-05 已核。第 2 稿删去 i5（「函数和数据是同一种写法，也没有类」），这一条随第 04 章一起不上屏；i4 的句末由逗号改成句号，列举到此收住 |
| i6–i7、i9 | 这些主意没有让解析程序的工作变少，只是把它挪到了写解析器的人那里：词法分析多带一个空格标记，解析器多一个开关 | 源码 `cs/Lexer.cs:22`（标记）、`cs/Parser.cs:353`（开关） | `notes/miniscript.g4:8-10`；`notes/UNARY_MINUS_QUIRK.md` | 2.0.0 | 2026-12-05 已核。「没有变少、只是挪了地方」是本片的归纳。第 2 稿删去 i8（「挪过去的东西有两样：」） |
| i12 | 开头那两行，就是这样被分开的 | 源码 `cs/Lexer.cs:22`（记号带空格标记）与 `cs/Parser.cs:267-300`、`cs/Parser.cs:353`（最外层开关） | 回显 `out_05_call.txt` 的 `c3`、`c4`：两行只差一个空格，一行打印 3 后报错，一行打印 6 | 2.0.0，官方 Windows 发布包 | 2026-12-06 已核（第 2 稿新增，定位与 o1–o3、c4–c6、e10–e12、f17–f23 是同一处） |
| i10–i11 | 一门语言的语法能省到哪一步，取决于解析程序愿意替人分辨多少东西 | 本片的结论，由 i6–i7、i9 推出 | — | — | 归纳，不是引用 |

## 取证中发现、没有进入成片的事实

| 事实 | 出处 |
|---|---|
| `main` 在 `v2.0.0` 之后把 `true`、`false`、`null` 设成关键字（`cs/LangConstants.cs` 的 `KW_TRUE` 等三个记号类型）；`v2.0.0` 里它们是普通标识符，`true = 5` 能通过编译，但之后读到的 `true` 仍是 1 | 回显 `out_03_release.txt`（提交数）、`out_06_syntax.txt` 的 `i3` |
| 手册「Complete Operator List」（第 20 页起）把 `isa` 排在比较运算之下、`@` 排在 `^` 之下；源码 `cs/LangConstants.cs` 里 `isa` 在比较之上、`@` 在 `^` 之上。运行结果与源码一致：`1 isa number == 1` 得 1，`not 0.5 == 0.5` 得 0 | 回显 `out_10_precedence.txt` |
| `print double 21` 是编译错误：`print` 把紧跟的表达式 `double` 当作第一条参数，多出来的 `21` 报 `Expected end of line` | 回显 `a7` |
| `l.push[0]` 不留空格时把下标 0 取到的 `null` 压进列表，得到 `[1, 2, 3, null]` | 回显 `c2` |
| 全是常量的算式在编译时算好：`print 2 + 3 * 4` 的指令里直接是 `LOAD r2, 14` | 回显 `p3` |
| `x > 5` 编成 `LT r0, r2, r1`：两个操作数对调，比较的方向换成小于 | 回显 `p4` |
| 官方发布包在编译错误和运行时错误之后仍返回退出码 0 | 回显 `out_08_errors.txt` |
| 官方发布包的自带测试：集成测试 914 个全部通过（`Integration tests: 914 passed, 0 failed, 914 total`），单元测试跑完；`--test` 要在含 `tests/testSuite.txt` 的目录下运行 | 回显 `out_09_tests.txt` |
| 作者另一次测试的平均值：C++ 版 2.0 用时 0.225 秒，1.6.2 用时 6.420 秒（约 28 倍）；C# 版 2.188 秒（约 3 倍）。官网新闻与 `README.md` 写的是「up to 45X faster」 | `notes/adr/0003-no-int-type.md` 的表；回显 `out_11_docs.txt` |
| 论文表 1（2021 年，1.x 时期）：MiniScript 13,752 行、46 个文件；Lua 29,469 行、62 个文件；Python 661,775 行、718 个文件 | 论文第 2 页 |
| 2.0.0 的 C# 源码共 24,497 行、33 个文件；转译产物 17,252 行 `.g.cpp` 加 10,723 行 `.g.h`；手写的 C++ 核心 7,658 行 | 回显 `out_04_source_size.txt` |
| 1.6.2 的 `Keywords.all` 列了 20 个保留字，其中有 `repeat`，没有 `self`、`super`、`locals`、`outer`、`globals` | 回显 `out_04_source_size.txt`；1.x 源码 `MiniscriptKeywords.cs` |
| 2.0 新增 `error` 类型：`info(x).type` 共报出 number、string、list、map、funcRef、null、error 七种；类型不对的运算返回错误值，`e or 99` 得 99，错误值单独成一句时程序停下 | 回显 `i1`、`z1`–`z6`；「说明文档」「Errors are values」 |
| 命令行版 1.0 于 2019-09-13 首次发布；官网首页说「continuous development since 2016」；路线图说 2025 年底时 MiniScript 八岁 | 官网 `/cmdline/`、首页；路线图 |
| 逻辑运算是模糊逻辑：`0.5 and 1` 得 0.5，`not 0.25` 得 0.75；`2^3^2` 得 512（右结合，1.x 是 64） | 回显 `i2`、`j6`；手册第 13 页；「说明文档」 |
| 词法分析接受 `.5` 这样的数字（`cs/Lexer.cs:204`），而 `notes/miniscript.g4:198` 的注释说 `.5` 不是数字；以代码为准 | 回显 `k2` |
| 中文网络上没有找到「MiniScript：最简单的编程语言」的独立出处；一次搜索摘要里说这是常见标签，但没有给出任何链接，不作为依据 | 2026-12-05 的四次搜索；可用的出处只有手册封面 |

## 复核

未做。成片后逐句、逐画面再核一遍。
