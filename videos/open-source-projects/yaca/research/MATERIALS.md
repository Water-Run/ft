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
| 样例文件 `research/lab/samples/` | 本片合成 | 不是真实日志 |
| 底片 `src/media/plate/*.jpg`：显示器、平板、U 盘、手机 | 本片 `tools/plate.py`，用 Blender 渲染 | 三维渲染，不是照片；屏幕里的画面是上面的录像。平板没有录像，画面里保持熄屏 |

## 录像里补画、改动过的地方

- 鼠标指针：私有桌面不画指针，用系统自己的箭头（`arrow.png`）按记下的控件位置补画。
- 拖目录到 `yaca.exe`：系统对这个动作的处理是带着目录启动程序，录像用命令行走同一条路；拖动中的指针和半透明图标是补画的。
- 任务栏：登录会话比录像高，任务栏从屏幕底部搬到 768 的底边，左右两端取原图。
- 没显示登录用户的桌面图标；截图赶在控件画完之前留下的黑块不用，沿用上一帧。
- 模型思考和长操作加速播放。快过 1.6 倍、持续半秒以上的，程序自动在右上角标「录像加速播放」；个别地方放慢或停在一帧，让旁白说完，不另标。
- 橙色圈线、圈外压暗、蓝底说明牌都是后加的，不是 yaca 的界面。
- 有几处为了讲一件事插进另一段录像：「自动审批」用的是统计日志那次任务里的真实判断；「结尾在老系统上跑起来」用的是双击打开的那段。
- Lua 页是片子写的说明，不是 yaca 的源码；只有「请求正文」一页是真实请求的原文节选。
- 两组横条（程序体积、GPU 算力）按 FACTS 里的数值等比例画。
- K0X 一段里的操作是 2008 的录像，画面上标明。
