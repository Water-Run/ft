# PowerPC 时代的麦金塔

一代麦金塔换了芯片、外壳和系统之后，旧的工作为什么还能继续，又在哪里撞了墙。写给见过青蓝色一体机、也可能只用过后来的 Mac 的观众；只做中文，时长待定。

系列：[一个电子时代](../README.md)。只遵守系列说明里写明的共同约定，其余按本片的对象设计。本片的阶段、署名、发布与评分记在 `project.json`，事实依据在 `research/FACTS.md`，文案只在 `src/js/script.js`。流程与规则见仓库的 `docs/`。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | 审片页已交出：`out/audition/index.html`（文案第 1 稿、三个方向九张关键帧、5 个配音候选、3 段配乐小样、待定问题）；2026-12-06 按策划者要求把关键帧与审片页的视觉语言重做为 Aqua 蓝白并重出九张。文案、音色、配乐都还没有确认 |
| 下一步，依赖什么 | 策划者确认文案第 1 稿，并选定画面方向、配音音色、配乐调调。确认前不合成全片配音，不按稿铺场景 |
| 等待策划者的事 | 文案确认；画面方向（A 跑道 / B 解剖台 / C 展柜）；配音音色（5 选 1）；配乐调调（A Aqua / B 铝 / C 回声）；时长是否压到 6 分钟以内；a3、a7、a8 三句补出处还是删；章名「换心」；f14 的「至强」 |
| 本次会话的角色 | 准备方与制作方都是本会话的 MiniMax M4：取证、文案初稿、视觉设计、关键帧、配音候选、配乐小样、审片页 |

## 简报

- 目标观众已有的知识：见过青蓝色的一体机，也可能只用过后来的 Mac；不预设知道 PowerPC、模拟器、Classic、Rosetta。
- 看完能回答的一个核心问题：一代麦金塔换了芯片、外壳和系统之后，旧的工作为什么还能继续，又在哪里撞了墙。
- 用哪个具体例子走完解释，关键因果与边界是什么：以「十二个月之内，主频到 3 GHz」这句承诺为主线——2003 年提出，2004 年落空，2006 年换了处理器之后达到。因果是工艺与功耗决定了处理器的换代节奏：苹果能决定机器长什么样，决定不了处理器什么时候换代。边界是麦金塔这一条产品线用到 PowerPC 的十二年，不比较跑分。
- 逐章怎样推进，各章的答案：

| 章 | 本章回答 | 估时 |
|---|---|---|
| 开场 | 2003 年 G5 登场与 3 GHz 的承诺，一年后承诺落空；十二年 PowerPC 带苹果走过最危险的几年，也撞上一堵墙 | 53 秒 |
| 01 结盟 | 1991 年苹果、IBM、摩托罗拉为什么结盟，PowerPC 从哪里来，同盟为什么只留下了处理器 | 45 秒 |
| 02 换心 | 1994 年第一次换处理器时旧程序怎样继续跑，为什么没有带来转机 | 53 秒 |
| 03 蓝色 | 1998 年的 iMac 靠什么让苹果转亏为盈 | 40 秒 |
| 04 Aqua | Mac OS X 与 Aqua 带来了什么，旧的 Mac OS 9 程序为什么不用重写 | 53 秒 |
| 05 撞墙 | 3 GHz 为什么没有到：工艺撞了墙，功耗太高放不进笔记本 | 80 秒 |
| 06 再换一次 | 2005–2006 年为什么改用英特尔，Rosetta 怎样让旧程序继续跑，3 GHz 怎么到的 | 62 秒 |
| 07 尾声 | 2020 年第三次换处理器：三次用的是同一个办法，让旧程序在新机器上继续跑 | 44 秒 |

  片尾名单只上画面，不配旁白。估时按 `stats.js` 的口径（每秒 5.2 字、每句另加 0.35 秒），偏保守。
- 决定不讲的材料与理由：完整型号表、销量与跑分争论；Taligent 与 Kaleida 的细节、开放标准的采用情况（a3、a7、a8 的出处只有维基百科，待策划者定）；上一轮的照片素材与旧稿（旧稿已按 2026-10-23 的清理要求删除，本轮从头整理）。
- 时长上限与语言：zh。旧简报写 4–6 分钟；这一稿估算 7 分 18 秒，按候选音色实测的语速粗算约 6 分 55 秒到 9 分钟，是否压缩待策划者定。
- 策划者的要求（原话、日期）：
  - 2026-12-06：「推进实现PowerPC时代的麦金塔的视频」
  - 2026-12-06：「系列使用3D风格」
  - 2026-11-18：「准备实现视频, 提供给我审片页: PowerPC时代的麦金塔.」「注意美术设计高度契合那个年代的果味. Logo, 具体产品图等, 可以出现.」
  - 2026-10-21：「考虑片子 PowerPC 时代的麦金塔。落盘：设计风格需要严格符合那个年代的苹果风格。片长 4–6 分钟。整理初始 Prompt，我丢给 Gemini 4 Argon，来撰写中文稿件。」「这个系列中文定名为过去的电子时代。片名没有系列名，就直接比如 PowerPC 时代的麦金塔。各个片子独立，没什么关联性。重视历史和文学，带人沉浸进那个 Era。」
  - 2026-12-06，本轮会话里的选择（转述，非逐字）：先交审片页，由策划者一次选定。
  - 2026-12-06：「设计风格要高度契合那个年代的苹果风格, 显然背景不会是米色. 修改. 整个视觉语言级别的对齐.」
  - 2026-12-06：「另外, 目前的进度可以先推送.」（当时的进度已推送；本轮重做后的改动只提交到本地，没有再推）
  - 2026-12-06，本轮会话里的选择（转述，非逐字）：视觉语言在四个选项里选定「全片 Aqua 蓝白」（Mac OS X，2001–2006）；其余三个选项是「按年代分级：铂金灰 → Aqua」「全片铂金灰」「铝色」。

## 设计

**视觉语言：Aqua 蓝白（2026-12-06 按策划者要求重做）。** 取 Mac OS X（2001–2006）的界面语汇：蓝色壁纸、白色台面、水润的凝胶形体、圆润的边角、柔和的阴影。策划者在四个选项里选定全片 Aqua，不按年代分级，也不引入铂金灰或铝色底。壁纸是 CSS 渐变自绘的近似，没有用苹果的原图、标志或产品照片；字体用仓库自带的 Noto Sans SC 与 Inter 近似当年的黑体与 Lucida Grande。语义配色：PowerPC 是水蓝凝胶柱，3 GHz 与热是橘色，英特尔是铝色（与 Mac Pro 机箱同一种材质）。压在壁纸上的字一律白色，压在白色台面上的字用深蓝黑。关键帧里不画界面，窗口按钮与凝胶按钮只用在审片页的皮肤上。

与通用标准的出入：`docs/standards.md` 第 2 节「要避开的」里有深色渐变加光斑、半透明圆角面板、大投影、胶囊标签等；本片的壁纸渐变、凝胶高光，以及审片页的半透明菜单栏与凝胶按钮，属于讲解对象自己的视觉语汇，按该节「以对象为准，在 README 的「设计」里写明理由，并相应调整 `check.style`」处理，理由就是上一段。`project.json` 的 `check.style.flat` 已是 false，不按平涂检查。审片页是给策划者看的工具页面，不是成片画面。

文字可读性按真实像素量过（`tools/contrast.js`）：九张关键帧共 123 段文字，对比度不达标 0 处，版面问题 0 处；最低 3.3:1，是 56px 的橙色「3 GHz」（大字门槛 3:1），56px 以下的文字都不低于 5:1。

**三个画面方向（审片页第二节，尚未选定）。** 全部是 three.js 画的示意模型，不是实物照片；没有用苹果标志和产品照片（策划者原话说「可以出现」，不是必须）。

- A 跑道：一条连续的三维轨道，时间沿 X 轴、主频沿 Y 轴，「3 GHz」是悬在所有柱子上方的一块橙色顶面，机器站在各自年份的站上。
- B 解剖台：把一台机器拆开放在台面上，处理器是心脏，热区与风扇在机箱里。
- C 展柜：博物馆的玻璃柜与标签，每台机器带着年份、机型与处理器。

制作方倾向以 A 作主线（它能把 3 GHz 的承诺、十二年的主频变化和撞墙放在同一张图上），「撞墙」一章用 B；最终由策划者选。关键帧在 `src/keys.html?k=A1` … `C3`，截图在 `shots/`，审片页引用 `out/audition/keys/`。three.js（MIT，许可见 `src/vendor/LICENSE-three.txt`）随本片源码存放，关键帧与之后的场景都用它。

五个候选音色的 id：`female-chengshu`、`male-qn-daxuesheng`、`male-qn-qingse`、`Chinese (Mandarin)_Kind-hearted_Elder`、`Chinese (Mandarin)_Warm_Girl`；选定后把 `project.json` 里配音服务的分工改成 `配音 · <音色 id>`。

**声音（审片页第三、四节，尚未选定）。**

- 配音候选 5 个，MiniMax speech-2.8-hd、缺省语速，读同一组代表句（o2–o6、o8）：成熟女性 `female-chengshu`、青年大学生 `male-qn-daxuesheng`、青涩青年 `male-qn-qingse`、花甲奶奶 `Chinese (Mandarin)_Kind-hearted_Elder`、温暖少女 `Chinese (Mandarin)_Warm_Girl`。试过但没进候选的三个见 `review/NOTES.md`。
- 配乐小样 3 个调调，由 `tools/music.py` 程序合成：A「Aqua」F 大调 100 拍/分，钟音加拨弦的上行动机；B「铝」A 小调 88 拍/分，下行三音动机加时钟滴答；C「回声」降 E 大调 84 拍/分，电钢琴切分加五声音阶旋律。三个调调各有自己的速度、调式、动机与配器，不是内置预设换音色；选定后按章节编排，逐章加层。

**实际看过、听过的范围。** 九张关键帧在重做后逐张亲眼看过，文字的对比度与间距按真实像素量过；审片页在 `file://` 下用一次性脚本实机检查并截图目检（图片、音频、试听条、选择表单、溢出）。制作方听不到声音：配音候选与配乐小样的转写和描述来自音频理解模型，不是人耳确认。这一轮查了什么、修了什么见 `review/NOTES.md` 的「预览与自查」。

## 交付

<!-- 验收后写：成片文件、规格、时长、响度（在最终文件上测，F08）；check.js --final 的结论；review/lessons.json 里记为 open 的条目；实际看过、听过的范围，以及没看、没听的部分。Credit：对照哪些会话、审稿与交接记录核对了参与者；逐个语言与交付版本记录实际片尾时刻、型号与分工核对结论，未核的如实写。 -->

<!-- 开源交付（第三方制作也必须填写）：GPL-3.0-or-later；与本版成片对应的公开源码地址及提交号/标签；可编辑工程和必要外置音画材料的地址及校验和；制作环境与步骤；第三方材料的许可和使用、再分发依据。检查项目见 docs/reference/third-party.md，不预填通过。 -->

## 评价与复盘

<!-- 发布后写：策划者的评分与原话（同时记进 docs/log/feedback.md 并引用 P 编号）、观众反馈摘要、这部片子做对了什么、做错了什么，以及建议补进经验规则的东西。 -->

## 复现

```bash
node kit/tools/script-review.js videos/eras/powerpc-macintosh export --lang zh   # 导出校对稿
node kit/tools/look.js videos/eras/powerpc-macintosh --url "/keys.html?k=A1" --size 1920x1080 --brief   # 关键帧，A1…C3 逐张（对比度看下一行）
node videos/eras/powerpc-macintosh/tools/contrast.js                      # 按真实像素量九张关键帧的文字对比度与间距
.venv\Scripts\python.exe videos/eras/powerpc-macintosh/tools/voices.py     # 配音候选（MiniMax）
.venv\Scripts\python.exe videos/eras/powerpc-macintosh/tools/music.py      # 配乐小样
node videos/eras/powerpc-macintosh/tools/audition.js                         # 生成 out/audition/index.html
node kit/tools/script-review.js videos/eras/powerpc-macintosh check          # 核对当前稿本的人工确认
node kit/tools/tts.js     videos/eras/powerpc-macintosh                      # 合成旁白，更新时间线
node kit/tools/check.js   videos/eras/powerpc-macintosh                      # 制作期总闸门
node kit/tools/audio.js   videos/eras/powerpc-macintosh                      # 混音
node kit/tools/render.js  videos/eras/powerpc-macintosh                      # 渲染
node kit/tools/finish.js  videos/eras/powerpc-macintosh                      # 封装成片
node kit/tools/covers.js  videos/eras/powerpc-macintosh                      # 封面
node kit/tools/check.js   videos/eras/powerpc-macintosh --final              # 交付前总闸门
```
