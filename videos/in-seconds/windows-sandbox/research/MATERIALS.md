# 设计参考材料

2026-12-03 查阅。Windows 的常驻窗口采用与桌面色调呼应的底材，临时浮层才采用磨砂半透明效果。[Materials in Windows](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/materials)

Windows 11 通过嵌套的窗口边缘和固定间距表达层级。产品团队公布的实机截图可核对“桌面里再打开一个桌面”的关系与功能入口。[Geometry in Windows](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/geometry) · [Windows Sandbox，Quick start](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849)

本片的窗口、文件图形、照片缩略图及音乐均用本片源码绘制或合成。Windows 名称用于识别讲解对象。

2026-12-05 第 2 稿的取舍：取 Windows 11 的浅色窗面、8px 圆角、强调蓝的选中态与居中的任务栏；不用半透明与磨砂（本片 `check.style.flat` 保持开启），层次靠窗面与桌面的色差表达。壁纸是本片自画的几块平涂大圆，不取 Windows 自带壁纸。开始按钮的四方格是讲解对象自己的标志，只用于指认开始菜单。

## 2026-12-05 第 3 稿：从本机取得的真实素材

策划者要求「所有的素材, 能用真的用真的 界面也是仿真的来」「不要用截图 直接取素材 取不到模仿」。下列文件由 [tools/grab-win.ps1](../tools/grab-win.ps1) 从一台 Windows 11（本机为预览版 26340）复制或导出到不入库的 `src/win/`（本片 `.gitignore`）。它们是微软的材料，权利属于微软，不随本仓库的 GPL 授出；画面上用于指明讲解对象（[第三方许可 · 商标](../../../../docs/reference/third-party.md#商标)）。换一台机器重跑脚本即可复现。

| 素材 | 来源 |
|---|---|
| 壁纸 | `C:\Windows\Web\Wallpaper\Windows\img0.jpg`（主机桌面）、`img19.jpg`（沙盒桌面）；「照片」用 `ThemeA\img20.jpg` |
| 系统图标（256 像素） | 系统图像列表 SHIL_JUMBO：文件夹、.zip、.exe、.jpg、.wsb、.txt、.dll、.sys、.iso、回收站、文件资源管理器、Edge、设置、可选功能 |
| 应用图标 | 应用包自带的 256 像素图标：Windows 沙盒、记事本、终端、照片 |
| 字体 | `SegUIVar.ttf`（Segoe UI Variable）、`SegoeIcons.ttf`（Segoe Fluent Icons，界面里的图形符号）；中文 Microsoft YaHei UI、代码 Consolas 用系统字体（`local()`），所以必须在 Windows 上渲染 |
| 提示音 | `C:\Windows\Media` 的 Windows Background、Windows Recycle、Windows Logon，由配乐脚本混入 |
| 文字与数据 | `wsb --help` 的输出、沙盒应用的版本号 |

取不到文件的界面按 Windows 11 仿制：开始按钮徽标、任务栏的搜索框与托盘、沙盒窗口的深色标题栏、关闭确认框、「Windows 功能」对话框、设置、开始菜单、记事本、终端、重启画面。仿制时对照了 [tools/capture-win.ps1](../tools/capture-win.ps1) 截下的本机窗口（`research/_src/reference/`，不入库，不上画面）。
