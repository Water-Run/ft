# yaca：给老 Windows 准备的 Coding Agent

介绍 yaca：一个面向老旧 Windows 的便携 Coding Agent。给用惯了智能体、又不时要碰老机器的人看，约 7 分钟，中文。

系列：[开源项目](../README.md)。只遵守系列说明里写明的共同约定，其余按本片的对象设计。本片的阶段、署名、发布与评分记在 `project.json`，事实依据在 `research/FACTS.md`，文案只在 `src/js/script.js`。流程与规则见仓库的 `docs/`。

## 状态

<!-- 每次停工前更新，同时改 project.json 的 stage 与 next。开工、换模型及交接时据实更新 credits 的型号与分工，未核型号须在交付前解决。旧的记录、片单状态或已有的 MP4 都不能证明当前版本已经完成。发布后按 docs/guides/release.md 冻结：只追加发布与反馈记录，未经策划者明确要求重做，不回改制作内容或 credits。 -->

| 项 | 记录 |
|---|---|
| 当前停在哪里 | 有声预览 r1 已完成（2026-12-23，6:50），等策划者看；自查范围与遗留见 `review/NOTES.md` |
| 下一步，依赖什么 | 按预览意见修改；02 章与随问换真实模型的答复；实录用发布版 yaca 重拍后再出正式片 |
| 等待策划者的事 | 2008 上的 DeepSeek 连接（密钥由本人填写）；能否使用 2008 的登录桌面拍摄；正式版发布时间 |
| 本次会话的角色 | 准备方兼制作方 |

## 简报

<!-- 立项时写，准备方或制作方都可以写。策划者在会话里提的要求，原话与日期照录在这里，优先于任何缺省做法（docs/roles.md 第 2 节）。 -->

- 目标观众已有的知识：用过 Claude Code、Codex 一类智能体，知道 U 盘、CMD、XP 是什么。
- 看完能回答的一个核心问题：老 Windows 上没有智能体可用，yaca 靠什么补上？
- 用哪个具体例子走完解释：一台 Windows Server 2008 上，备份失败，只留下 `backup.log`。拖入目录、提问、读取、答复。边界是实机只验证到 2008。
- 逐章怎样推进：
  - 开场：智能体很多，老 Windows 上多半用不了。
  - 01：yaca 是什么，为什么一个 exe 就够。
  - 02：在 2008 上完成一次任务，以及四种权限模式。
  - 03：命令行弱，就用内置 Lua。
  - 04：C + Lua、LuaInstaller、自己画的界面，换来启动快、占用小。
  - 05：简洁不是简陋：自带的工具和手册，以及特意没引入的子代理。
  - 06：放进 U 盘带走；兼容到哪里，验证到哪里。
- 决定不讲的材料与理由：提示音、提示词风格、压缩与备份等功能，写进来就成了功能清单（F35）；体积从 13 MB 降到 6.8 MB 的过程，与主问题无关。
- 时长上限与语言：约 7 分钟，zh
- 策划者的要求（原话，2026-12-22）：
  > 考虑项目yaca，计划制作7分钟左右的宣发视频。更多2008实拍，参考README的文风

  > 现在的市面上Coding Agent多的数不过来(背景CodeX ClaudeCode等等密密麻麻, 包括MimoCode Codewhale之类小众的, 有图标就加上表示多), 但他们中的大多数都要Windows 10 1809以上的现代Windows系统. 作为一个习惯指挥Agent操作电脑的现代人来说, 每当回到老旧的Windows环境, 比如保有量还极大的Win7, 甚至现代HTTPS网络环境都不全的Vista, XP, 一手手机聊天拍屏一手古法手动操作未免有些过于反古了. 介绍Yaca, Yet Another Coding Agent. 就和这个30年前的命名方式所暗示的一样, Yaca面向老旧Windows环境. 一个几MB的.exe, 包含所需要的一切, 双击打开立刻开箱即用, 网络环境自包含, 甚至不和40年前的CMD搏斗自带一个Lua解释器, 等等. 放在U盘里, 插上...Win2000吧, 而DeepSeek最新的V4.1 Flash 1214也立刻可用.

  > 技术栈独特的Lua+C, Luainstaller打包, 自绘UI, 对性能的追求也要说明

  > 简洁并不意味着简陋. Yaca自带一系列工具, 包括Markdown渲染器, Lua解释器等等, 并没有为了极致压缩体积而不断舍弃功能, 甚至内置了一个契合目标系统年代的软件风格的图文并茂的内置手册. 只是设计上是老旧设备更多运维考量的使用场景的, 没有引入子代理等功能.

  > 之类的都要说明. 文案更多参考README.
- 策划者的选择（2026-12-22）：视觉「乙 真机桌面」；配音「精英青年」（`male-qn-jingying-jingpin`）；配乐「甲 机箱」；yaca 读「呀卡」。
- 「2008 实拍」指在 Windows Server 2008 真机上实录，与 yaca 的 README 一致。

## 设计

<!-- 制作方写，方法见 docs/guides/visual.md 第 3 节。比较过哪些解释方法、为什么选定这一方向；贯穿的对象、机制揭示、阅读停顿和声音落点；关键帧与有声代表段的位置、实际看听范围、发现的问题。视觉材料（F16）、每章主画面（F18）、与近期作品的区别（F21）；音色确认（F17）、配乐与音效（F06）。外部参考记录来源与借鉴方法，不抄一份旁白或通用规则。 -->

三个方向各两张关键帧，源码在 `src/design/keyframes.html`。选定乙：

- 甲 · 版本标尺：全片一把从 2000 年到今天的尺。智能体堆在 1809 右边，yaca 的横条贯穿整把尺，实录放大后占主画面。
- 乙 · 真机桌面：2008 的实录就是舞台，解释发生在窗口里。实拍最多，也最依赖补录的素材。
- 丙 · 行星与卫星：标志里的两个角色当主角，1809 是一道虚线轨道，智能体都挤在外面。

实现时的取舍（制作方，2026-12-22）：

- 身份标识是 yaca 自己的标志与图标蓝，底色取经典桌面蓝，强调色只有一种琥珀色，用来圈出正在讲的位置。
- 实录都来自 2008 真机，由 `research/lab/05_record_tools.lua` 等脚本录成逐帧变化的 PNG，`src/js/reel.js` 按时间取帧，所以窗口里的动作可以对到旁白的词上。
- 各章主画面：开场是图标墙与 Codex 的真实报错；01 是零件收进一个 exe；02 是一次备份排查；03 是 CMD 与 Lua 工作台；04 是分层与启动时间；05 是六扇工具窗口；06 是一只 U 盘换机器。
- 配乐 `tools/music.py`：D 多利亚调式，92 拍，低频机箱声铺底，各章按句号时刻增减声部。

审片页由 `node videos/open-source-projects/yaca/tools/audition.js` 生成到 `out/audition/`。

## 交付

<!-- 验收后写：成片文件、规格、时长、响度（在最终文件上测，F08）；check.js --final 的结论；review/lessons.json 里记为 open 的条目；实际看过、听过的范围，以及没看、没听的部分。Credit：对照哪些会话、审稿与交接记录核对了参与者；逐个语言与交付版本记录实际片尾时刻、型号与分工核对结论，未核的如实写。 -->

<!-- 开源交付（第三方制作也必须填写）：GPL-3.0-or-later；与本版成片对应的公开源码地址及提交号/标签；可编辑工程和必要外置音画材料的地址及校验和；制作环境与步骤；第三方材料的许可和使用、再分发依据。检查项目见 docs/reference/third-party.md，不预填通过。 -->

## 评价与复盘

<!-- 发布后写：策划者的评分与原话（同时记进 docs/log/feedback.md 并引用 P 编号）、观众反馈摘要、这部片子做对了什么、做错了什么，以及建议补进经验规则的东西。 -->

## 复现

```bash
node kit/tools/script-review.js videos/open-source-projects/yaca check   # 核对当前稿本的人工确认
node kit/tools/tts.js     videos/open-source-projects/yaca               # 合成旁白，更新时间线
node kit/tools/check.js   videos/open-source-projects/yaca               # 制作期总闸门
node kit/tools/audio.js   videos/open-source-projects/yaca               # 混音
node kit/tools/render.js  videos/open-source-projects/yaca               # 渲染
node kit/tools/finish.js  videos/open-source-projects/yaca               # 封装成片
node kit/tools/covers.js  videos/open-source-projects/yaca               # 封面
node kit/tools/check.js   videos/open-source-projects/yaca --final       # 交付前总闸门
```
