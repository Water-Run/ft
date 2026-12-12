# Office 底层原理

## 定位

**按下保存，Office 把这些字写到哪儿了？** 从一场读书会的报名表，到通知和汇报，跟着“蓝厅”两个字拆文件。面向会用 Office、没读过文件规范的观众。每集从一个可复现的现象开始，给出够用的背景、一次完整的查证和本集的答案。技术口径与实验见各集的 `research/FACTS.md`。

| 项 | 约定 |
|---|---|
| 顺序 | 传统二进制格式（简讲，引出 OpenXML）→ OpenXML 文件包 → Excel → Word → PowerPoint |
| 语言 | 中文（片单缺省） |
| 片长 | 按问题分配。第一集简讲，最后一集留出回看。二稿含静默片尾，约 2 到 4 分钟一集，各章用时见分集简报 |

## 五集怎样接起来

| 集 | 从哪里开始 | 观众能复述什么 | 留给后面的线索 |
|---|---|---|---|
| [1　旧表](office-binary-formats/README.md) | 两格都写着“蓝厅” | 跟着两个地址查到同一份文字 | 换成新格式，工作簿和工作表分开保存 |
| [2　文件包](openxml/README.md) | 找不到名叫“报名”的文件 | 先找工作簿，再按关系找到改过名的工作表 | 读回第一格的“蓝厅”，接着查这一行的人数 |
| [3　报名人数](excel-internals/README.md) | 第二批多报一人，合计为何没变 | 看类型读格子，把公式和上一次的结果分开 | 重算后把 31 人写进通知 |
| [4　通知](word-internals/README.md) | 直接搜正文文件，整句话消失了 | 先拼出文字，再判断哪一段沿用样式 | 把同一句话放到汇报标题里 |
| [5　汇报](powerpoint-internals/README.md) | 两页对齐的标题只有一页跟着母版动 | 查页面、版式与母版，判断位置取自哪一层 | 回到“蓝厅共 31 人”，把地点、人数与排版的来处串起来 |

读书会为虚构例子，各文件由脚本单独生成。跨应用时明确写入的是同一段内容，不暗示文件自动联动。第二、三集用一份字节相同的工作簿接续。五集单独播放都从本集的具体问题讲起，片末先回答它，再交给下集一个可继续操作的对象。第一集从保存出发，第五集讲完两页标题的位置，才回收整组文件，落在重新打开时读到的那行字。每集随后独立静默署名。

## 共同制作约定

- 五集一起审稿、选声音和比较关键帧。每集仍有独立的稿本、证据与确认记录。
- 微软风格统一在字阶、留白、左上产品标识与集号、右上五段进度。前两集以原版 Office 图标标明系列，主体分别取自二进制记录与 ZIP 包的组织方式。应用三集才以产品色、应用图标和实际文档形态为主。原图来源和校验值见各集材料表。
- A 沿一个对象追查来源，B 把两次结果放在同一尺度上比较。优先让观众认出真实内容，再揭开记录或结构。程序重排的图解标明示意。
- 一套中文候选音色贯穿联审。配乐共用三种编制供比较，各集另写音型、调性和速度。关键字、数字与文件名要听清，读图时留停顿。

## 策划者要求

2026-10-26 会话原话：

> 增加一个系列 Office底层原理
> 顺序:
> 1.引入OpenXML
> 2.Excel的底层是什么样的?
> 3.PowerPoint的底层是什么样的?
> 4.Word的底层是什么样的?
> 5.回顾: 传统Office二进制格式

2026-11-09 会话原话（取代上面的顺序）：

> Office底层原理第一期是回顾：传统 Office 二进制格式, 简单讲, 然后引入OpenXML. 我Office没你熟悉, 你看看怎么组织剧集.

2026-12-12 会话原话

> 计划实现Office的几期, 包括微软风格的设计和真实Logo等. 几期一起制作, 各期长度不一, 统一, 良好的讲解, 并在各集之中起承转合.

2026-12-12 第二轮会话原话

> 前两集的视觉风格要各不相同, 主要是右侧, 契合对应主题
> 是整体还是微软的基础上 各不相同
> 而不是一个像PPT配色的Excel, 一个Word配色的Excel 莫名其妙
> 先推送 然后深入迭代修改一下

> 另外开场要系列的引子 结尾要系列的收场 每个都是个完整的视频 只不过有衔接关系

## 本地联审

首次由仓库根运行。脚本放在首集的 `tools/`，只为这五集生成联审材料。需要仓库的 Node、Python、Chrome、字体和 FFmpeg 环境，另需 Python 包 `requests`。重建静帧使用各集已存回显，无需重新运行桌面 Office。若在 Windows 使用仓库虚拟环境，以下 `python` 使用该环境的解释器。

```sh
python videos/office-internals/office-binary-formats/tools/logos.py
python videos/office-internals/office-binary-formats/tools/music.py
python videos/office-internals/office-binary-formats/tools/voices.py
node videos/office-internals/office-binary-formats/tools/boards.cjs
node videos/office-internals/office-binary-formats/tools/verify.cjs
```

`logos.py` 联网取官方 SVG 并核对哈希。`voices.py` 只向微软语音服务提交每集指定的三句公开试听稿。素材齐全后，改版式运行最后两条命令构建并检查。打开任一集的 `out/audition/index.html` 可切换全套。选“只看首尾”连读各集的引子和结尾，选图下方的引子或收场查看对应画面。所有选择只在审片页汇总，文案由 WaterRun 明确确认后再配音。

## 分集

<!-- catalog:begin 由 node kit/tools/catalog.js 生成，不要手改 -->
| # | 标题 | 语言 | 状态 | 目录 |
|---|---|---|---|---|
| 1 | 回顾：传统 Office 二进制格式 | zh | 制作中 | [`office-binary-formats`](office-binary-formats/) |
| 2 | 引入 OpenXML | zh | 制作中 | [`openxml`](openxml/) |
| 3 | Excel 的底层是什么样的？ | zh | 制作中 | [`excel-internals`](excel-internals/) |
| 4 | Word 的底层是什么样的？ | zh | 制作中 | [`word-internals`](word-internals/) |
| 5 | PowerPoint 的底层是什么样的？ | zh | 制作中 | [`powerpoint-internals`](powerpoint-internals/) |
<!-- catalog:end -->
