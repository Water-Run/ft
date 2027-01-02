# 材料

2026-12-22 取得。只记材料与出处，不写用法。

| 材料 | 出处 | 许可与说明 |
|---|---|---|
| yaca 标志：深蓝 `#000080`、灰 `#808080`、白 | yaca 仓库 `logo.svg` | GPL-3.0，同一作者 |
| Server 2008 实机截图 `src/design/cap/{lua,shells,guide}.png` | yaca 仓库 `docs/images/zh/`、`docs/screens/zh/` | GPL-3.0，同一作者 |
| Server 2008 实录 `src/design/cap/{task,welcome}.png` | 本片 `research/lab/01_record_sample.lua` | 本片制作，内容为示例数据 |
| r1 用的智能体图标 `src/design/icons/` | 各项目 GitHub 组织头像；OpenCode 取自 `opencode.ai`，Gemini 取自 `gstatic.com` | 商标归各自所有者，仅用于指明所讲对象 |
| 四十家智能体的标志 `src/img/logos/` | 矢量部分取自 [LobeHub 图标集](https://github.com/lobehub/lobe-icons) 1.107.0（npm 包 `@lobehub/icons-static-svg`，MIT，Copyright LobeHub）；Aider、Warp、Crush、Droid、Auggie、Continue、Letta、Plandex、gptme、SWE-agent、Zed、Codewhale、Freebuff 取自各自的 GitHub 官方头像 | 商标归各自所有者，仅用于指明所讲对象，不改形、不改色 |
| 界面字体 | 2008 自带的微软雅黑等，只出现在实录里 | 不单独使用 |
| yaca 标志与小图标 `src/js/mark.js` | yaca 仓库 `logo.svg`、`native/mark.c`、`native/symbols.c`、`src/yaca/ui/motion.lua` | 策划者自己的项目，GPL 3.0 |
| 系统要求页截图 `src/media/web/{claude,codex,ssh}.png` | [Claude Code 安装页](https://code.claude.com/docs/en/setup)、[Codex Windows 文档](https://learn.chatgpt.com/zh-Hans/docs/windows/windows-sandbox)、[微软 OpenSSH 概述](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh-overview)，2026-12-23 截取 | 内容归各自所有者，只作出处引用，画面上写明网址 |
| 照片 `photo/suzhou.jpg`：苏州地铁通道里的蓝屏，2026-06-28 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:BSoD_at_Suzhou_Metro_Chale_TOD_Passageway_20260628.jpg)，4084470 0.smil | CC BY 4.0，画面上已署名，**片尾也须署名**。裁切过上下两边。整屏英文说明是 Windows 8 之前的蓝屏样式，具体版本没有依据，不写 |
| 数据页 `web/statcounter.png` | [StatCounter 中国区桌面 Windows 版本](https://gs.statcounter.com/os-version-market-share/windows/desktop/china)，2026-12-23 截图，数据为 2026 年 11 月 | StatCounter 的统计以 CC BY-SA 3.0 发布，须注明来源；页面本身带有标志 |
| 照片 `photo/usb.jpg`：U 盘 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:16_USB_flash_drives.jpg)，Cjp24 | CC BY-SA 4.0，**用到时片尾须署名** |
| 照片 `photo/floppy.jpg`、`photo/ppro.jpg`、`photo/k0x.jpg`：3.5 寸软盘、Pentium Pro、VivoTab Smart 实物 | Wikimedia Commons：[DiscoA340](https://commons.wikimedia.org/wiki/File:3.5%22_Floppy_Disk_(Front).jpg)、[Capitalistcakes](https://commons.wikimedia.org/wiki/File:Intel_Pentium_Pro_256k.jpg)、[Jim.henderson](https://commons.wikimedia.org/wiki/File:ASUS_VivoTab_ME400_jeh.jpg) | CC0。平板外形按最后一张建模 |
| 2008 整屏录像 `src/media/*.png`（APNG，1366 × 768，29 段），标记 `src/js/marks.js` | 本片 `research/lab/10_record_film.py` 与 `10_film.lua` 录，`08_compose.js` 合成，`tools/reels.js` 导出；2026-12-31，Windows Server 2008 SP2，yaca 构建 `c7c3d6f2` | 真的桌面、任务栏、资源管理器、控制台与 yaca，按记下的位置原样叠放。以普通用户权限启动（`shield.png` 除外：它用管理员令牌，录的是盾牌）。微软界面按[条款](https://www.microsoft.com/en-us/legal/copyright/permissions)整幅使用，除缩放外不改动 |
| 其中的模型答复：`task`、`month`、`big`、`plain`、`btw`、`input`、`amber`、`custom` | Mac Studio 上的 Qwen3.8-Flash-Next，经本机端口转发接到 yaca；策划者 2026-12-31 同意使用 | 没有预置，没有改写。备份诊断问过多次，结论的侧重每次不同，成片用的是与旁白一致的那一次（`task3`）；另一次模型查出机器上没有 D 盘，未采用。其余各段不产生模型答复 |
| 报错框 `src/media/codexbox.png` | 同一台 2008 上双击 `codex.exe`（0.164.0）时系统弹出的对话框，2026-12-31 | 框由系统弹在登录桌面上，不在录制用的私有桌面，截下后按原尺寸叠回录像 |
| 系统与厂商标志 `src/img/brand/`：Windows 2000、9x、XP、8、10、11，华硕、英特尔、奔腾 III、Imagination、Lua、GPLv3、Apple | [Wikimedia Commons](https://commons.wikimedia.org/)：`Microsoft Windows 2000 wordmark.svg`、`Windows Logo (1992-2001).svg`、`Windows XP Logo.svg`、`Windows 8 logo and wordmark.svg`、`Windows 10 Logo.svg`、`Windows 11 logo.svg`、`ASUS Logo.svg`、`Intel logo (2006-2020).svg`、`Intel Pentium III Processor Logo.svg`、`Imagination Technologies logo.svg`、`Lua-Logo.svg`、`GPLv3 Logo.svg`、`Apple logo black.svg`，2027-01-01 取 | 共享资源标为公有领域，Imagination 一份标为 CC BY-SA 4.0。商标归各自所有者，仅用于指明所讲对象，不改形、不改色 |
| 同上：Windows 7、Windows Vista | 英文维基百科 [Windows 7 Logo and Wordmark](https://en.wikipedia.org/wiki/File:Windows_7_Logo_and_Wordmark.svg)、[Windows Vista Logo and Wordmark](https://en.wikipedia.org/wiki/File:Windows_Vista_Logo_and_Wordmark.svg)，2027-01-01 取 | 微软原版，维基标为合理使用，没有自由许可。共享资源上同名的两份是爱好者重画的平涂版，不用 |
| 同上：Windows Server 2008 `ws2008.png` | 录像 `desk-open` 里系统自己的「关于 Windows」横幅，裁出后放大 | 见下面录像一行的说明 |
| 同上：OpenSSH `openssh.gif` | [openssh.com](https://www.openssh.com/images/openssh.gif) | 项目自己的标志 |
| 同上：TypeScript、Node.js、Bun、Rust、Electron、SQLite、PowerShell、Git、GitHub、Markdown | [Devicon](https://github.com/devicons/devicon)（MIT） | 商标归各自所有者 |
| 同上：Anthropic、OpenAI、DeepSeek、Kimi、Qwen、智谱、MiniMax、Gemini、Grok | LobeHub 图标集，同上面四十家一行 | 商标归各自所有者 |
| 三维引擎 `src/vendor/three.iife.js` | [three.js](https://github.com/mrdoob/three.js) 的核心与两个附加模块，用 esbuild 打成一个文件 | MIT，许可全文在 `src/vendor/LICENSE-three.txt` |
| 三维模型：显示器、CRT、机箱、2008 服务器、机柜、键盘、鼠标、笔记本、手机、K0X 平板、U 盘等 | 本片 `src/js/props.js`、`props2.js`，由代码生成 | 平板外形按 `photo/k0x.jpg`；服务器与机箱是通用外形，不对应某个型号；平板内部的排布是示意，不是拆机图 |
| 样例文件 `research/lab/samples/` | 本片合成 | 不是真实日志 |
| r2 用的底片 `src/media/plate/*.jpg`：显示器、平板、U 盘、手机（r3 不用） | 本片 `tools/plate.py`，用 Blender 渲染 | 三维渲染，不是照片；屏幕里的画面是上面的录像。平板没有录像，画面里保持熄屏 |

| r4 的界面：yaca、资源管理器、记事本、桌面、IE、UAC | 本片 `src/js/ui.js`、`pages.js`、`src/css/ui.css`，按 yaca 源码的尺寸、文字与真机截图复刻 | 矢量重画，不是录像。窗口外框 2008 用 Aero，平板用 Windows 8。策划者 2027-01-01 同意用复刻代替实录，要求与实际一致 |
| 手册插图 `src/media/ui/{main,approval,shells}.png` | yaca 仓库 `docs/images/zh/` | GPL-3.0，同一作者。上手导引翻页和输入框的截图缩略图用 |


| 封面用界面截图 `src/media/ui/{main,approval,shells}.png` | yaca 仓库 `docs/images/zh/` | GPL-3.0，同一作者。中文封面右侧两张截图 | 
| 封面用英文界面截图 `src/media/ui/en/{main,approval,shells}.png` | yaca 仓库 `docs/images/en/`（2027-01-02 取） | GPL-3.0，同一作者。英文封面右侧两张截图，与中文版同一画面的英文界面 |

## r4 里是示意的内容

- 对话里的问答、步骤、时刻和日志编号是写好的，不是某一次真实运行。备份诊断与日志统计的结论来自 r2 的实录。
- 开头手机上的对话、「下载」文件夹、XP 命令行里的报错，以及「清理系统盘空间」等你点头的那一条，都是示意。
- 余额数字、平板的配置过程、更新页的检查结果、2008 上「机器为什么越来越慢」的答复，都是示意。
- 顺序与乱序执行图是原理示意，画面上写明。平板拆开后的元件位置不是拆机图，画面上写明。

## 录像里补画、改动过的地方（r2、r3）

- 鼠标指针：私有桌面不画指针，用系统自己的箭头（`arrow.png`）按记下的控件位置补画。
- 拖目录到 `yaca.exe`：系统对这个动作的处理是带着目录启动程序，录像用命令行走同一条路；拖动中的指针和半透明图标是补画的。
- 任务栏：登录会话比录像高，任务栏从屏幕底部搬到 768 的底边，左右两端取原图。
- 没显示登录用户的桌面图标；截图赶在控件画完之前留下的黑块不用，沿用上一帧。
- 模型思考和长操作加速播放。快过 1.6 倍、持续半秒以上的，程序自动在右上角标「录像加速播放」；个别地方放慢或停在一帧，让旁白说完，不另标。
- 橙色圈线、圈外压暗、蓝底说明牌都是后加的，不是 yaca 的界面。
- 有几处为了讲一件事插进另一段录像：「自动审批」用的是统计日志那次任务里的真实判断；「结尾在老系统上跑起来」用的是双击打开的那段。
- r3 的说明牌、标签和抬起的界面块是后加的；抬起的那一块仍是录像里的原像素。
- GPU 算力的两根柱、程序体积、内存条上 15 MB 的宽度，按 FACTS 里的数值等比例画。体积对比里的方块按体积比例，不按边长。
- K0X 一段里的操作是 2008 的录像，画面上标明。平板开机画面是 Windows 8 标志，不是录像。
- 连按两次 Esc 一句，按键动作按现在的行为画，旁边的录像是旧构建（按一次就停），状态栏没有「再按一次」的提示。
