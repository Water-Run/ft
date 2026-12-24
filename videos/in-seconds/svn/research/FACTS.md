# SVN 中心仓库、冲突解决与中心化边界

## 对象与解释路径

2026-12-12 核查 Apache Subversion 1.15.0 及官方文档、Pro Git 第二版。全片围绕「两人同时改同一行，SVN 怎样防止后保存覆盖前一次、冲突归谁解决、以及它和 Git 的核心区别」展开：
1. 从两人同改网页被覆盖的痛点切入，交代 SVN 2000 年由 CollabNet 发起以替代 CVS、2004 年发布 1.0、2010 年成为 Apache 顶级项目的来历；
2. 用同一个 `<button>下载</button>` 走完导入 r1、签出工作副本（本机只存当前版本，完整历史留在中心仓库）、各自本地保存、小张先提交 r2、小林提交触发过期拦截（E160028）；
3. 明确「先提交者已落袋，后提交者负责更新与解决」：展示不同行自动合并（`G`）与同一行冲突（`C`、冲突标记与 `.mine / .r1 / .r2` 三个参考文件），讲清解决方式（留一方或手工融合）以及 `svn resolve` 后仍为 r2、重新提交才生成 r3；
4. 拉远对比 SVN（中心化、断网可改不可提交 `E170013`、全库递增整数版本号）与 Git（2005 年诞生、分布式全库镜像、可离线提交），并以实测展示单子目录签出、按路径权限与二进制文件锁（`svn lock` / `E160039`），说明今天为何仍有团队使用 SVN。

## 取证环境

- Windows x64，Python 3.14.10。取自 [VisualSVN 命令行工具下载页](https://www.visualsvn.com/downloads/)（厂商标注 2026-10-09）的 [x64 独立压缩包](https://www.visualsvn.com/files/Apache-Subversion-1.15.0-x64.zip)，SHA-256 为 `98bb798dd6c70cc875b9bdacd600594351cf88f0a39a831a5055df061c871bb5`。解至 `research/_src/dist/`，不分发安装包。也可用 PATH 上的同版命令。
- [01_button.py](lab/01_button.py) 在临时目录新建三个互不相干的库：主实验（同一行碰撞）、对照组（隔行自动合并）与扩展实验（单子目录 `art/` 签出与 `svn lock` 拦截提交）。用本地 `file:///` 访问，每次用独立配置，操作完成清掉临时库。
- [完整回显](lab/out_01_button.txt) 以下按段名引用。临时路径根替换为 `/demo`，换行统一为 LF。小张、小林分别对应虚构作者 `zhang`、`lin`。网页按钮与 `hero.bin` 为自编实验样本。

## 出处

以下网页均于 2026-12-12 直接读取核对。命令输出、错误码、文件名与版本号以本次 1.15.0 运行结果为准。

- [Apache Subversion FAQ](https://subversion.apache.org/faq.html#why-global-revision)：仓库共用递增版本号、changesets、2000 年启动与 1 年后自举历史。
- 《Version Control with Subversion》[导论与历史](https://svnbook.red-bean.com/en/1.7/svn.intro.whatis.html)（1.7，Subversion's History：2000 年 CollabNet 启动替代 CVS、2004 年 1.0、2005 年 1.2 引入服务端文件锁、2010 年成为 Apache 顶级项目并定名 Apache Subversion）。2026-12-15 再次读取该页核对 o2 画面注解「CVS：开源界的事实标准」，原句为 "CVS had become the de facto standard in the open source world largely because there wasn't anything better, at least not under a free license."
- 同书[工作副本与版本](https://svnbook.red-bean.com/en/1.8/svn.basic.in-action.html)（1.8，Revisions、Subversion Working Copies、How the working copy works）。
- 同书[工作循环与冲突解决](https://svnbook.red-bean.com/en/1.7/svn.tour.cycle.html)（1.7，Update Your Working Copy、Resolve Any Conflicts、`.mine / .rOLDREV / .rNEWREV` 侧文件、`mine-full / theirs-full / working` 选项、Merging conflicts by hand）、[本地差异](https://svnbook.red-bean.com/en/1.8/svn.tour.cycle.html)（1.8，Look Ma! No Network!）、[历史查询](https://svnbook.red-bean.com/en/1.7/svn.tour.history.html)（1.7，Examining History，svn cat）。
- 同书[文件锁](https://svnbook.red-bean.com/en/1.7/svn.advanced.locking.html)（1.7，Locking：针对图片、音频等不可合并的二进制文件提供 lock-modify-unlock 机制）与[按路径授权](https://svnbook.red-bean.com/en/1.7/svn.serverconfig.pathbasedauthz.html)（1.7，Path-Based Authorization：按目录路径控制读写或隐藏权限）。
- 《Pro Git》第二版[关于版本控制](https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control)（CVCS 中心服务器单点故障与离线无法提交 vs DVCS 客户端完整镜像全部历史、本地离线提交）与[Git 简史](https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git)（2005 年 Linux 内核社区与 BitKeeper 关系破裂后诞生 Git）。
- [MDN 的 button 元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#try_it)：起止标签之间放按钮文字。
- 2026-12-24 为 o2 的 CVS 图注追加读取：《Version Control with Subversion》[序言](https://svnbook.red-bean.com/en/1.7/svn.preface.html)（1.7，Preface）、[Apache Subversion 特性页](https://subversion.apache.org/features.html)、CVS 1.9 手册 [What is CVS?](https://ftp.gnu.org/pub/old-gnu/Manuals/cvs-1.9/html_chapter/cvs_2.html) 与 [Basic concepts](https://ftp.gnu.org/pub/old-gnu/Manuals/cvs-1.9/html_chapter/cvs_3.html)（GNU FTP，1998-11-07 由 texi2html 生成）、[CVS 官方项目页](http://cvs.nongnu.org/)、Sourceware 上的 CVS 手册 [4. Revisions](https://sourceware.org/sourceware/cvs-docs/cvs_4.html)。逐条原句见「o2 画面图注」一节。

## 逐句核查

| 位置 | 陈述 | 原始出处与定位 | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| o1–o4 | 两人同时改同一文件直接覆盖会丢失改动。2000 年 CollabNet 启动 SVN 替代 CVS，2004 年发 1.0，2010 年成为 Apache 顶级项目；SVN 用唯一中心仓库按提交顺序统一编版本号。o2 画面图注三行：CVS = Concurrent Versions System；1986 年起步的开源版本控制工具；每个文件各自编版本号：1.1、1.2…（逐行出处见「o2 画面图注」一节）。 | svnbook 1.7 `svn.intro.whatis.html`（Subversion's History）与 `svn.preface.html`（Preface）；CVS 1.9 手册 What is CVS? 与 Basic concepts；Apache FAQ `why-global-revision` | 回显 seed / edit / resolve 依次生成 r1、r2、r3 | 2026-12-12 已核；2026-12-15 复核 CVS 注解；2026-12-24 按图注三行逐条核对 |
| a1–a4 | 网页按钮 `index.html` 首次导入空库生成第 1 版 `r1`。两人各自签出工作副本；工作副本只存当前签出版本及改动，完整历史保存在中心仓库。 | 回显 seed（导入前 youngest 为 0，两次 checkout 均为 r1）；svnbook 1.8 `svn.basic.in-action.html` | Pro Git v2 `Getting-Started-About-Version-Control`（CVCS vs DVCS 对比） | 2026-12-12 已核 |
| a5–a6 | 小张改为“免费下载”，小林改为“下载原图”；两人在本机保存后，中心仓库中仍为 r1 的“下载”。 | 回显 edit 开头两个文件与 `svnlook cat` | svnbook 1.8 Working Copies，MDN | 2026-12-12 已核 |
| b1–b5 | 小张先 commit 成功，全库升至第 2 版 r2。小林基于 r1 直接提交被拒（`E155011` / `E160028` 文件过期），仓库停在 r2。规则是先提交者已入库，后提交者负责更新并对齐。 | 回显 edit 后半与 stale（exit 1、E160028、youngest=2） | svnbook 1.7 `svn.tour.cycle.html` 提交一节 | 2026-12-12 已核 |
| c1–c2 | 小林先执行 `svn update` 取回 r2。两处改动错开不同行时，SVN 自动合并并标为 `G`。 | 回显 control-stale、control-update（`G    index.html` 与合并后三行全文） | svnbook 1.7 `svn.tour.cycle.html` Update 一节 | 2026-12-12 已核 |
| c3–c5 | 两人改同一行时，SVN 标为 `C`（1 处文本冲突），在工作副本中列出三方标记（`.mine` / `.r1` / `.r2`）并同时生成 `index.html.mine`、`index.html.r1`、`index.html.r2` 三个参考文件，由后提交的小林决定如何处理。 | 回显 update（`C    index.html`、`[lin/index.html]` 七行标记、`[lin conflict files]` 三个文件） | svnbook 1.7 `svn.tour.cycle.html` Resolve Any Conflicts | 2026-12-12 已核 |
| c6–c8 | 解决冲突既可选留一方（如 `mine-full` / `theirs-full`），也可商量后手工改成“免费下载原图”；须执行 `svn resolve --accept working` 标记已解决（此时状态变为 `M`，仓库仍是 r2），再提交才产生 r3；小张更新拿到 r3，按版本号 `svn cat -r 2` 可查出“免费”由 `zhang` 加入。 | 回显 resolve（edit → resolve → M → youngest=2 → commit r3 → zhang update `U`）与 history（r1/r2/r3 内容与作者） | svnbook 1.7 `svn.tour.cycle.html`（mine-full / theirs-full / working）与 `svn.tour.history.html` | 2026-12-12 已核 |
| d1–d3 | 与 2005 年诞生的分布式 Git 相比：SVN 是中心化架构，完整历史仅在中心服务器，连不上库时本地仍可编辑与 `svn diff`，但 `svn commit` 失败（`E170013`）；Git 每台客户端完整镜像仓库历史，断网也能本地提交，联网后再推送同步。 | 回显 unreachable（diff 成功，commit 返回 `E170013`，youngest 仍为 3）；Pro Git v2 About Version Control & Short History of Git | svnbook 1.8 Look Ma! No Network! | 2026-12-12 已核 |
| d4–d7 | SVN 版本号为简单递增整数；支持只签出单个子目录（如仅签出 `art/` 而不拉取 `code/`）、按目录路径配置读写权限，并自 1.2（2005 年）起提供服务端文件锁（`svn lock`），对图片/音视频等不可合并的二进制资源加锁后阻止他人提交覆盖（`E160039`）。 | 回显 subdir-and-lock（`art_zhang` 仅含 `hero.bin`；`zhang` 锁 `hero.bin`；`lin` 提交报 `E160039: User 'lin' does not own lock on path '/art/hero.bin'`） | svnbook 1.7 `svn.advanced.locking.html`、`svn.serverconfig.pathbasedauthz.html` | 2026-12-12 已核 |

### o2 画面图注：CVS 是什么（2026-12-24 逐条核对）

策划者 2026-12-24 指出原图注「开源界的事实标准」对没听过 CVS 的开发者等于没讲，图注改为三行，逐行出处如下。

| 图注行 | 出处与原句 |
|---|---|
| CVS = Concurrent Versions System | svnbook 1.7 `svn.preface.html`（Preface）："In the world of open source software, the Concurrent Versions System (CVS) was the tool of choice for version control for many years." |
| 1986 年起步的开源版本控制工具 | CVS 1.9 手册 `cvs_2.html`（What is CVS?）："CVS is a version control system."、"CVS started out as a bunch of shell scripts written by Dick Grune, posted to comp.sources.unix in the volume 6 release of December, 1986."；开源：svnbook 1.7 Preface："CVS was open source software itself" |
| 每个文件各自编版本号：1.1、1.2… | CVS 1.9 手册 `cvs_3.html`（Basic concepts）："Each version of a file has a unique revision number. Revision numbers look like \`1.1', \`1.2', \`1.3.2.2' or even \`1.3.2.2.4.5'."、"By default revision 1.1 is the first revision of a file."；与 SVN 全库统一版本号的对照见 Apache FAQ `why-global-revision` |

已读但未写进图注的同源事实（备查）：

- CVS 也是中心化：CVS 官方项目页 "The version history is stored on a single central server and the client machines have a copy of all the files that the developers are working on."；CVS 1.9 手册 "CVS stores all files in a centralized repository."
- 跨文件要靠标签：Sourceware CVS 手册 4. Revisions："If one wants to keep track of a set of revisions involving more than one file, such as which revisions went into a particular release, one uses a tag, which is a symbolic revision which can be assigned to a numeric revision in each file."
- CVS 有明显缺陷、SVN 为接替它而生：svnbook 1.7 Preface "But CVS was not without its flaws, and simply fixing those flaws promised to be an enormous effort. Subversion was designed to be a successor to CVS…"；`svn.intro.whatis.html` "retaining the basic ideas of CVS, but without the bugs and misfeatures"。
- Subversion 特性页："originally designed to be a better CVS"、"CVS is a relatively basic version control system"、"Atomic commits. No part of a commit takes effect until the entire commit has succeeded."

## 取舍与复核

本片以 128 秒讲清 SVN 的起源、中心化工作循环、冲突归属与解法，以及与 Git 的核心架构差异和现实定位；不展开分支（`trunk/branches/tags`）、合并追踪（`svn:mergeinfo`）与钩子脚本细节。历史与跨工具表述严格限定在已读取的一手官方文档范围内，不编造市场占有率或行业统计数字。
