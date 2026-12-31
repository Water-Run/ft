# 事实出处

本片事实表按 `src/js/script.js` 的实际场景 id 与句号逐组核查（另含脚本中的 `b5b`，以及无字幕停顿位 `zT` 的说明）。取证日期：2026-12-30（Asia/Shanghai）。

**路径与版本约定：** 下文源码、文档路径均相对于 DSHU 仓库根目录（占位记为 `<DSHU_REPO>`，本机路径只由实验脚本通过 `DSHU_REPO` 环境变量或默认值读取，不写入回显）。取证时 `git rev-parse HEAD` 为 `60d34982652a8b31b15b7a77c2331136bf5af01b`（提交时间 `2026-12-30T17:27:08+08:00`），但当时工作区有另一会话并行修改：porcelain 记录 129 行，全部为已跟踪文件未提交修改（未跟踪文件 0）；其中 `PanelDeck.kt`、`FilesPanel.kt`、`InAppBrowser.kt`、`packages/client/ui-theme/src/styles/base.css` 为脏文件，其余本表多数关键源码为 clean。行号均按 2026-12-30 20:39–20:41 读取的当前工作区快照复核；回显与关键文件脏状态见 `research/lab/out_03_repo_and_release_meta.txt`。早期提交 `7cdf315279`、`2bd815d6a7`、`05893b1c71` 的完整 SHA 与主题亦见该回显第 36–39 行。

## 环境与版本

| 项 | 版本或值 | 获取方式与出处 |
|---|---|---|
| DSHU 候选版本 | `product.json` `version` = `2026.12.30.0`；`upstreamVersion` = `0.4.0-rc.2`；`purge.tag` = `v1.9.9` | `<DSHU_REPO>/product.json:3-11`，clean 工作区文件；`git rev-parse HEAD` = `60d34982652a8b31b15b7a77c2331136bf5af01b`（`research/lab/out_03_repo_and_release_meta.txt` 第 2–7 行） |
| 下一版发布稿 | 标题 `DSHU 2026.12.30.0`，第 4 行声明“新增 Android 原生支持”，第 9 行声明存储升级至 v3、迁后资料无法直接降级回 `2026.12.25.0` | `发布稿/Release-下一版.md:1,3-4,9`，clean 文件 |
| 当前公开 GitHub 最新正式版 | `v2026.12.25.0`，`publishedAt` = `2026-12-25T09:21:02Z`，12 个资产全部为桌面安装包/索引，APK 资产列表为空 | 2026-12-30 实时运行 `gh release view --repo Water-Run/deepseek-harness-uncensored --json tagName,publishedAt,assets`，完整摘要见 `research/lab/out_03_repo_and_release_meta.txt` 第 41–46 行；直达页 `https://github.com/Water-Run/deepseek-harness-uncensored/releases/tag/v2026.12.25.0` |
| Android 应用包名、SDK、ABI | `applicationId` / `namespace` = `com.dshuai`；`minSdk 28`（Android 9），`targetSdk 28`；默认 `abi` = `arm64-v8a`，可选 `x86_64`；`compileSdk 36` | `apps/android/app/build.gradle:31-43`；`apps/android/build.gradle:7-9`；`research/lab/out_02_source_static.txt` 第 8–15 行 |
| 内置系统与运行层 | Fedora 45 Minimal OCI（`VERSION = "45-1.4"`）+ Termux PRoot / proot-distro（`proot-distro_5.12.0`，`proot_5.1.107.106`） | `apps/android/runtime/fedora.py:12-21`；`apps/android/runtime/termux.lock:128-130`；`apps/android/runtime/system_image.py:17` |
| 本地候选 APK 实测 | `apps/android/app/build/outputs/apk/candidate/app-candidate.apk`；798,513,900 字节 = 761.522198 MiB = 798.513900 MB；SHA-256 `c244d7a8befb0f34ff28a847725fb3a21693345ef069eb890e780d51ebe31f82` | 本地文件实测，`research/lab/out_01_apk_payloads.txt` 第 1–6 行；独立 `sha256sum` 与 `stat` 复核见 `research/lab/out_04_sha256sum.txt`。APK 文件修改时间 `2026-12-30 19:15:50 +08:00` |

## 取证环境

- **取证主机环境：** Windows（Git Bash），Python 来自 `D:/Coding/ft/.venv/Scripts/python.exe`（仅标准库：`zipfile`、`hashlib`、`xml.etree.ElementTree`、`ast` 等），Git、`gh` CLI 可用。实验脚本均在 `research/lab/` 下，可重复运行；回显逐字节保存为 UTF-8，且不含个人用户目录、内网地址或主机名。
- **DSHU 仓库环境：** 非干净工作区。取证期间 HEAD 保持 `60d34982652a8b31b15b7a77c2331136bf5af01b`，另一后台会话对 129 个已跟踪文件有未提交改动。FACTS 引用的核心运行时代码（`system_image.py`、`fedora.py`、`bootstrap.py`、`host.py`、`RuntimePaths.kt`、`RuntimeService.kt`、`Sessions.kt`、`TerminalInput.kt`、`PtyView.kt`、`MainActivity.kt`）、Manifest、Gradle、README、`product.json` 与发布稿在快照时均为 clean；`PanelDeck.kt`、`FilesPanel.kt`、`InAppBrowser.kt` 与 `base.css` 为当前工作区版本（其中 `base.css` 的未提交 diff 只新增运动曲线 token，未改本表或 MATERIALS 引用的颜色）。对正在改动的文件，事实同时用 clean 文件（官方 README、Manifest、RuntimePaths 等）交叉印证。
- **APK 环境：** 实测的是本地构建的 `candidate` 变体。`apps/android/app/build.gradle:73-78` 显示 `candidate` 基于 `release`、`debuggable false`，但使用 `signingConfigs.debug`（本机调试密钥）签名；`apps/android/README.zh.md:156` 也说明候选 APK 使用本机调试密钥签名，正式发布用 `prepare.py --release` 生成 `app-release.apk`。因此本地 candidate 包体数字可直接作为本片实测画面数据，但不能声称未来公开正式包逐字节或体积完全相同。
- **设备运行边界：** 本次取证没有自行启动 Android 真机或模拟器做安装、首启计时或性能跑分。设备回归结论引用官方 `发布稿/下一版验收清单.md` 已勾选记录，并明确区分尚未勾选的实体手机/平板手工冒烟等项（该文件第 21–23、44、61–64 行）。
- **许可版本说明：** `apps/android/NOTICES.md:3` 明确说明「合并后的 Android 应用整体以 GPL-3.0-only 分发，DSHU 其余部分保留 GPL-3.0-or-later」，因此 `apps/android/README.zh.md:195` 写 `GPL-3.0-only`，而根 `README.md:388,408`、`product.json:20` 写 `GPL-3.0-or-later` 是有意的发布边界区分。旁白未涉及许可号；材料中的许可记录见 `research/MATERIALS.md`。

## 对象与解释路径

### 整体结构与一次完整运行过程

1. **安装 APK 与隔离边界。** 用户把 `com.dshuai` 装在主用户下（要求 Android 9 以上、`arm64-v8a`、预留 3 GB 空间，`apps/android/README.zh.md:30`）。`AndroidManifest.xml:22` 设 `allowBackup="false"`，`RuntimePaths.kt:18-21` 把应用根目录放在 `/data/data/<包名>/files`，下设 `home`、`usr`（Termux 前缀）、`host`（Node Host）、`systems`（Fedora 代际目录）。`apps/android/runtime/bootstrap.py:1,12-13,29-32` 把 Termux Debian 包中的前缀路径从 `/data/data/com.termux/` 等长改写为 DSHU 包名路径；`README.zh.md:65` 与 `发布稿/下一版验收清单.md:9` 均确认它与用户已安装的官方 Termux 互相独立。`apps/android/runtime/host.py:16-18,40-51,84-87` 打包 Node Host 时跳过 `frida` 和全部 `dsh-cua*` 包、去掉 `cua.patch.yml`，并过滤 `.map`、`.exe`、`.dll`、`.so`、`.node` 等原生或调试产物，因此桌面操控链路不随 Android 包提供（与 `out_02_source_static.txt` 第 17–20 行核对一致）。
2. **首启离线展开 Fedora 45。** APK 的 `assets/` 预置五个核心载荷：`usr.zip`（重定位后的 Termux/PRoot 前缀）、`host.zip`（DSHU Node Host 与 Web 资源）、`packages.zip`（按 `fedora.lock` 校验固定的离线 RPM）、`fedora.oci.tar.xz`（Fedora 45 Minimal OCI 基础镜像）和 `nim.tar.xz`（Nim 二进制工具链）；对应关系由 `prepare.py:120-130`、`fedora.py:58-76` 与 `apps/android/app/build.gradle:20-26` 交叉确认。`system_image.py:391-392` 调 `proot-distro install --name dshu-fedora-45` 安装本地 `fedora.oci.tar.xz`（`CONTAINER` 常量见 `system_image.py:17`）；随后 `provision()`（`system_image.py:259-303`）把本地 `packages.zip` 解成 RPM 目录，再调 `proot-distro login` 内的 `/usr/bin/dnf5 --disablerepo=* --setopt=localpkg_gpgcheck=1 ... -y install` 完全离线安装本地 RPM，并解包本地 `nim.tar.xz` 到 `/usr/local/nim`。这一步不需要 Root，也不需要联网下载系统和工具链；联网只用于后续模型调用、登录账号或用户自行安装新软件（`README.zh.md:22,26`）。官方文档给出首启一般 2–5 分钟（`README.zh.md:53`）。
3. **PRoot 身份与共享 HOME。** `apps/android/runtime/fedora.sh:15-16,32-33` 以 `proot-distro login dshu-fedora-45 --isolated` 进入 Fedora，设置 `HOME` 与 `SHELL=/usr/bin/fish`，通过 `--bind "$HOME:$HOME"` 把 DSHU 的同一个主目录映射进 PRoot，并挂载 `rootfs/host` 到 `/opt/dshu`。所以容器内 `USER=root` 是 PRoot 伪造的模拟身份（`packages/context/prompt-appends/src/text/android-proot.zh.ts:14`），底层仍是普通 Android 应用 UID 与 Android 内核（`README.zh.md:190`），没有完整 `systemd`、内核模块或 Docker。
4. **启动 DSHU Host（Web profile）并由 WebView 加载。** `RuntimePaths.kt:93-104` 显示启动进程经 `paths.process(...)`（即 Termux `launcher` 进入当前 Fedora rootfs）执行 `python -I host/supervise.py /opt/dshu/bin/dsh --profile web --patch /opt/dshu/android.overlay.yml --host 127.0.0.1 --port 0 --no-open`，工作目录是 `~/work`（`android.overlay.yml:17-19` 也把文档目录指向 `$HOME/work`）。`WebHost.kt:57-68` 只接受标准输出里以 `dsh web: http://` 报告、且 host 为 `127.0.0.1`、端口在 1–65535、路径为 `/`、带非空 token 的回环 URL。`Development.kt:1101-1102`（及 1068 行的单次重鉴权重载）由 Android WebView `page.loadUrl(entry.toString())` 加载这个回环地址；`android.overlay.yml:4-10` 另设 `followBrowserNetwork: false`，避免 Android 离线事件暂停本地回环重连。开发页 WebView 渲染的是桌面同源 DSHU Web 前端，本机服务与智能体则在设备本地 PRoot Fedora 内运行，不需要连接电脑（`README.zh.md:22`；远程连接电脑只是可选模式，且此时文件与终端仍属本机，`README.zh.md:46`）。
5. **原生终端与文件页共用主目录。** 原生顶部标签显示顺序为「文件、开发、终端」：`MainActivity.kt:194-197` 依次加入 child 0=`development`、child 1=`terminal`、child 2=`files`，`PanelDeck.kt:24-28` 设 `active = 0`（开发页）、`pages = listOf(2, 0, 1)`（展示页序对应 child 2 文件、child 0 开发、child 1 终端）。`Sessions.kt:29-38` 每次开窗新建独立 `TerminalSession`，经 `dshu-terminal` 在指定工作目录启动 `/usr/bin/fish`；每个会话有独立进程、目录记录（`Sessions.kt:24,35,50`）和输出缓冲，且 PTY 生命周期长于 Activity（`Sessions.kt:14-15`）。文件页浏览 `RuntimePaths.home` 及系统 rootfs（`FileStore.kt:45-48`），与开发页里智能体、终端里的进程通过同一个绑定 `HOME` 看到同一批项目文件。
6. **后台前台服务与保活。** `MainActivity.kt:278-282` 用 `startForegroundService` 启动并绑定 `RuntimeService`；`RuntimeService.kt:288-294` 创建低重要度通知渠道并调用 `startForeground`，通知正文显示准备进度或服务运行状态、活跃终端数量（`RuntimeService.kt:204-216`），并带“保持唤醒”和“停止”操作（231–233 行）。注意两层机制：`RuntimeService` 作为前台服务启动与 `POST_NOTIFICATIONS` 是否授权不是同一个开关——`发布稿/下一版验收清单.md:7` 记录拒绝通知权限时 27 项设备测试仍通过；通知权限决定常驻通知是否展示。手动“保持后台唤醒”（`keepAwake` 偏好默认 false，见 `RuntimeService.kt:287`）或系统展开/启动/下载阶段会持有 `PARTIAL_WAKE_LOCK` 与尽力而为的 Wi-Fi 锁（`RuntimeService.kt:144-181`）。README 建议耗时编译开启“保持后台唤醒”、关闭电池优化并允许通知，同时明确内存紧张时系统仍可能结束后台进程，未跑完的命令不会自动重跑（`README.zh.md:111-113`）。开发页自身 WebView 渲染异常或报错时点“重试”重新加载开发页，不停止 `RuntimeService` 或 PTY（`README.zh.md:115`；`Development.kt:117-118,1078-1083`）。

### 关键符号与机制对应关系

| 符号或名称 | 实际指向与作用 | 定位 |
|---|---|---|
| `com.dshuai` | DSHU Android 独立包名；与官方 Termux `com.termux` 隔离 | `apps/android/app/build.gradle:32,37`；`bootstrap.py:29-30` |
| `usr.zip` | 重定位到 DSHU 目录的 Termux 用户态前缀，含 PRoot、proot-distro、Python 启动器等 | `prepare.py:31-42`；`bootstrap.py:12-14,75-96` |
| `host.zip` | DSHU Node Host、`bin.js`、Web 前端与 `documents.py` 等；跳过桌面 CUA / Frida 原生依赖 | `prepare.py:47,126-137`；`host.py:16-18,40-51` |
| `packages.zip` / `fedora.oci.tar.xz` / `nim.tar.xz` | 离线 RPM 集合、Fedora 45 Minimal 基础 OCI 镜像、Nim 二进制包；首启安装后清理临时压缩包 | `fedora.py:60-76`；`system_image.py:260-272,299-303,391-395` |
| `RuntimePaths.home` 与 guest `~` | Android `/data/data/com.dshuai/files/home`；经 PRoot `--bind "$HOME:$HOME"` 与 guest `HOME` 指向同一存储 | `RuntimePaths.kt:19,79`；`fedora.sh:15,32-33` |
| `~/.dsh-uncensored` 与 `~/work` | 前者存配置、凭据与会话记录，后者是默认工作区；两者在文件页均禁止删除或移动 | `FileStore.kt:36-41,94-96`；`android-proot.zh.ts:15`；`README.zh.md:44` |
| `Host`（`--profile web`）与 `Development.kt` | 前者是在 Fedora 内监听 `127.0.0.1` 随机端口的 Node Web 服务；后者是 Android 原生 WebView 容器，加载该回环页面并提供原生桥接交互 | `RuntimePaths.kt:100-104`；`WebHost.kt:57-68`；`Development.kt:1101-1102` |
| `InAppBrowser.kt` | 独立内置 WebView 浮层，仅接管 DeepSeek 授权 URL 与精确匹配的本地 OAuth 回环回调；普通外链交给系统应用/浏览器，其余协议或非法回环拦截 | `InAppBrowser.kt:46-54,179-209,239-257`；`MainActivity.kt:315-334` |
| `textInput` / `commandModes` | 默认文字输入模式（不在 `commandModes` 集合内）；切换后进入注释所称 strict ASCII command mode，`inputType=TYPE_NULL` 并直送提交文本 | `Sessions.kt:26,52-58`；`TerminalInput.kt:16-20`；`PtyView.kt:648-661` |

## 逐章 FACTS 表

### open

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1、o2、o3 | DSHU 候选版本号为 2026.12.30.0，发布稿明确把“Android 原生支持”列入这一版新增内容；但截至 2026-12-30 实时核查，公开 GitHub 最新正式版仍是 v2026.12.25.0，发布资产中没有 APK。因此本片发布叙述按「随正式版发布」口径处理：说的是随即将随正式版提供的 Android 版；若正式版发布时版号不再是 2026.12.30.0，必须同步修改 o2 字幕及对应 TTS 数字读法。 | `product.json:3-4,9`；`发布稿/Release-下一版.md:1,3-4`；`gh release view` 实时结果见 `research/lab/out_03_repo_and_release_meta.txt:41-46`；`https://github.com/Water-Run/deepseek-harness-uncensored/releases/tag/v2026.12.25.0` | 根 `README.md:33` 已写“手机和平板也能用”并链接 Android 文档，但根 `README.md:9` 的正式版徽章仍为 `2026.12.25.0`，两者印证「代码/文档就绪、正式 Release 尚未切出」的时间状态。 | DSHU `2026.12.30.0` 候选代码（HEAD `60d3498265`）；公开 Release 状态截至 2026-12-30 实时查询 | 已核查（2026-12-30） |
| o4、o5 | DSHU Android 把服务、文件和命令执行放在手机或平板本机的 Fedora 45 中运行，不需要 Root、也不需要连着电脑；「更自由的探索未至之境」是 DSHU 官方首页口号。 | `apps/android/README.zh.md:22`；根 `README.md:7,24` | `packages/client/ui-conversation/src/client/locales.ts:83` 的 `hero.headline` 同为「更自由的探索未至之境」；`apps/desktop/src/locale.ts:318` 的 `welcomeDescription` 相同。移动便携属于这一本地运行形态的产品体验与宣传表述，不是跑分结论。 | DSHU Android `2026.12.30.0` 候选；普通用户应用权限，无需 Root | 已核查（2026-12-30） |

### fedora

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| f1、f2 | Android 本身是应用沙盒环境，普通应用默认不带一套现成的标准 Linux 开发用户态；DSHU 的解决路径是在应用内自带 Linux 用户态和工具链，而不是把 Android 原生 shell 直接当 Fedora 用。（「没法直接作为开发环境」按这一限定理解，不否认 Android 上存在其他终端类应用。） | `apps/android/README.zh.md:22,65` | `packages/context/prompt-appends/src/text/android-proot.zh.ts:14` 说明底层是 PRoot 托管的 Fedora 45，并列出无 systemd、无桌面图形服务器等边界；`RuntimePaths.kt:18-26` 显示应用自建 `usr`、`host`、`systems` 目录。 | Android 普通应用权限，DSHU Android `2026.12.30.0` 候选 | 已核查（2026-12-30） |
| f3、f4、f5、f6 | DSHU Android 内置来自 Termux 的 PRoot / proot-distro 和 Fedora 45 Minimal 系统，在普通应用权限下运行，不需要 Root；安装 APK 后系统与工具在首启时离线展开，无需先联网下载发行版。 | `apps/android/README.zh.md:26,53,65`；`apps/android/runtime/bootstrap.py:1,13,29-30`；`apps/android/runtime/termux.lock:128-130` | `apps/android/runtime/fedora.py:1,14,60-64` 固定 `Fedora-Container-Base-Generic-Minimal-45-1.4` OCI 镜像与 SHA-256；`system_image.py:391-392` 对本地 OCI 文件执行 `proot-distro install`；`README.zh.md:53` 补充首启一般需 2–5 分钟。 | DSHU Android `2026.12.30.0` 候选，Fedora 45（`45-1.4`），PRoot `5.1.107.106` / proot-distro `5.12.0` | 已核查（2026-12-30） |
| f7、f8、f9 | Fedora 提供标准 Linux 用户态环境（包管理器、shell、编译与运行工具），因此 DSHU 大部分桌面级能力能在移动端保留。边界是它共用 Android 内核和权限、没有完整 systemd，桌面操控等桌面专属能力不在保留之列，不能说成一台完整独立 Linux 虚拟机。 | `apps/android/README.zh.md:24,51,60-65,190-193` | `system_image.py:306-309` 的校验脚本检查 `/etc/fedora-release` 为 `Fedora release 45` 且校验内置二进制；`packages/context/prompt-appends/src/text/android-proot.zh.ts:14-20` 同时列出 Linux 工具链与无内核/systemd 边界。 | Fedora 45 Minimal rootfs 运行于 PRoot；与 Android 共用内核 | 已核查（2026-12-30） |
| f10、f11 | 四种模式、旁问和随问、费用面板、额度限制与跨对话记忆在 Android 版中提供，官方 Android 文档说明其用法与桌面版一致。 | `apps/android/README.zh.md:24` | `发布稿/Release-下一版.md:4-5` 同时列出 Android 版与对话页新增费用面板（宽屏双栏、手机竖屏单栏）；前端四模式主题变量在 `packages/client/ui-theme/src/styles/base.css:32-51` 与 `mode-accent.css:40-74` 中定义。 | DSHU `2026.12.30.0` 候选，内核 `0.4.0-rc.2` | 已核查（2026-12-30） |

### limits

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| r1、r2、r3、r4 | Android 版不支持桌面操控、Landlock、Frida 和 Kuna 反编译器；环境不是虚拟机，PRoot 的 `root` 是模拟身份而非真机 root，没有完整 `systemd`，也不能运行 Docker 或加载内核模块。 | `apps/android/README.zh.md:190-192` | `packages/context/prompt-appends/src/text/android-proot.zh.ts:14` 明确写明 `USER=root` 为 PRoot 模拟身份、无 systemd 与 Docker；`apps/android/runtime/host.py:16-18,42,50,86` 实际从安装包中排除 `frida`、`dsh-cua*`、`cua.patch.yml` 与原生 `.so/.node` 文件（另见 `research/lab/out_02_source_static.txt:17-20`）。 | DSHU Android `2026.12.30.0` 候选，PRoot 环境 | 已核查（2026-12-30） |
| r5、r6 | 智能体执行的命令、本机 DSHU 开发服务以及用户打开的原生终端会话，都运行在同一套内置 Fedora 45 环境里。 | `apps/android/README.zh.md:51` | `RuntimePaths.kt:17-18,100-104` 说明 Web Host 与交互 shell 经 launcher 跑在同一 Fedora 安装内；`fedora.sh:15-16,32-33` 与 `Sessions.kt:31-33` 显示 Host 和 fish 终端均经同一 PRoot 入口启动。 | 已安装并启动本机 Fedora 系统后；不含「连接桌面端」远程模式下的桌面内容（README 第 46 行） | 已核查（2026-12-30） |
| r7、r8 | 用户在终端里用 dnf 安装好的软件，同一 Fedora 环境里的智能体也能直接调用。 | `apps/android/README.zh.md:51` | `RuntimePaths.kt:79-84` 为 Host/子进程环境设置统一前缀 PATH，智能体命令与 `Sessions.kt:30-33` 的终端共享同一 Fedora rootfs 和文件系统；`fedora.sh:15-16` 的登录环境 PATH 包含 `/usr/bin`、`/usr/local/bin` 与 `/opt/dshu/bin`。 | 同一套本机 Fedora 系统、普通用户态可执行程序；涉及内核/root 系统能力的软件仍受 PRoot 限制 | 已核查（2026-12-30） |

### cost

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| p1、p2、p3 | 安装包预打包 Node.js、Python、GCC/G++ 等开发工具链（以及 Rust、Go、Nim 等），首次启动离线安装展开；这对应 DSHU 开箱即用、不必先手动配开发环境的定位。 | `apps/android/README.zh.md:26,58-64` | `apps/android/runtime/fedora.lock:73-76`（`gcc`、`gcc-c++` 16.2.1）、`:239-247`（`nodejs24` 24.22.3）、`:283-289`（`python3` 3.15.3 与 pip）列出固定 RPM；`system_image.py:285-287` 用 `--disablerepo=*` 离线安装这些本地 RPM，Nim 由本地 `nim.tar.xz` 安装（299–302 行）。 | 当前 `arm64-v8a` / 可选 `x86_64` 离线载荷；首启安装阶段本身离线，模型问答仍需联网（README 第 26 行） | 已核查（2026-12-30） |
| p4、p5 | 这套离线方案的代价首先体现在安装包体积：本地候选 APK 实测 798,513,900 字节，即 798.5139 MB（十进制）/ 761.5222 MiB（二进制），旁白「安装包七百多兆」成立；官方要求设备最好留出 3 GB 空间。 | `research/lab/01_apk_payloads.py` 生成回显 `research/lab/out_01_apk_payloads.txt:3-6`；独立 `sha256sum` 与 `stat` 复核 `research/lab/out_04_sha256sum.txt`；`apps/android/README.zh.md:30` | `research/lab/out_02_source_static.txt` 确认 `app/build.gradle:89` 对 `zip`、`xz` 设 `noCompress`，五个核心压缩包在 APK 内以 STORED 保存，其字节数直接计入安装包体积（`out_01_apk_payloads.txt:10-17`）。官方 3 GB 是用户可用空间建议，不等于 APK 文件大小。 | 实测 APK 为本地 `candidate`（调试密钥签名、mtime `2026-12-30 19:15:50 +08:00`），对应源码 HEAD `60d3498265` 与当时构建产物；正式签名 release APK 体积以实际发布包为准。3 GB 要求见 README 第 30 行，截至 2026-12-30 | 已核查（2026-12-30） |
| p6（及画面数据边界） | 代价之二是性能：大量读写文件（如安装依赖、遍历大型仓库）会比电脑上慢，Linux 4.8 以前内核还要走更慢的兼容追踪方式。CPU/RAM 跑分倍数和「IO 具体慢几倍」未做基准实测，成片不宣称任何具体倍数。 | `apps/android/README.zh.md:191` | `apps/android/app/src/main/java/com/dshuai/RuntimePaths.kt:10-15,88-90` 独立证明内核低于 4.8 时开启 `PROOT_NO_SECCOMP=1` 走兼容全量追踪路径。本次只核对源码与文档，没有做跨设备 IO、CPU 或内存基准对照实验。 | 定性结论适用于 PRoot Android 文件系统路径；量化倍数无实测支撑，禁止在画面杜撰倍数 | 已核查（2026-12-30） |

### panels

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| m1、m2、m3、m4、m5 | 页面顶部有「文件、开发、终端」三个标签（视觉顺序为文件在左、开发居中、终端在右），点按或左右滑动切换，启动默认停在开发页。开发页是 DSHU Web 主界面（WebView），文件和终端面板由 Android 原生 Kotlin 视图实现。 | `apps/android/README.zh.md:35,40-42`；`MainActivity.kt:156-178,194-198`；`PanelDeck.kt:24-28,54-66,89-93` | `apps/android/app/src/main/res/values-zh/strings.xml:53-55` 分别定义「开发」「终端」「文件」；`PanelDeck.kt:17-18` 注释说明三个常驻子视图、拖动切换而不销毁 WebView 或改变 PTY 尺寸。标签页顺序也见于 `发布稿/下一版验收清单.md:11`。 | 三个面板默认开启的 `2026.12.30.0` 候选；面板可在设置中独立开关（验收清单第 11 行），默认全开时顺序如上 | 已核查（2026-12-30） |
| m6、m7、m8、m9、m10 | 文件页是原生完整文件浏览器：代码可直接编辑，Markdown 有渲染预览，图片、PDF、音视频可直接预览播放；支持长按多选和压缩打包、解压，超过 2 MiB 的二进制/文本只读显示开头片段。 | `apps/android/README.zh.md:41`；`Viewer.kt:174-193,217-223,247-275`；`Document.kt:12-25,63-80` | `CodeView.kt:35-64,108-136` 使用 sora CodeEditor 编辑文本并用 Markwon 渲染 Markdown 预览（含本地图片）；`FilesPanel.kt:1104-1114,945-949` 与 `FileStore.kt:200-220` 实现多选集合切换、ZIP 打包及 unpack 解压调用。 | Android 原生文件页；支持扩展名见 `Document.kt:14-16`；大文件 2 MiB 阈值见 `Document.kt:12` | 已核查（2026-12-30） |
| m11、m12 | 文件夹菜单可以直接「设为工作区」（未注册目录显示添加工作区/设为工作区）或「在当前目录新建终端」。 | `apps/android/README.zh.md:41` | `DirectoryActions.kt:83-100` 给出菜单项 `open_terminal`、`add_workspace`、`set_workspace`；`MainActivity.kt:765-771` 的 `startAt` 在该目录创建终端窗口并切到终端页。 | 文件夹右键/⋮菜单；本机已就绪且终端面板开启时可开终端（`MainActivity.kt:766-767`） | 已核查（2026-12-30） |
| m13、m14、m15 | 终端页默认 Shell 是 fish，默认打开在当前工作区（优先当前终端所在目录或当前工作区目录，兜底主目录）；可以开多个终端窗口，各窗口保留自己的进程和输出。 | `apps/android/README.zh.md:42`；`apps/android/app/src/main/java/com/dshuai/TerminalPanel.kt:529-535` | `Sessions.kt:29-38` 启动 `/usr/bin/fish --interactive`、按会话记录 `directories` 并创建独立 `TerminalSession`；`Sessions.kt:14-16` 注释明确 PTY 生命周期独立于 Activity，窗口关闭才 `stop` 对应会话（81–90 行）。`TerminalPanel.kt:531-532` 的目录回退顺序为传入目录 → 当前会话目录 → `directories.current`（当前工作区）→ `paths.home`。 | 本机终端面板新建窗口；直接调用 `Sessions.open()` 的默认参数为 home，界面 `newWindow()` 按上述工作区顺序选目录 | 已核查（2026-12-30） |
| m16、m17 | 三个面板共用同一个主目录，开发页里智能体写好的代码，切到终端就能直接运行。 | `apps/android/README.zh.md:35` | `RuntimePaths.kt:19` 定义统一 `home`，`fedora.sh:15,32-33` 把该 HOME 绑定进 PRoot，而原生终端与文件页都通过 `paths.home` / `paths.guestPath` 访问它（`Sessions.kt:30-35`、`FileStore.kt:45`）。 | 本机模式（未连接远程桌面时）；同一运行中的 Fedora 环境 | 已核查（2026-12-30） |
| m18、m19 | 开发页卡住或停止显示时点「重试」，只是恢复/重载开发页显示，后台本机服务与已运行的终端进程不受影响。 | `apps/android/README.zh.md:115` | `Development.kt:117-118` 的重试按钮只调用 `reload()` 或回调重连；`Development.kt:1078-1083` 的 `onRenderProcessGone` 仅释放对应 WebView 页面并显示 `webview_stopped`，而 `Sessions.kt:14-15` 的 PTY 与独立 `RuntimeService` 不随 WebView 销毁。 | 开发页 WebView 显示故障场景；若整个 Android 进程被系统因内存杀死则不适用（README 第 113 行说明进程中断后不自动重跑命令） | 已核查（2026-12-30） |

### ui

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| u1、u2、u3、u4、u5 | DSHU 针对手机竖屏、手机横屏（紧凑横屏）和平板大屏提供三套自适应 UI，窗口大小、旋转、分屏或键盘鼠标接入会触发布局变化，而不是把桌面界面等比缩小。 | `apps/android/README.zh.md:68-77` | `MainActivity.kt:301-312` 按横屏且 `screenHeightDp < 480` 设 `compactLandscape`；`PanelDeck.kt:32` 的 `wide` 条件为非紧凑横屏且宽度至少 840dp；前端 `packages/client/ui-primitives/src/client/useMobileSheet.ts:6-23` 另按触控指针与 600px / 480px / 960px 等视口条件调整底部面板和全屏弹窗。 | 当前 Android 客户端与 Web 前端自适应规则；阈值同时存在原生 dp 与 Web CSS px 两套口径，画面引用时以具体组件源码为准 | 已核查（2026-12-30） |
| u6、u7、u8（含首页按钮机制） | 主页有独立的「随问」「旁问」「目标」按钮，不用敲斜杠命令，点一下打开各自的输入弹窗；三者用 `TextActionButton` 加 `TextActionDialog`，在窄屏手机或矮横屏触控视口以底部面板（mobileSheet）呈现，输入内容保存在各自独立状态里，不占用主输入框草稿。 | `packages/client/ui-commands/src/client/asides/QuestionActions.tsx:1,55,62-64,67-83`；`packages/client/ui-goal/src/client/GoalShortcut.tsx:1,36-38,51-65`；`packages/client/ui-primitives/src/client/TextActionDialog.tsx:33-41,79-89` | `Modal.tsx:27,61-73,104-105` 的 `mobileSheet` 由 `useMobileSheet()` 激活；`useMobileSheet.ts:14,61-65` 限定为触控设备且宽度不超过 600px 或高度不超过 480px。提交 `05893b1c71` 的主题即「为随问、旁问和目标增加独立按钮与弹窗，保留主草稿并适配手机键盘」（`research/lab/out_03_repo_and_release_meta.txt:39`）。**口径限定：** u7 的「底部面板」在宽平板上不一定是底部弹出，平板/大屏普通指针环境仍是居中的模态对话框。 | 提交 `05893b1c71` 起引入，当前 HEAD 代码核对；底部面板条件为粗指针触控且 `max-width: 600px` 或 `max-height: 480px`（`MOBILE_SHEET_QUERY`） | 已核查（2026-12-30） |

### layouts

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| l1、l2、l3、l4 | 移动端细节采用 Android 式导航与触控布局：二级页面在全屏移动模式下全屏展开并在左上角放返回箭头，标签栏有随拖动移动的底部滑动指示条，挖孔/异形屏左右安全区通过 WindowInsets 自动留白避让。 | `packages/client/ui-primitives/src/client/Modal.tsx:107,125-127`；`packages/client/ui-sidebar-right/src/client/shell/SidebarRight.tsx:387-403`；`useMobileSheet.ts:79-92` | `apps/android/app/src/main/java/com/dshuai/PanelTabs.kt:14-24,64-79` 实现底部圆角指示条跟随 `position` 平移；`MainActivity.kt:144-146,247-253` 设置 cutout 模式并把 `displayCutout` 左右 inset 应用到根布局和内置浏览器；`Modal.module.css:333` 底部面板用 `env(safe-area-inset-bottom)` 避让底部区域。`research/lab/out_03_repo_and_release_meta.txt:37-38` 对应 `7cdf315279`、`2bd815d6a7` 两次移动端重构提交。 | `useMobileFullscreen` 适用于窄屏（不超过 600 CSS px）或短横屏触控视口；异形屏避让作用于横竖屏布局的左右 cutout，底部安全区由各 mobile 组件 CSS 分别处理 | 已核查（2026-12-30） |
| l5、l6 | 手机竖屏下左侧栏收进抽屉，模型等菜单从底部弹出，设置分成「列表 → 详情」两级导航并在详情页左上角提供返回。 | `apps/android/README.zh.md:75` | `packages/client/ui-layout/src/client/AppFrame.tsx:191-196,317-322,343-345` 在窄视口设 `drawer` 并输出 `data-sidebar-drawer`；`ModelSelect.tsx:114-119,545-566` 在 `mobileSheet` 时把菜单渲染为带拖动关闭的底部 sheet；`SettingsRoot.tsx:83-91,97-98,125-132,182-200` 实现窄屏 `list` / `detail` 两级视图与左上角返回键。 | 窄屏竖屏/触控视口；`useMobileSheet` 同时受触控指针和 600px / 480px 条件约束 | 已核查（2026-12-30） |
| l7、l8 | 手机横屏紧凑模式下顶栏和工具栏压低，空间极矮时标签栏转成侧向图标/窄轨（miniRail）或紧凑横条，终端侧栏只保留紧凑窗口栏，把高度让给对话和终端。 | `apps/android/README.zh.md:76` | `LayoutGeometry.kt:59-70,85-96` 给 miniRail 和紧凑横屏分别设 42dp 高度（宽平板模式为 48dp、宽 tab 112dp），`MainActivity.kt:228-237,301-312` 在紧凑横屏且可用高度小于 244dp 时切到竖向 miniRail；`LayoutGeometry.kt:192-206` 给紧凑横屏终端设 44dp 头部与 34dp 扩展键。前端侧栏图标窄轨样式见 `README.zh.md:76` 与 `form-factors-costs.webp` 官方截图。 | 横屏紧凑阈值：原生 `compactLandscape` 为 `LANDSCAPE && screenHeightDp < 480`；miniRail 额外要求可用高度小于 244dp（`MainActivity.kt:230`） | 已核查（2026-12-30） |
| l9、l10、l11 | 三套里最接近桌面版的是平板大屏：左侧栏常驻，右侧可展开文件、终端和旁问面板，其余对话、模式与工具交互沿用桌面主界面。 | `apps/android/README.zh.md:77` | `PanelDeck.kt:32` 的宽屏条件为非紧凑横屏且宽度至少 840dp；`LayoutGeometry.kt:72-84` 给宽屏单独分配 tab 宽度，`:192` 给终端设 `pinSidebar = hasSessions && widthDp >= 840 && heightDp >= 440`；`form-factors-home.webp` 与 `hero-dark.webp` 展示大屏左栏和右侧面板形态。 | 平板/宽窗口（原生 `wide` 条件为至少 840dp 宽且非紧凑横屏）；右侧面板是「可以展开」，不是永远强制展开 | 已核查（2026-12-30） |

### more_bg

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| b1、b2、b3 | 打开通知权限并允许前台服务运行后，DSHU 在后台运行服务，通知栏常驻通知显示当前服务状态（准备进度、运行中、失败等）和正在运行的终端数量。严格区分：后台前台服务与 WakeLock 保活机制并不依赖通知权限本身；通知权限决定通知栏里能否显示这条常驻通知。 | `apps/android/README.zh.md:111`；`apps/android/app/src/main/AndroidManifest.xml:3-6` | `RuntimeService.kt:197-216` 组装状态文本与 `activeTerms = terminals.items.count { it.isRunning }`，`:223-247,288-293` 显示常驻进度通知并 `startForeground`；`发布稿/下一版验收清单.md:7` 记录 Android 17 模拟器在拒绝通知权限时 27 项设备测试仍通过；`res/values-zh/strings.xml:10` 写明忽略电池优化和常驻通知权限同时开启可降低后台冻结概率。`AndroidManifest.xml` 另声明 `WAKE_LOCK` 与 `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`。 | Android 9+；`RuntimeService` 在 `MainActivity.kt:278-281` 启动时即以前台服务启动。手动「保持后台唤醒」默认关闭（`RuntimeService.kt:287`），长编译建议按 README 第 111 行手动开启并关闭电池优化；内存极度紧张仍可能被杀 | 已核查（2026-12-30） |
| b4、b5、b5b、b6 | Android 移动端默认开启「环境背景提示」（`environmentPrompt` 默认 `true`），把 `runtime/android-proot` 预设加入提示追加：向系统提示词写明 PRoot Fedora 45 的模拟 root、无 systemd/Docker/图形界面等权限边界、共享目录与预装工具链，让模型一开始就知道可用工具和环境限制，减少按桌面环境盲目试错。 | `apps/android/runtime/android.overlay.yml:12-15`；`packages/context/prompt-appends/src/index.ts:38-42,68-69,80-84,171-173` | `packages/context/prompt-appends/src/text/android-proot.zh.ts:10-21` 给出实际中文提示文本（容器边界、共享目录安全、Node/Python/GCC/Rust/Go 等离线工具链）；`packages/client/ui-settings-general/src/client/locales.ts:137-138` 的中文标题「环境背景提示」和描述明确写「默认开启……帮助智能体准确了解可用工具与权限边界」。预设列表还包含 `safety/destructive-operations`，环境提示只控制 `runtime/` 前缀项（`index.ts:39,171-173`），关掉环境背景提示不会关掉安全操作提示。 | `android.overlay.yml` 仅在本机 `--profile web --patch /opt/dshu/android.overlay.yml` 启动路径加载（`RuntimePaths.kt:100-102`），默认开启 | 已核查（2026-12-30） |

### more_ime

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| k1、k2 | Termux 传统终端输入路径在实体键盘下打不了中文这一痛点，是 DSHU 重做 Android 终端输入的动机；DSHU 在 `PtyView` 的 `InputConnection` 与 `TerminalInput.kt` 中实现了中文内联组词与命令直输。 | `apps/android/README.zh.md:82` | `TerminalInput.kt:8-15` 注释说明为内联 CJK 组词使用普通文本输入类型；`PtyView.kt:503-510,603-617` 重写 `InputConnection` 的组词编辑流程并处理 `setComposingText`。 | 实体键盘与 Android 输入法环境；官方 README 含平板键盘场景，验收清单第 13 行记录 Fcitx5 拼音与 Gboard 实测 | 已核查（2026-12-30） |
| k3、k4 | 默认是中文/输入法文字模式，拼音在终端光标处以内联 preedit 方式组词，并实时向输入法报告光标锚点与 composing 区域，让候选栏跟随终端光标位置，选好的字才提交给 PTY。 | `apps/android/README.zh.md:82`；`Sessions.kt:52-53`（默认 `textInput` 为 true） | `TerminalInput.kt:16-18` 在文字模式返回 `TYPE_CLASS_TEXT / TYPE_TEXT_FLAG_NO_SUGGESTIONS / TYPE_TEXT_VARIATION_NORMAL`；`PtyView.kt:437-454` 用 `CursorAnchorInfo` 上报插入光标位置、`setComposingText` 和字符边界，`PtyView.kt:627-646` 的 `flushCommitted` 分离已提交前缀（`splitCommittedPrefix`）只把 `split.committed` 发给 `target.commitText`，未选字的拼音留在 `preedit`。 | 中文输入法处于 composing 状态时；支持 Fcitx5 等候选窗定位（输入法自身的候选窗 UI 由系统输入法绘制） | 已核查（2026-12-30） |
| k5、k6 | 命令模式不做拼音组词，走命令直输路径，字母和半角标点更直接地送进终端。提示文案为「命令输入 · 使用半角符号输入命令」。 | `apps/android/app/src/main/res/values-zh/strings.xml:327-328`；`Sessions.kt:52,57`（代码注释称 `strict ASCII command mode`） | `TerminalInput.kt:16-20` 命令模式 `inputType = TYPE_NULL`（注释说明禁用预测纠错、仍接受提交文本）；`PtyView.kt:651-660` 在 `!textInput` 且无 preedit 时清空缓存并直接 `target.commitText(text, 1)`。严格说 `TYPE_NULL` 并不在内核层面拦截一切非 ASCII 字符（`TerminalInput.kt:13` 注释也说仍接受提交的 UTF-8），旁白只说「字母和半角符号直接进终端」是准确的。 | 通过「中文」按钮或快捷键切到命令输入模式的当前终端窗口 | 已核查（2026-12-30） |
| k7 | 按 `Ctrl + Shift + I` 可以在中文（文字）输入和命令输入之间来回切换；`Ctrl` 和左 `Alt` 组合键绕过输入法直送终端。 | `apps/android/README.zh.md:87-88` | `TerminalInput.kt:237-247` 的 `resolveTerminalShortcut` 在 `ctrl` 为真、`alt` 为假、`KEYCODE_I` 且 `shift` 为真时返回 `TOGGLE_TEXT_INPUT`；`Sessions.kt:55-58` 切换当前窗口的 `commandModes`；`TerminalInput.kt:197-208` 实现 Ctrl 组合键与左 Alt 组合键 `BYPASS_IME_TO_TERMINAL`。 | 外接键盘或快捷键支持环境；只作用于当前窗口（`Sessions.kt:56`） | 已核查（2026-12-30） |

### more_data

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| d1、d2、d3、d4 | DSHU Android 的应用数据保存在应用私有目录这一应用级存储里，卸载应用会删除设备上的全部 DSHU 数据（主目录、项目、对话、配置及本机备份），所以卸载前需要先导出备份。 | `apps/android/README.zh.md:120,129-131` | `RuntimePaths.kt:18-21` 把 `home`、`usr`、`host`、`systems` 都放在 `/data/data/<包名>/files` 下；`AndroidManifest.xml:22` 设置 `android:allowBackup="false"`；`FileStore.kt:44-48` 的主目录就是应用私有 `paths.home`。 | Android 应用私有存储；「卸载删掉全部 DSHU 数据」明确来自 README 第 131 行警告。通过 SAF 系统文档选择器主动导出到外部位置的个人备份/系统镜像不在应用私有目录内 | 已核查（2026-12-30） |
| d5、d6 | DSHU 提供两套分开的备份工具：个人备份是加密 ZIP（内含主目录项目、对话、配置与隐藏文件，配每次不同的恢复码）与系统镜像 `.dshu`（含 Fedora 和软件包，不含项目对话）分开；恢复时旧主目录或旧系统会留作本机备份可换回，应用内更新支持断点续传、哈希核对与签名校验。因此升级、降级等大操作前建议先导出个人备份；特别是工作区/自动化存储升级到 v3 后不能直接降回 `2026.12.25.0`。 | `apps/android/README.zh.md:122-135`；`发布稿/Release-下一版.md:9` | `HomeArchive.kt:47-58,63-69` 用 zip4j `EncryptionMethod.AES`、256 位密钥和恢复码 `code` 加密个人备份，并在导入时强制校验 AES-256；`system_image.py:346-352` 用 `image.dshu` 导出当前系统并调用 `write_image`；旧代际保留逻辑见 `system_image.py:61` 注释及 `README.zh.md:133` 的恢复留底说明。 | `2026.12.30.0` 候选存储 v3；v3 迁移后无法直接降级到 `2026.12.25.0`（`Release-下一版.md:9`）。恢复码丢失则无法解开对应备份（README 第 131 行），签名不一致的新包也不能直接覆盖安装（第 135 行） | 已核查（2026-12-30） |

### more_web

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| w1、w2 | 只有一部分链接改用内置 WebView 浏览器打开：DeepSeek 登录授权 URL（以及精确匹配的本地 OAuth `/oauth/callback` 回调）进入独立的内置 WebView 浮层走完授权；普通外部链接（GitHub、文档、充值页、Markdown 外链等）仍交给已安装应用或系统浏览器，非法协议与未授权回环地址会被拦截。 | `apps/android/app/src/main/java/com/dshuai/InAppBrowser.kt:46-54,179-209,234-257`；`MainActivity.kt:315-334` | `发布稿/下一版验收清单.md:19` 记录内置 `InAppBrowser.kt` 接管 `BrowserLogin` 授权弹窗、回环 OAuth 回调，零本机桥接并已完成回环绕过加固与 OAuth 完成闭环测试；源码 `InAppBrowser.kt:239-256` 的 `isInAppAuthUrl` 限定 `/dsh/authorize` 与 `/dsh/authorized` 路径或精确回调来源，`classifyExternalLink` 只把授权链接分给 `IN_APP_AUTH`。 | 内置授权 WebView 与开发页外链策略；`BrowserLogin` 的预开 `about:blank` 弹窗路径另见 `Development.kt:1087-1092` 与 `InAppBrowser.kt:465-473` | 已核查（2026-12-30） |

### outro

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| z1、z2 | DSHU for Android 官方要求 Android 9 以上（API 28，`minSdk 28`）与 `arm64-v8a` 设备，并建议装在主用户下、预留 3 GB 空间。 | `apps/android/README.zh.md:30`；`apps/android/app/build.gradle:36-43`（`minSdk 28`） | `research/lab/out_02_source_static.txt:9-15` 从 Gradle 解析出 `minSdk = 28`、`targetSdk = 28`、默认 ABI `arm64-v8a`；`apps/android/build.gradle:7-8` 允许 `arm64-v8a` 与 `x86_64`（后者用于模拟器测试构建，见 README 第 161–168 行）。因此对外发布支持口径说 Android 9+ arm64 准确，同时不把可选 x86_64 模拟器包说成面向普通用户的发布形态。 | Android 9（API 28）及以上、`arm64-v8a`；发布页要求见 README 第 30 行，截至 2026-12-30 | 已核查（2026-12-30） |
| z3、z4、z5、z6 | 品牌全名为 DeepSeek Harness Uncensored（DSHU），官方 slogan 为「更自由的探索未至之境」。结尾为品牌口号陈述，不新增技术承诺。 | 根 `README.md:7,29`；`packages/client/ui-conversation/src/client/locales.ts:83` | `apps/desktop/src/locale.ts:318` 的欢迎页 `welcomeDescription` 与 `apps/desktop/tests/expected/welcome/zh-CN.expected.txt:4` 快照均为同一口号；官方截图 `src/media/hero-dark.webp` 与 `three-panels.webp` 首页也显示「更自由的探索未至之境」。 | 品牌与口号文字，截至 2026-12-30 | 已核查（2026-12-30） |
| zT（无字幕停顿位） | `script.js` 中 `zT` 的 caption 为 `null`（`pause: 1.0`），不产出旁白字幕，无事实断言。片尾 `credits` 同为无旁白停顿位（`pause: 6`）。 | `videos/open-source-projects/dshu-android/src/js/script.js:164,170` | 本片脚本规则 `script.js:215-218` 对 `pause` 标记 `silent: true`、不生成 `tts`。 | 脚本结构核对，截至 2026-12-30 | 已核查（2026-12-30） |

## 画面数据与未解决边界

### APK 与五个离线载荷精确数据（可直接供画面引用）

数据来自本地 `candidate` APK，脚本为 `research/lab/01_apk_payloads.py`，完整回显 `research/lab/out_01_apk_payloads.txt`，机器可读 JSON 已写到 `src/media/payloads.json`。这里的「包内字节数」取 `zipfile.ZipInfo.compress_size`；由于 `app/build.gradle:89` 对 `zip`、`xz` 设置 `noCompress`，APK 内这些条目均为 `STORED`（`compress_type = 0`），压缩后字节数等于 ZIP 条目字节数（`file_size`）。注意：`fedora.oci.tar.xz` 和 `nim.tar.xz` 的 `file_size` 本身仍是 xz 压缩归档的字节数，**不是**解包后 Fedora 文件系统的占用大小。

| 载荷名（APK 内均位于 `assets/`） | 包内字节数（精确） | MiB（除以 2^20） | 占整个 APK 字节比例 | 内容与作用 |
|---|---|---|---|---|
| `packages.zip` | 540,072,226 | 515.0530 MiB | 67.6347% | 按 `fedora.lock` 固定的离线 RPM 集合（首启解压后 dnf5 离线安装并删临时包） |
| `host.zip` | 112,671,167 | 107.4516 MiB | 14.1101% | DSHU Node Host、Web 前端与运行脚本（已排除桌面 CUA / Frida 等） |
| `fedora.oci.tar.xz` | 54,198,196 | 51.6874 MiB | 6.7874% | Fedora 45 Minimal `45-1.4` OCI 基础镜像（首启 `proot-distro install` 安装） |
| `usr.zip` | 46,975,423 | 44.7993 MiB | 5.8829% | 重定位到 `com.dshuai` 路径的 Termux / PRoot 用户态前缀 |
| `nim.tar.xz` | 26,291,948 | 25.0740 MiB | 3.2926% | 固定版本 Nim `2.4.4` 二进制工具链归档 |
| 五者合计 | 780,208,960 | 744.0652 MiB | 97.7076% | 其余 APK 内容（原生库、DEX、资源、其他 assets 与 ZIP 结构开销）合计 18,304,940 字节，占 2.2924% |

- APK 整体：`apk_bytes = 798513900`，`apk_mib = 761.5222`（未四舍五入值 761.522198），`apk_mb = 798.5139`；SHA-256 为 `c244d7a8befb0f34ff28a847725fb3a21693345ef069eb890e780d51ebe31f82`。旁白「七百多兆」无论按十进制 MB（798.5 MB）还是二进制 MiB（761.5 MiB）都成立。
- 官方空间与时间说明：至少/最好留出 **3 GB** 空间（`apps/android/README.zh.md:30`），首启展开系统和工具一般 **2–5 分钟**（同文件第 53 行，进度页和通知栏均显示进度）。这些是文档给出的经验说明，不是本次在 Android 设备上重新掐表测出的耗时；本次没有实测安装后文件系统净占用。
- `发布稿/下一版验收清单.md:20` 曾记录早期候选包 `312,551,280` 字节与另一 SHA-256，那是包含离线工具链大 RPM 包之前/不同阶段的旧候选包，不能拿来代表本次实测的 `798,513,900` 字节 APK。

### 未解决与不得超出的边界

1. **发布状态与 o2 版本同步：** 截至 2026-12-30 实时查询，GitHub 公开 Latest 为 `v2026.12.25.0`（2026-12-25 发布）且没有任何 APK 资产。`Release-下一版.md` 是未发布的下一版发布稿，`product.json` 的 `2026.12.30.0` 是候选版本号。本片旁白按策划方指定「随正式版发布」口径撰写，不能说「现在去 GitHub 就能下到 v2026.12.30.0 APK」。若发布时正式版号变动，`script.js` 的 `o2` 字幕和 `SAY` 正则/读法（当前 `script.js:14,177` 写死 `2026.12.30.0`）必须同步更新；片内应用内更新或下载页链接也要随之复核。
2. **未做基准实测：** CPU 倍数、内存占用倍数、具体 IO 慢几倍均**未做基准实测**，成片不宣称具体倍数。`p6` 只用官方 README 的定性结论（大量读写文件比电脑慢、4.8 以前内核更慢）。`tablet-keyboard-3d.webp` 里实机 `fastfetch` 的 CPU、内存与磁盘余量只是单台设备的瞬时截图，不得当作性能或空间基准。
3. **未自行跑 Android 端到端真机：** 本次未在本机连接或启动 Android 设备重做「安装 → 首启离线安装 → WebView 加载」全流程。源码链路与本地 APK 内容已静态和 ZIP 实测核对；设备测试结论引用 `发布稿/下一版验收清单.md`（其中 Android 17 x86_64 断网/拒绝通知权限 27 项、Android 16 arm64 4KB/16KB 页与独立 Termux 共存等已勾选，见第 7–20 行），但实体手机和平板用户态手工冒烟、正式签名与公开更新发现等在该清单第 21–23 行仍未勾选，事实表述不应夸大成「所有机型已实测通过」。
4. **底部面板适用范围：** `u7` 的「底部面板」由 `Modal mobileSheet` 实现，但 `MOBILE_SHEET_QUERY` 只在粗指针触控且宽度不超过 600px 或高度不超过 480px 时激活；宽平板或桌面式指针环境打开的是普通模态对话框。若画面在平板上展示随问/旁问/目标，弹层外观应与平板形态一致，不要画成手机底部抽屉。
5. **后台保活非无限承诺：** 通知权限只影响通知显示；`keepAwake`（保持后台唤醒）默认关闭，长编译建议手动开启并关闭电池优化。即使全部打开，README 第 111–113 行明确说内存紧张仍可能结束后台进程，未跑完命令和模型请求不会自动重发。开发页点「重试」只恢复 Web 显示，不保证整个 Android 进程已被系统杀掉后任务还能原地续跑。
6. **PRoot 与 Fedora 表述边界：** Fedora 45 是运行在 PRoot 中的 Linux 用户态（基础来自 Minimal OCI 容器镜像），共享 Android 内核；`USER=root` 是模拟身份，不能用来论证「获得真机 root」「能跑 Docker」「完整 systemd」或「能隔离不可信程序」（README 第 190 行特别提醒不要用它隔离不可信程序）。
7. **并发工作区漂移：** DSHU 工作区在另一会话持续推进中，`PanelDeck.kt`、`Development.kt`、`InAppBrowser.kt`、`FilesPanel.kt`、`base.css` 等文件之后仍可能变动。成片实现前若引用具体阈值或复制新截图，建议按本表路径重新核对一次；`research/lab/` 三个 Python 脚本都可直接重跑更新回显。

## 取证中发现、没有进入成片的事实

- **APK 包内结构极集中：** 五个离线载荷占包体 97.7076%，其中仅离线 RPM `packages.zip` 一项就占 67.6347%（540,072,226 字节），比 Fedora 基础 OCI 镜像（6.7874%）大得多——大部分体积来自预打包开发工具链 RPM，而不是 Fedora 最小根文件系统本身。`system_image.py:271-272` 特意在 dnf 解包前先删掉临时 `packages.zip` 以降低峰值磁盘占用。
- **内置 Nim 2.4.4 独立打包：** 除了 `fedora.lock` 中的 RPM，Nim `2.4.4` 以官方二进制 tar.xz 单独进 APK（`fedora.py:20-21,66-70`），首启解到 `/usr/local/nim` 并软链 6 个工具（`system_image.py:236-253`），之后临时归档也会被删除。
- **文件页两个细节限制：** 文本/代码编辑只完整读不超过 2 MiB 的 UTF-8 文本，超过则显示前 512 字节十六进制摘要（`Document.kt:12-13,74-80`）；`~/.dsh-uncensored` 与 `~/work` 本身禁止在文件页删除或移动（`FileStore.kt:36-41,96`），而个人备份还会排除网页登录状态（`README.zh.md:126`）。
- **更新与签名现实：** 本地 `app-candidate.apk` 用调试证书签名，若与正式 release 证书不同，不能直接覆盖安装，必须先导出个人备份（`README.zh.md:135,156`）；个人备份恢复码每次随机生成且格式带分组连字符（`HomeArchive.kt:40-44,51-57`），丢失后没有后门解开。
- **Android 应用许可边界明确：** `apps/android/NOTICES.md:3` 说明合并后的 Android 应用以 `GPL-3.0-only` 分发、DSHU 其余部分保留 `GPL-3.0-or-later`；Termux 终端组件本身也是 `GPL-3.0-only`（第 7 行）。本片旁白不涉及许可号，画面或简介若标注 Android 安装包许可可写 `GPL-3.0-only`。

## 复核

- 复核日期与范围（2026-12-30）：对 `script.js` 全部 96 个非静音句号逐节核对本表覆盖；对 `research/lab/out_01_apk_payloads.txt` 与 `src/media/payloads.json` 核对 APK 字节数 `798,513,900`、SHA-256 `c244d7a8befb0f34ff28a847725fb3a21693345ef069eb890e780d51ebe31f82` 及五个载荷 MiB 与占比一致（画面 `data_local.js` 由该文件数据写入）。
- 行号与版本复核：取证时对 37 个关键源码行锚点复查未移位；DSHU 仓 HEAD `60d34982652a8b31b15b7a77c2331136bf5af01b` 与版本 `2026.12.30.0`、DSH `0.4.0-rc.2`、Community `v1.9.9` 已写入 `out_03_repo_and_release_meta.txt`。实时 `gh release view` 复核公开最新正式版仍为 `v2026.12.25.0`（0 个 APK 资产），本片按策划者「随正式版发布」口径写 `2026.12.30.0`，发布前若版号变化须同步改稿再审。
- 画面事实抽查：通看全片每 4 秒共 75 帧总览图（本机 `shots/sheets/zh-every_01..07.jpg`）与修补前后截图；核对 APK 图例标明 MiB 单位、3 GB 标为存储空间、受限四项与模拟 root 标签、中文/命令模式与 WebView 分流和 FACTS 一致；初轮发现的虚构 APK 文件名标题已改为产品名 `DSHU for Android`。
- 未做项：CPU/IO 跑分倍数未实测也未上屏；官方 README 的 2–5 分钟与 3 GB 属官方文档口径未在真机重新计时；正式 MP4 渲染后的逐句 `look.js` 对照留待正式片阶段再做一轮。

## 随正式版更新（2026-12-31 · Claude Opus 5.6）

以下各项替代上文同名条目；没有列出的条目仍按上文。基线为 DSHU 提交 `2bb4915a9`，`product.json` 的 `version` 为 `2026.12.31.0`，`upstreamVersion` 为 `0.4.0-rc.2`，`purge.tag` 为 `v1.9.11`。

| 涉及句子 | 现在的事实 | 依据 |
|---|---|---|
| o2 | 版本号为 2026.12.31.0。写下本条时尚未建标签，公开的最新正式版仍是 v2026.12.25.0，片子与正式版一起发布 | `product.json:3`；`gh release list` |
| f3 | PRoot 不再直接使用 Termux 的二进制包：从 `termux/proot` 的 `v5.1.107.107` 标签源码加补丁自行编译。补丁把硬链接内容按主目录和 Fedora 系统分开存放，并保留挂载点目录。`proot-distro 5.12.0` 仍取自 Termux 软件源 | `apps/android/runtime/proot.py:1-28`；`apps/android/runtime/proot-volumes.patch`；`apps/android/runtime/termux.lock:128` |
| p1、p2 | 随包版本：Node.js 24.22.3、Python 3.15.3、GCC 16.2.1、Rust 1.100.1、Go 1.27.5、Zig 0.16.0、Nim 2.4.4、Ruby 4.0.10、CMake 4.3.0、Neovim 0.13.0、SQLite 3.54.1、Valkey 9.1.5 | `apps/android/runtime/fedora.lock` |
| p4 | 候选安装包 809,503,229 字节，合 772.0 MiB（十进制 809.5 MB）。「七百多兆」按 MiB 成立，画面标注 `772 MiB`。SHA-256 `09ae6230cbec1a6791cf96ca7e6e8a2c7686751b5da42695ffad14de998b446e` | 本地文件实测。正式签名包重签后大小会有几 KB 的出入 |
| p4 构成 | `packages.zip` 549,082,880（523.6 MiB）；`host.zip` 115,312,308（110.0 MiB）；`fedora.oci.tar.xz` 54,198,196（51.7 MiB）；`usr.zip` 46,278,452（44.1 MiB）；`nim.tar.xz` 26,291,948（25.1 MiB）；其余约 17.5 MiB。画面上的「其余 87」是后三项之和 | 读取安装包的 ZIP 目录 |
| p5 | 模拟器装好后，系统「存储」页显示应用占用 3.63 GB，含安装包本身。旁白的 3 GB 是官方文档建议的预留空间 | 模拟器实测；`apps/android/README.zh.md:30` |
| u1–u5、l7–l10 | 横屏且高度小于 480 dp 用紧凑横屏布局；宽度不小于 840 dp 用平板布局 | `MainActivity.kt:306`；`PanelDeck.kt:35` |

- **画面来源：** r4 的界面录像和静图录自 Android 16 arm64 模拟器上的 DSHU 2026.12.31.0 候选包，不是实体机。机身是 three.js 画的示意模型，不对应具体机型。首次启动的录像按片长加速。

## 补充事实 · 2026-12-31（r9）

| 说法 | 依据 |
|---|---|
| 文件浏览器的目录导航、排序和选择逻辑改自 Material Files（Hai Zhang 与贡献者，GPL-3.0-or-later），部分图标路径保留原文件头 | DSHU 仓库 `apps/android/NOTICES.md` 的 Material Files 条目 |
| 代码编辑使用未修改的 Sora Editor 0.23.6（Rosemoe 与贡献者，LGPL-2.1-or-later） | `apps/android/NOTICES.md` 的 Sora editor 条目与第 23 行 |
| PRoot 和终端控件来自 Termux 项目，PRoot 由 DSHU 自行构建 | `apps/android/README.zh.md:65`；`apps/android/NOTICES.md:25` |
| 首次启动需要 3 GB 可用空间，安装包本身另占约 772 MiB | `SystemImages.kt:108` 要求 3072 MiB 可用；README 因此写「至少 5 GB」 |
