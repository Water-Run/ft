# 讲解对象的材料

讲解对象自己的视觉与声音材料，供设计取用（经验规则 F16）。本片是同一部 12 分钟横屏片的竖屏短版，下面的材料与那一部同源，文件已复制到本片 `src/` 下，本片自足。每一项写明取自哪里、怎样取得、取得的日期。

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| yaca 标志与小图标 | `src/js/mark.js` | yaca 仓库 `logo.svg`、`native/mark.c`、`native/symbols.c`、`src/yaca/ui/motion.lua` | 12 分钟片逐行移植并与真机录像逐像素核对；本片沿用同一份代码 | 2026-12-22 起 |
| yaca 标志配色 | 深蓝 `#000080`、灰 `#808080`、白 | yaca 仓库 `logo.svg` | 2026-12-22 | GPL-3.0，同一作者 |
| yaca 真实界面截图 | `src/media/ui/main.png`、`approval.png`、`shells.png` | yaca 仓库 `docs/images/zh/`、`docs/screens/zh/` | 2026-12-22 | GPL-3.0，同一作者 |
| 2008 实机画面 | `src/media/desk-open.png`（登录桌面与任务栏）、`src/media/codexbox.png`（系统弹出的「无法找到入口」对话框） | 12 分钟片 `research/lab/08_record_desktop.py`、`10_record_film.py` 在 Windows Server 2008 SP2 上录 | 2026-12-31 | 微软界面按[条款](https://www.microsoft.com/en-us/legal/copyright/permissions)整幅使用，除缩放外不改动 |
| 智能体标志 | `src/img/logos/`（codex、claude-code、cursor、copilot-cli、opencode、kimi、qwen-code、dsh、goose、trae、aider、continue、kiro、amp、cline） | 各项目自己的标志；矢量部分取自 [LobeHub 图标集](https://github.com/lobehub/lobe-icons) 1.107.0（MIT），Aider、Continue 等取自各自的 GitHub 头像 | 2026-12-23 | 商标归各自所有者，仅用于指明所讲对象，不改形、不改色 |
| 系统与厂商标志 | `src/img/brand/`：Windows 2000、XP、Vista、7、8、10、11、Server 2008、Lua、GitHub、GPLv3、Intel、Pentium III、PowerShell | 维基共享资源与 [Devicon](https://github.com/devicons/devicon)（MIT）；Windows 7 与 Vista 的字标取自英文维基（合理使用） | 2027-01-01 | 商标归各自所有者，仅用于指明所讲对象，不改形、不改色 |
| 样例日志 | `backup.log` 的两行内容照录 yaca `README-zh.rst` 第 4 章与项目自带的样例数据 | yaca 仓库 | 2026-12-22 | 是项目自带的样例，不是真实故障 |
| 完整版视频地址 | B 站 `BV17QmMz4E8F` | 策划者 2027-01-02 在会话里给出 | 2027-01-02 访问返回 200 |

## 示意与改动过的地方

- `src/media/desk-open.png` 与 `codexbox.png` 是真机画面，按原比例缩放使用，没有改动内容。
- `src/media/ui/main.png` 是 yaca 自己仓库里的界面截图，照原比例裁切取用。
- 画面上的 `backup.log` 两行是项目自带的样例数据（见上表），不是某一次真实故障。
- 标志墙只用了十五个标志，画面上写明「现在在售与开源的智能体，多得数不过来」，不逐个点名。
