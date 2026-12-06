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

## 策划者对视觉与声音的明确要求

- 2026-12-05 会话原话：「出HTML给我看看 视觉风格符合miniscript」。视觉要贴合 MiniScript 自己的样子：以官网（样式表、实际渲染的页面、标志）和手册（封面、版式）的材料为准，出处在上一张表。没有对配音、配乐的特别说明，照「音色记录」与「配乐」的通用规则办。
- 2026-12-06 会话原话（看过审片页之后）：

  > 视觉: A
  > 配乐: 八位
  > 配音: 不羁青年
  > 落盘文档记录. 不用推送

  画面按方向 A「一段代码走到底」做，视觉系统不变；配乐按「八位机」方向写；配音用 `Chinese (Mandarin)_Unrestrained_Young_Man`。三个方向的关键帧与说明在 README「设计」。
