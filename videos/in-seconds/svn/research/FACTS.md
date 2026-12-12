# SVN 中心仓库与两份工作副本

## 对象与解释路径

2026-12-12 核查 Apache Subversion 1.15.0。两人分别改自己电脑上的文件，一方提交成功，仓库就有了新版本。另一方直接提交同一个过期文件会失败。更新才把仓库里的改动拿回来，尝试与本地编辑合并。实测中两人改同一行，留下文本冲突。对照组改相隔的两行，自动合并。主实验的最终按钮文字由人决定，标记解决之后还得提交。沿版本号能查回先前的文字。

## 取证环境

- Windows x64，Python 3.14.10。取自 [VisualSVN 命令行工具下载页](https://www.visualsvn.com/downloads/)（厂商标注 2026-10-09）的 [x64 独立压缩包](https://www.visualsvn.com/files/Apache-Subversion-1.15.0-x64.zip)，SHA-256 为 `98bb798dd6c70cc875b9bdacd600594351cf88f0a39a831a5055df061c871bb5`。解至 `research/_src/dist/`，不分发安装包。也可用 PATH 上的同版命令。
- [01_button.py](lab/01_button.py) 在临时目录新建两个互不相干的库，各配两份工作副本。用本地 `file:///` 访问，每次用独立配置，不需要账号或网络服务。操作完成清掉临时库。控制组的两处改动中间有一行未改动的文本。
- [完整回显](lab/out_01_button.txt) 以下按段名引用。记录命令主体，统一加的非交互、隔离配置与实验作者选项见脚本。临时路径根替换为 `/demo`，换行统一为 LF。小张、小林分别对应虚构作者 zhang、lin（按策划者 2026-12-12 要求由初稿的小林、小周更名并重跑实验）。按钮是自编 HTML 片段，只演示文字变化，未实现下载或定价功能。

## 出处

以下网页均于 2026-12-12 读取。手册的版本号是描述对象的版本，未标注修订日期的页面不推断发布日期。命令输出、错误码、数字及示例顺序全部以此次 1.15.0 运行结果为准。

- [Apache Subversion FAQ](https://subversion.apache.org/faq.html#why-global-revision) 的 General questions 中关于仓库共用版本号、changesets 的两问。
- 《Version Control with Subversion》[导论](https://svnbook.red-bean.com/en/1.7/svn.intro.whatis.html)（1.7，Is Subversion the Right Tool?），[工作副本与版本](https://svnbook.red-bean.com/en/1.8/svn.basic.in-action.html)（1.8，Revisions、Subversion Working Copies、How the working copy works）。
- 同书[工作循环](https://svnbook.red-bean.com/en/1.7/svn.tour.cycle.html)（1.7，Update Your Working Copy、Postponing conflict resolution、Merging conflicts by hand、Publish Your Changes），[本地差异](https://svnbook.red-bean.com/en/1.8/svn.tour.cycle.html)（1.8，Look Ma! No Network!），[历史](https://svnbook.red-bean.com/en/1.7/svn.tour.history.html)（1.7，Examining History，svn cat）。
- [MDN 的 button 元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#try_it) 的 Try it 示例，起止标签之间放按钮文字。

## 逐句核查

| 位置 | 陈述 | 原始出处与定位 | 独立印证 | 核查日期与状态 |
|---|---|---|---|---|
| 片名、o1–o3、d4 | SVN 即 Apache Subversion，可用于代码版本管理。这里两人共用一个中心仓库，分别在本地编辑，改动通过仓库交换。 | 回显 seed 两次 checkout、edit 至 history | 导论、工作副本与版本 | 2026-12-12 已核 |
| a1–a4 | 本例把含有“下载”的 index.html 首次导入空库，生成第 1 版。两人各取一份可编辑的工作副本。 | seed，导入前仓库的最新版本为 0，两条 Checked out 都是 1 | Revisions、Subversion Working Copies，MDN | 2026-12-12 已核 |
| a5–a7 | 小张写“免费下载”，小林写“下载原图”。各自保存时，仓库仍是“下载”。 | edit 开头两个文件与首次 svnlook cat | 工作副本与版本，MDN | 2026-12-12 已核 |
| o3、b1–b3 | 将本地改动送入仓库。每成功提交一次整个库产生一个新版本，版本号加一。小张提交形成第 2 版，小林的文件没有跟着改。 | edit 后半、history 的 r2 与作者；resolve 的 r3 | Apache FAQ 的 changesets 问题、Revisions | 2026-12-12 已核 |
| b4–b5 | 该文件自取出后已在仓库改变，小林直接提交被拒，仓库仍是第 2 版。仅仓库版本号更大不足以推断该文件过期。 | stale 的 E155011、E160028、退出码 1 与其后两次查询 | How the working copy works、工作循环的提交一节 | 2026-12-12 已核 |
| c1–c3 | 更新取回仓库改动并尝试合并。此次同一行有两种改法，文件标为 C，有一处文本冲突。换成相隔的两行，提交仍先被拒，更新却自动合并了。 | update 的 C、.mine、.r1、.r2 与 control-stale、control-update 的 G 及合并后全文 | 工作循环的更新、推迟解决与手工合并各节 | 2026-12-12 已核 |
| c4–c5、d1 | 两人决定保留两处信息。小林改为“免费下载原图”，标记解决后仍是第 2 版，再提交才有第 3 版。小张更新后拿到新文字。 | resolve 中编辑、resolve、M、youngest、commit、update 的顺序和内容 | Merging conflicts by hand、Revisions | 2026-12-12 已核 |
| d2 | 最终仍可按版本取出三版内容，查到“免费”在第 2 版出现，“原图”在第 3 版进入仓库。 | history 的三次 svn cat 及 svnlook author | Examining History，svn cat | 2026-12-12 已核 |
| d3 | 访问不到该库时，已有工作副本仍可编辑、比较本地变化，无法把改动提交进该库。 | unreachable，临时让原地址失效，diff 成功，commit 返回 E170013，复查仍为第 3 版 | Look Ma! No Network!、工作循环的提交一节 | 2026-12-12 已核 |

## 取舍与复核

控制组的网页标题不进入主故事，仅用于核对自动合并的边界。此次没有测试断网中途失败、二进制文件、锁或其他访问协议。不能概括为“离开互联网无法使用 SVN”或“改同一文件都要手动合并”。成片复核未做。
