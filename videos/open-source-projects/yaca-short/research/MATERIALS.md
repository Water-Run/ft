# 讲解对象的材料

讲解对象自己的视觉与声音材料，供设计取用（经验规则 F16）。本片是同一部 12 分钟横屏片的竖屏短版，下面的材料与那一部同源，文件已复制到本片 `src/` 下，本片自足。每一项写明取自哪里、怎样取得、取得的日期。

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| yaca 标志与小图标 | `src/js/mark.js` | yaca 仓库 `logo.svg`、`native/mark.c`、`native/symbols.c`、`src/yaca/ui/motion.lua` | 12 分钟片逐行移植并与真机录像逐像素核对；本片沿用同一份代码 | 2026-12-22 起 |
| yaca 标志配色 | 深蓝 `#000080`、灰 `#808080`、白 | yaca 仓库 `logo.svg` | 2026-12-22 | GPL-3.0，同一作者 |
| yaca 真实界面截图 | `src/media/ui/main.png`、`approval.png`、`shells.png` | yaca 仓库 `docs/images/zh/`、`docs/screens/zh/` | 2026-12-22 | GPL-3.0，同一作者 |
| 2008 实机画面 | `src/media/desk-open.png`（登录桌面与任务栏） | 12 分钟片 `research/lab/08_record_desktop.py` 在 Windows Server 2008 SP2 上录 | 2026-12-31 | 微软界面按[条款](https://www.microsoft.com/en-us/legal/copyright/permissions)整幅使用，除缩放外不改动 |
| 自带工具的实机画面 | `src/media/feat-markdown.png`、`feat-viewer.png`、`feat-zipa.png`、`feat-guide.png`：分别是 Markdown 渲染、带行号的查看器、解压箱与上手导引的一帧 | 12 分钟片在 2008 上录的 `src/media/markdown.png`、`viewer.png`、`zipa.png`、`guide.png`（APNG，1366 × 768） | 2027-01-02 用 ffmpeg 从 APNG 里抽出静帧：markdown 与 zipa 取第 2 秒、viewer 取第 2 秒、guide 取第 5 秒（上手导引第 3/32 页） | 录的是 yaca 自己 |
| 平板实物照片 | `src/media/k0x.jpg`：华硕 K0X（VivoTab Smart ME400C） | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ASUS_VivoTab_ME400_jeh.jpg)，Jim.henderson | 2026-12-31 取 | CC0 |
| 智能体标志 | `src/img/logos/`（codex、claude-code、cursor、copilot-cli、opencode、kimi、qwen-code、dsh、goose、trae、aider、continue、kiro、amp、cline） | 各项目自己的标志；矢量部分取自 [LobeHub 图标集](https://github.com/lobehub/lobe-icons) 1.107.0（MIT），Aider、Continue 等取自各自的 GitHub 头像 | 2026-12-23 | 商标归各自所有者，仅用于指明所讲对象，不改形、不改色 |
| 系统与厂商标志 | `src/img/brand/`：Windows 2000、XP、Vista、7、8、10、11、Server 2008、Lua、GitHub、GPLv3、Intel、Pentium III、PowerShell | 维基共享资源与 [Devicon](https://github.com/devicons/devicon)（MIT）；Windows 7 与 Vista 的字标取自英文维基（合理使用） | 2027-01-01 | 商标归各自所有者，仅用于指明所讲对象，不改形、不改色 |
| 完整版视频地址 | B 站 `BV17QmMz4E8F` | 策划者 2027-01-02 在会话里给出 | 2027-01-02 访问返回 200 |

## 示意与改动过的地方

- `src/media/feat-*.png` 是从 2008 上的实机录像里抽出的静帧，按原比例裁切取用，没有改动内容；原始 APNG 也一并留在本片 `src/media/` 里，供复查。
- `src/media/desk-open.png` 是真机画面，按原比例缩放使用。
- 画面上的 `backup.log` 两行是项目自带的样例数据（见 FACTS 的 E8），不是某一次真实故障；本片第三稿已把这一段从成片里去掉。
- 标志墙只用了十五个标志，画面上写明「现在在售与开源的智能体，多得数不过来」，不逐个点名。
- 平板那张照片是别人的产品照片，只用来指明讲的是哪台机器。
