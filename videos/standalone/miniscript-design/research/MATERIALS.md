# 讲解对象的材料

讲解对象自己的视觉与声音材料，供设计取用（经验规则 F16）。每一项写明取自哪里、怎样取得、取得的日期。这里只记**材料与约束**，不写怎么用——用法由制作方在 README 的「设计」里决定（`docs/roles.md` 第 3 节）。

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| 标志 | 官网页首的标志：256×256 的 PNG（RGBA，43,321 字节），一只侧身坐着、两只前爪抱在胸前的灰色龙猫，肚皮白色，耳朵内侧粉色，黑色描边。博客里说它是吉祥物 Minnie，选龙猫是因为「小、乖、还不广为人知、知道的都喜欢」。SHA-256 前 16 位 `d28ec336754e8fbf` | `https://miniscript.org/img/Icon-flipped.png`；`https://luminaryapps.com/blog/miniscript-why/` 末尾「why a chinchilla?」 | 2026-12-05 下载，存 `research/_src/web/`（不入库）；同一份拷贝在 `src/design/minnie.png`，供画面与审片页使用。权利属于作者，不随本仓库的 GPL 许可授出 |
| 主色、辅色 | 官网样式表 `css/style.css`（SHA-256 前 16 位 `1f80036f87273dff`）：页面底色 `#d0d0d0`；行内代码底色 `#dddddd`、字色 `#006600`；终端样式 `pre.terminal` 字色 `#44cc44`、底色 `#002200`；另有下边线 `#ff9040`、链接色 `#6060d0`、正文色 `#222222`、底色 `#f8f8f8` 与 `#cccccc`。手册封面：标题深青 `#004c65`、副标题青色 `#00a3da`（从 PDF 的渲染图取样） | `https://miniscript.org/css/style.css`；`docs/MiniScript-Manual.pdf` 封面 | 2026-12-05 下载；同日取样 |
| 字体 | 官网代码字体 `"Lucida Console", Monaco, monospace`，正文 `sans-serif`。手册封面标题是衬线体、深青色，副标题是青色（字体名没有查） | 同上；`docs/MiniScript-Manual.pdf` 封面 | 2026-12-05 |
| 官方部件 | 手册的版式：封面、浅灰底的等宽代码块、页脚 `-N-`；一页速查表的三栏排版；命令行解释器的报错格式 `Compiler Error: … [文件 line 行号]` | `docs/MiniScript-Manual.pdf`（36 页）、`MiniScript-QuickRef.pdf`（1 页）；回显 `research/lab/out_08_errors.txt` | 2026-12-05 |
| 真实输出（已脱敏，可以上屏） | `-d` 调试模式的反汇编与逐步执行记录；免括号调用与空格规则的各组输出 | `research/lab/out_07_pipeline.txt`、`out_05_call.txt`、`out_06_syntax.txt`，由官方发布包 v2.0.0 在本片目录里运行得到 | 2026-12-05 |
| 作者的书与游戏 | 官网「Books」页列了两本书（54 页的《Introduction to Computer Programming》、386 页的《Learn to Code in 30 Days》），以及虚拟电脑 Mini Micro；本片不打算讲 | `https://miniscript.org/books/index.html`、首页 | 2026-12-05 抓取 |
| 官网页面的渲染 | 官网首页与「命令行」页在浏览器里的截图（1280×1000），手册封面与第 6 页的 PDF 渲染（612×792）。用来比对实际渲染出来的版式、字重与投影，不只读样式表 | 同上 | 2026-12-05 截取，存 `research/_src/ref/`（不入库）；审片页里并排放了它们与关键帧 |

## 真实素材（2026-12-06，按策划者要求补充上屏）

策划者 2026-12-06 原话：「在不少地方需要出现真实素材, 比如作者的照片等, 自己合适的获取组织」。下面七张图已放进 `src/design/`，供场景直接引用；原件与抓取记录在 `research/_src/`（不入库）。

| 文件（`src/design/`） | 尺寸 | 是什么 | 出处与取得方式 | 许可与再分发依据 | 用在哪 |
|---|---|---|---|---|---|
| `minnie.png` | 256×256 | 官网首页的标志图（吉祥物） | `https://miniscript.org/img/Icon-flipped.png`，2026-12-05 下载 | 官网素材作讲解材料上屏（F16），不暗示所有者认可；权利属于作者，不随本仓库的 GPL 授出 | 开场 o9（与讲解角色并排对照）；片尾名单 |
| `site-home.png` | 1280×1000 | 官网首页截图 | miniscript.org 首页，2026-12-05 抓取 HTML 后用无头 Chrome 渲染 | 同上 | 开场 o1（首页的标题区） |
| `site-cmdline.png` | 1280×1000 | 官网 `/cmdline/` 页截图 | 同上 | 同上 | 03 章 e1 |
| `manual-cover.png` | 1224×1584 | 手册封面（*MiniScript Manual* Version 2.0 第 1 页，2 倍渲染）：署名 Joe Strout、封面那句话 | `v2.0.0` 标签内 `docs/MiniScript-Manual.pdf`（SHA-256 前 16 位 `b38e11fce84a3416`），2026-12-06 用无头 Chrome 渲染 | `v2.0.0` 仓库 `LICENSE` 是 MIT，PDF 在仓库内 | 开场 o2–o4（封面、署名行、封面上那句话） |
| `manual-p06.png` | 1224×1584 | 手册第 6 页（Use of Parentheses），2 倍渲染 | 同上 | 同上 | 01 章 a8–a9 |
| `doc-newinms2-p1.png` | 1224×1584 | `NewInMS2.pdf` 第 1 页，2 倍渲染 | `v2.0.0` 标签内 `docs/NewInMS2.pdf` | 同上 | 第 7 稿不上屏（保留备查） |
| `doc-cmdline-p1.png` | 1224×1584 | `CommandLine.pdf` 第 1 页，2 倍渲染 | `v2.0.0` 标签内 `docs/CommandLine.pdf` | 同上 | 第 7 稿不上屏（保留备查） |

## 权利结论与不可上屏的材料

- **官方 PDF 的页面可以上屏。** `v2.0.0` 仓库的 `LICENSE` 是 MIT（版权行 2025 Joe Strout），`docs/MiniScript-Manual.pdf`、`docs/CommandLine.pdf`、`docs/NewInMS2.pdf` 都在仓库内，随 MIT 许可再分发。
- **论文的渲染图不上屏。** `Strout_iSTEM-Ed2021.pdf` 首页脚注写明「© 2021 IEEE. Personal use of this material is permitted. Permission from IEEE must be obtained for all other uses.」→ 本片只作文字引用，不重分发页面图像。
- **速查表 PDF 的渲染图不上屏。** 文字内容出自 1.6.2 仓库的 `QuickRef.md`（MIT），但 PDF 的版式没有许可说明 → 画面上需要速查表时，按 `QuickRef.md` 的内容自己重排并注明「按官方速查表内容重排」「MiniScript 速查表 version 1.5」；PDF 渲染图只留在 `research/_src/`。
- **作者照片没有可用来源。** 查过三处：dev.to 个人页头像（460×460，SHA-256 `dd6ba5a2b57f0d9f43c8b764e2b6a94d584754e39b1a96c19d8238f5d49030a9`）与 GitHub 头像（`https://avatars.githubusercontent.com/u/263365?v=4`，SHA-256 `b7c3d2253c8e1a4c3413b92664c37701d909b3d4b976719c3e4ba6902f1d3220`）都是吉祥物插画，不是照片；`strout.net/info/personal/` 的 resume、intro、index 三页没有照片。结论：肖像权未解决，发布前若要出现作者照片须先取得许可；本轮改用手册封面上真实的作者署名行，不画人像、不生成人像。
- **官网截图与标志**按经验规则 F16 作讲解材料上屏，不暗示所有者认可；每张图旁边在画面上注明出处。

## 策划者对视觉与声音的明确要求

- 2026-12-05 会话原话：「出HTML给我看看 视觉风格符合miniscript」。视觉要贴合 MiniScript 自己的样子：以官网（样式表、实际渲染的页面、标志）和手册（封面、版式）的材料为准，出处在上一张表。没有对配音、配乐的特别说明，照「音色记录」与「配乐」的通用规则办。
- 2026-12-06 会话原话（看过审片页之后）：

  > 视觉: A
  > 配乐: 八位
  > 配音: 不羁青年
  > 落盘文档记录. 不用推送

  画面按方向 A「一段代码走到底」做，视觉系统不变；配乐按「八位机」方向写；配音用 `Chinese (Mandarin)_Unrestrained_Young_Man`。三个方向的关键帧与说明在 README「设计」。
- 2026-12-06 会话原话：「在不少地方需要出现真实素材, 比如作者的照片等, 自己合适的获取组织」。据此补了上面「真实素材」一节：手册封面与第 6 页、两份官方文档首页、官网两个页面的截图与吉祥物标志上屏；作者照片没有可用来源（查证过程见「权利结论与不可上屏的材料」），改用手册封面上真实的作者署名行。
- 2026-12-06 会话原话（看过预览 r2 之后）：「动画低级简陋还是PPT 小动物作为视觉引导贯穿整个画面完全没做到, 整个推导重做, 文案最好控制在3:30-4:30, 不要询问我自己修改, 到好的切入点. 是类似二次元动画的, 小动物讲解, 包括MiniScript手册等真实素材保留」。第三轮重做保留上表的真实素材：手册封面与第 6 页、官网两张截图、吉祥物标志上屏；两份官方文档首页不上屏（保留备查）。
