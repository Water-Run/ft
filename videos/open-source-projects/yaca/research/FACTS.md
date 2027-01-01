# 事实出处

取证日期 2026-12-22。对象：yaca 1.0（正式版未发布），仓库 <https://github.com/Water-Run/yaca>，提交 `470a14b`。实验脚本与回显在 `research/lab/`。

## 环境与版本

| 项 | 版本 | 说明 |
|---|---|---|
| 实机 | Windows Server 2008 SP2 x64（6.0.6003），AMD FX-6100，8 GB 内存 | 自带 PowerShell 1.0。注册表里已手动开启 TLS 1.1 与 1.2，比出厂状态好 |
| 窗口实录与计时所用程序 | `yaca.exe` 6,787,072 字节，SHA-256 `d930cac0…da60`（提交 `345582d`） | 正式片须换成发布版重录 |
| 整屏实录所用程序 | `yaca.exe` 6,824,448 字节，SHA-256 `bf280c82…4594` | 2026-12-23 录，1366 × 768；正式片须换成发布版重录 |
| 当前候选 | 6,799,360 字节，SHA-256 `39ec4b84…ad12` | 来自 yaca 仓库 `.develope-docs/STATUS.md`，未另行构建 |
| 对话内容 | 样片中的模型答复来自本机回环服务 | 不是真实模型的输出 |

## 对象与解释路径

市面上的智能体随运行时抬高了系统门槛，老 Windows 上只能手动操作（E1–E4）。yaca 把运行所需的东西都放进一个 32 位 exe：Lua 解释器、TLS、根证书、界面（E5–E8）。以一份备份日志走完一次任务：拖入目录、提问、模型调用读取工具、答复（E9）。命令行弱的系统上改用内置 Lua（E11）。

未弄清的环节：Windows 2000、XP、Win7 上的实机表现；真实 DeepSeek 模型在 2008 上的一次完整任务。

## 逐章

| 编号 · 句号 | 陈述 | 出处与定位 | 独立印证 | 范围与截至日期 | 状态 |
|---|---|---|---|---|---|
| E1 · o3、o3b | 多数智能体要 Windows 10 以上，不少要 1809 | [Claude Code 安装页](https://code.claude.com/docs/en/setup)「Windows 10 1809+」；[Codex Windows 页](https://developers.openai.com/codex/windows)「In practice, Windows 10 version 1809 or newer is required」，原因是 ConPTY | [Bun 安装页](https://bun.com/docs/installation) 要求 1809，OpenCode 与 MiMo Code 的仓库用 Bun 构建；[Cursor](https://cursor.com/docs/get-started/quickstart)「Windows 10 and later」；[Electron](https://github.com/electron/electron)、[Rust 1.78 起](https://blog.rust-lang.org/2024/02/26/Windows-7/)、[Go 1.21 起](https://go.dev/wiki/MinimumRequirements)、[Node 22](https://github.com/nodejs/node/blob/v22.x/BUILDING.md) 均以 Windows 10 为基线（Node 22 的 8.1 为实验性） | 2026-12-22。明写 1809 的只有 Claude Code、Codex 与 Bun 系 | 已核。图标墙上 27 家未逐家核对，成片前补齐或减少 |
| E1a · o4、o5 画面 | Codex 在 Server 2008 SP2 上启动失败，退出码 -1073741511（`0xC0000139`，找不到入口点）；它从 `kernel32.dll` 引用的函数里有 10 个这台机器没有，其中 `ResizePseudoConsole` 自 Windows 10 1809 起才有 | `06_codex_on_2008.py`、`out_06_codex_on_2008.txt`；录像 `src/media/desk-codex.png`；2026-12-31 又录到系统的「无法找到入口」对话框 `src/media/codexbox.png`，报的是 `FindPackagesByPackageFamily`，同在这 10 个之内 | [微软文档](https://learn.microsoft.com/en-us/windows/console/resizepseudoconsole)：最低 Windows 10 1809 | 所测 `codex.exe` 354,558,768 字节，SHA-256 `6f267830…6d36`。没有测 Claude Code 等其他几家 | 已核 |
| E1b · o3b 画面 | 1809 即 Windows 10 2018 年 10 月更新 | 同上，页面写作「October 2018 Update」 | — | — | 已核 |
| E2 · o5b | 国内 Win7 占比 4.05% | [StatCounter 中国区桌面 Windows 版本](https://gs.statcounter.com/os-version-market-share/windows/desktop/china) 2026 年 11 月：Win11 59%，Win10 36.41%，Win7 4.05%，XP 0.34% | 全球同期 Win7 仅 0.42%，「极大」只能按国内、相对地说 | 按网页访问量计，不含不上网的机器 | 已核 |
| E3 · o5c | Vista、XP 的 HTTPS 不全 | [微软 Schannel 协议表](https://learn.microsoft.com/en-us/windows/win32/secauthn/protocols-in-tls-ssl--schannel-ssp-)：Vista 只到 TLS 1.0；[微软存档博文](https://learn.microsoft.com/en-us/archive/blogs/kaushal/support-for-ssltls-protocols-on-windows)：XP 只到 TLS 1.0 | `out_04_system_https.txt`：2008 的系统 HTTPS 打不开 lua.org，报 `0x80072F8F`，但能连 DeepSeek。这台机器的注册表已开启 TLS 1.2 | 不能说「老系统连不上 DeepSeek」 | 已核 |
| E4 · t1b | Server 2008 与 Vista 同代 | [微软版本表](https://learn.microsoft.com/en-us/windows/win32/sysinfo/operating-system-version)：同为 6.0 | — | — | 已核 |
| E5 · w2 | Yet Another 是 30 年前就有的命名方式 | [Yacc 论文](https://www.cs.utexas.edu/users/novak/yaccpaper.htm)，1975 年 | [Yet another 条目](https://en.wikipedia.org/wiki/Yet_another) 列出多例；[YAML 1.0 草案](https://yaml.org/spec/history/2001-05-26.html)，2001-05-26，全名 Yet Another Markup Language | 实际有 50 年，「30 年前」作约数沿用策划者原话 | 已核 |
| E6 · w3、s12 | 单个 exe，6.8 MB | yaca `README-zh.rst` 体积栏；`STATUS.md` 6,799,360 字节 | 本次所用程序 6,787,072 字节 | 正式版发布后复核 | 已核 |
| E7 · w5、w5b | 自带 TLS 与根证书 | `README-zh.rst` 第 1 章；`ARCHITECTURE.md`：Mbed TLS 3.6.7、Mozilla CA | `out_05_yaca_https.txt`：同一台 2008 上，yaca 访问 lua.org 得 200，访问 DeepSeek 得 401（未带密钥，156 ms），说明握手与证书校验通过 | 访问 github.com 20 秒超时，原因未查 | 已核 |
| E8 · w6–w6d | 时钟不准时证书检查不过 | `README-zh.rst` 第 2.1 节 | — | — | 已核（项目文档） |
| E9 · t2–t6b | 读取 `backup.log`，第 2 行访问被拒，一秒后停止 | `01_record_sample.lua`、`out_01_record_sample.txt`；`README-zh.rst` 第 4 章 | 样片画面 | 样片答复为预置文本 | 流程已核；真实模型待实录 |
| E10 · t8–t12 | 四种权限模式 | `README-zh.rst` 第 1、5.1 节 | — | — | 已核 |
| E11 · l2–l7 | Win7 自带 PowerShell 2.0，XP 通常没有；内置 Lua 及扩展库 | yaca `src/yaca/ui/advanced.lua` 的 `legacy` 主题；`README-zh.rst` 第 6.3 节 | `ARCHITECTURE.md` 扩展库清单 | — | 已核 |
| E12 · l3 | CMD 快 40 年 | [cmd.exe 条目](https://en.wikipedia.org/wiki/Cmd.exe)：1987 年 12 月随 OS/2 发布 | Windows NT 版始于 1993 年 | 满 39 年，说「快 40 年」 | 已核，单一来源 |
| E13 · c1–c4b | C 与 Lua 分层，LuaInstaller 打包 | `ARCHITECTURE.md`「分层」；`README-zh.rst` 第 12 章 | LuaInstaller 与 yaca 同一作者（<https://github.com/Water-Run/luainstaller>）。源码：`native/` C 约 2.0 万行，`src/` Lua 约 3.3 万行 | — | 已核 |
| E14 · c5–c6d | 不用 Electron；窗口、菜单、编辑框和列表框用系统的，按钮、标签、图标等用 GDI 画；标志整帧一次写入 | `ARCHITECTURE.md` 的 `native/ui.c` 行；`STATUS.md`「修复 Logo 跟随鼠标时闪烁」 | `native/ui.c`、`native/mark.c` 源码。[Electron 官网](https://www.electronjs.org/docs/latest/)：把 Chromium 和 Node.js 嵌进程序 | 不能说「整个界面都是自绘」 | 已核 |
| E15 · c8、c8b | 再次打开不到 0.2 秒可输入 | `out_02_startup.txt`：首次 296 ms，之后 187 ms、187 ms | `STATUS.md`：另一轮同机两次各 187 ms。CPU 发布于 [2011-10-12](https://www.techpowerup.com/cpudb/827/fx-6100) | 有 500 份历史时为 187、234 ms | 已核 |
| E16 · c9 | 刚打开占内存约 15 MB | `out_03_idle.txt`：工作集 15,456 K | 计时那次采到 15,420 K | 空闲新窗口，任务管理器口径 | 已核。采样后测试宿主清理目录失败，退出码 1，不影响采样 |
| E17 · s4–s8b | Markdown、查看器、解压、Git 查看、随问 | `README-zh.rst` 第 4.3、6.4–6.6、7.5 节 | 该仓库 `docs/images`、`docs/screens` 实机截图 | Claude Code 有 `/btw`，沿用 DSHU 一片的核对 | 已核 |
| E18 · s9–s11 | 内置离线手册，F1 打开，有配图 | `README-zh.rst` 第 11 章 | `STATUS.md`：两种语言各 13 章与 19 个进阶主题，40 幅配图解码成功 | — | 已核 |
| E19 · s13–s16 | 没有引入子代理，没有沙盒，因为多用于运维 | `README-zh.rst` 第 1 章 | 提交 `592ac54`：子代理曾经实现，2026-12-21 移除，所以不说「没做」，说「没引入」 | — | 已核 |
| E20 · u2–u5b | 随 U 盘携带，盘符变化仍能找到对话，密码加密可换机 | `README-zh.rst` 第 3.2、9.1、9.2 节 | `STATUS.md`：盘符专项 22 组通过 | 用 SUBST 模拟，没有实拔 U 盘 | 已核（项目记录） |
| E21 · u7、u7b | DeepSeek V4.1 Flash 1214 可用 | [DeepSeek 更新日志](https://api-docs.deepseek.com/updates/) 2026-12-14：调用名仍为 `deepseek-flash`；yaca 预设用的就是它 | E7 的连通性 | **待核实**：还没有在 2008 上用真实密钥跑过 | 待实录 |
| E22 · u8–u9b | 设计兼容到 Windows 2000，实机只验证到 2008 | `README-zh.rst` 第 1、2.1 节；`STATUS.md`「未作 Windows 2000 实机验收」 | 内置手册 `legacy` 主题同样写明 | 「插上 Win2000 就能用」目前没有依据 | 已核 |
| E23 · f1–f3 | GPL-3.0，删掉 exe 即卸载 | `LICENSE`；`README-zh.rst` 第 9.2 节 | GitHub 上仓库公开，截至 2026-12-22 没有正式 Release | 发片前须先有可下载的版本 | 已核 |

## 供重写文稿补充的事实（2026-12-23）

第 1 稿没有用到。写进新稿后再对应到句号。

| 编号 | 陈述 | 出处与定位 | 范围与截至日期 | 状态 |
|---|---|---|---|---|
| E24 | 同一台 2008 上试的 `codex.exe` 是 354,558,768 字节，约为 yaca（6,799,360 字节）的 52 倍 | `out_06_codex_on_2008.txt`；`STATUS.md` | 只比单个程序文件的大小，两者功能范围不同 | 已核 |
| E25 | 各系统的发布与停止支持：Windows 2000 于 2000-02-17 上市，2010-07-13 停止支持；XP 于 2001-10-25 上市，2014-04-08 停止支持；Vista 2007 年，2017-04-11；Win7 2009-10-22，2020-01-14；Server 2008 2008 年，2020-01-14；Win10 1809 于 2018-11-13，家庭版与专业版 2020-11-10；Win10 2025-10-14 | 微软新闻稿：[Windows 2000](https://news.microsoft.com/source/2000/02/17/windows-2000-the-next-generation-of-pc-computing-available-worldwide-today/)、[XP](https://news.microsoft.com/source/2001/10/25/windows-xp-is-here/)；[Windows 2000 停止支持](https://learn.microsoft.com/en-us/archive/blogs/uspartner_ts2team/windows-2000-support-ends-on-july-13-2010)；微软生命周期页：[XP](https://learn.microsoft.com/en-us/lifecycle/products/windows-xp)、[Vista](https://learn.microsoft.com/en-us/lifecycle/products/windows-vista)、[Win7](https://learn.microsoft.com/en-us/lifecycle/products/windows-7)、[Server 2008](https://learn.microsoft.com/en-us/lifecycle/products/windows-server-2008)、[Win10](https://learn.microsoft.com/en-us/lifecycle/products/windows-10-home-and-pro) | 按太平洋时间换算；付费延长支持不计（Win7 到 2023 年，Server 2008 在 Azure 上到 2024 年） | 已核 |
| E26 | 指令集下限 i686，即 1995 年的 Pentium Pro；成品 540,965 条指令经静态检查，没有超出 | `README-zh.rst` 第 2.1 节；`STATUS.md`；[Pentium Pro 条目](https://en.wikipedia.org/wiki/Pentium_Pro) 1995-11-01 | 静态检查与分支模拟，没有在那一代 CPU 上运行 | 已核 |
| E27 | 静态导入的 529 个系统函数都在 Windows 2000 的核对清单里 | `STATUS.md`；`tools/nt5-imports.txt` | 只证明装载时找得到函数，不等于在 Windows 2000 上运行过 | 已核（项目记录） |
| E28 | 真实模型：2026-12-10 的构建在 2008 上用本地 Qwen 完成写入确认、回读和两轮对话；2026-12-15 的构建在 2008 上用两家模型，首次通过 11/11 与 8/13；2026-12-13 的构建在 Windows 11 上用 `deepseek-flash` 完成诊断、改码和压缩等任务 | `STATUS.md` 对应日期各节；`ACCEPTANCE-20261213.md`「真实模型实测」 | 都是旧构建，且早于 1214 或未记模型名。当前候选没有跑过真实模型 | 已核（项目记录） |
| E29 | 仓库建于 2026-06-06；现有提交从 2026-12-09 的重写开始，到 12-22 共 149 个。C 19,972 行，Lua 32,833 行，另有测试 Lua 16,629 行 | `git log`、`wc -l`，提交 `470a14b`；GitHub 仓库信息 | 含注释与空行，不含第三方代码 | 已核 |
| E30 | 12-13 的候选版 13.4 MB，降到 6.8 MB：关闭 C 的异常展开表、压缩 Lua 引导脚本、插图改为 256 色；后来又移除子代理、SSH、RDP | `STATUS.md` 2026-12-13、2026-12-21 两节；提交 `592ac54` | — | 已核 |
| E31 | 12 个服务商预设加自定义，支持 OpenAI Chat Completions 与 Anthropic Messages 两种协议；模型可用的工具 12 个；Lua 扩展库 27 个；五种提示词风格 | `src/yaca/providers/catalog.lua`、`agent/tools.lua`、`agent/scriptlib.lua`；`README-zh.rst` 第 5.5 节 | 提交 `470a14b` | 已核 |
| E32 | 没有内置 SSH。曾经有 SSH 与 RDP 工具，2026-12-21 移除 | 提交 `592ac54` 说明 | 「打通 SSH 连接」是让智能体用系统命令去配置 | 已核 |
| E33 | 最近一轮完整回归在 Server 2008 上 34/34 通过，单元测试 159/159 | `STATUS.md` 2026-12-22 | 候选版 6,799,360 字节 | 已核（项目记录） |
| E35 | 多家模型厂商有自己的智能体，技术栈集中在 TypeScript（Node 或 Bun）与 Rust：Gemini CLI、Qwen Code、Cline、MiMo Code 以 TypeScript 为主；Codex 97% 为 Rust；OpenCode 为 Rust 45%、TypeScript 31% | GitHub 仓库语言统计与 `package.json`：[gemini-cli](https://github.com/google-gemini/gemini-cli)、[qwen-code](https://github.com/QwenLM/qwen-code)、[cline](https://github.com/cline/cline)、[MiMo-Code](https://github.com/XiaomiMiMo/MiMo-Code)、[codex](https://github.com/openai/codex)、[opencode](https://github.com/anomalyco/opencode) | 2026-12-23 查；没有核闭源的几家 | 已核 |
| E36 | 欧洲工业企业里，六成说老旧 Windows 至少占生产环境的一半；全部 Windows 设备中 18.7% 的系统已停止支持 | [TXOne 2026-05-14](https://www.txone.com/resources/blog/legacy-ot-dilemma-2026-update/)；[Lansweeper](https://www.lansweeper.com/blog/insights/windows-10-holdouts-carry-three-times-the-risk-of-windows-11/) | 两家都卖相关产品；「老旧」和「停止支持」都包含 Win10。没有找到国内 toB、toG 的统计 | 已核，不能用来证明国内保有量 |
| E37 | Server 2008 是 6.0，与 Vista 同代；2008 R2 是 6.1，与 Win7 同代 | 同 E4 的微软版本表 | 实拍的这台是 6.0.6003 | 已核 |
| E38 | Claude Code 的系统要求：Windows 10 1809 或 Server 2019 以上，4 GB 以上内存，x64 或 ARM64 | [安装页](https://code.claude.com/docs/en/setup) | 2026-12-23 查 | 已核 |
| E39 | Windows 自带的 OpenSSH 从 Windows 10 1809 与 Server 2019 起提供 | [微软 OpenSSH 概述](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh-overview) | 指系统可选功能。更老的系统可以另装第三方的 SSH 服务 | 已核 |
| E40 | Claude 桌面端的 SSH 远程会在对面主机上运行 Claude Code 引擎，对面同样要满足系统要求 | [远程会话说明](https://claude.com/docs/third-party/claude-desktop/ssh-remote-sessions.md)、[主机要求](https://claude.com/docs/third-party/claude-desktop/ssh-hosts.md) | 只核了 Claude 一家。「给老设备打通 SSH 是主流建议」没有出处，是策划者的判断 | 已核 |
| E41 | 华硕 K0X 就是 VivoTab Smart ME400C：2012 年 11 月发布，Atom Z2760，2 GB 内存，64 GB 存储，32 位 Windows 8；机身 262.5 × 171 mm，屏幕 10.1 寸 | 型号对应：[VivoTab Smart 手册第 14 页](https://www.manualsdir.com/manuals/296105/asus-vivotab-smart.html?page=14) 写明 IC ID 为 3568A-K0X；配置：[Notebookcheck 评测](https://www.notebookcheck.net/Review-Asus-VivoTab-Smart-ME400C-Tablet.88200.0.html) | 指这个型号的出厂配置。策划者的那台 2026-12 到手，已装 yaca `c55c9691` 并运行过（yaca 仓库 `STATUS.md`） | 型号已核；实机待测 |
| E42 | Z2760 顺序执行，没有指令重排；GPU 是 PowerVR SGX545，8.5 GFLOPS；iPhone 4s 是双核 SGX543，12.8 GFLOPS，前者约为后者的三分之二 | [Bonnell 微架构](https://en.wikipedia.org/wiki/Bonnell_%28microarchitecture%29)、[PowerVR](https://en.wikipedia.org/wiki/PowerVR) 芯片表 | 纸面算力。型号不同，不能说「同款」 | 已核 |
| E43 | 用这类芯片的电脑最高只能升到 Windows 10 1607（周年更新），之后还有 1703、1709、1803 才到 1809 | [PCWorld，2017-07-20](https://www.pcworld.com/article/407105/windows-10-is-no-longer-supported-on-this-pc-error-clover-trail-atom.html) 引微软答复 | — | 已核 |
| E44 | yaca 只静态链接十个系统 DLL，绘图用 GDI，没有用 Direct3D；标志动画只刷新图标区域，标签隐藏时暂停 | `tools/nt5-imports.txt`、`native/*.c`；`ARCHITECTURE.md`「窗口与交互」与 `ui/motion.lua` 行 | — | 已核 |
| E45 | Pentium Pro（1995 年）支持乱序执行，是 yaca 的处理器下限 | [Pentium Pro 条目](https://en.wikipedia.org/wiki/Pentium_Pro)；E26 | 没有在那一代 CPU 上运行过 | 已核 |
| E46 | Codex 的 Windows 文档写明：在 Windows 10 上「实际使用时需要 Windows 10 版本 1809 或更高版本」，因为依赖 ConPTY 等现代控制台功能 | [Codex 文档，Windows 沙盒](https://learn.chatgpt.com/zh-Hans/docs/windows/windows-sandbox) | 2026-12-23 截图存 `src/media/web/codex.png`；中文页标注由 AI 翻译 | 已核 |
| E47 | 实拍的 2008：版本 6.0，内部版本 6003，Service Pack 2，Enterprise（无 Hyper-V） | `src/media/winver.png`，`research/lab/07_system_windows.py` | 系统自己的「关于 Windows」窗口 | 已核 |
| E48 | 整屏实录里双击的 `yaca.exe` 为 6,824,448 字节，按 1.44 MB 软盘（1,474,560 字节）算是 4.63 张 | win11 上 yaca 仓库 2026-12-23 10:08 的构建，SHA-256 `bf280c82…4594`；`research/lab/08_record_desktop.py` | 体积随构建变化，正式片换成发布版重录重算 | 已核 |
| E49 | 开场墙上四十个名字都是在售或开源的编程智能体，或带智能体的开发工具 | 2026-12-23 逐个看过官网或官方仓库的说明：Antigravity、Devin、Amp、Junie、Qoder、Zencoder、Command Code 看官网；Mistral Vibe、Grok Build、gptme、SWE-agent、Freebuff 等看 GitHub；CodeBuddy Code 看腾讯云文档；其余沿用 r1 的取证 | Kimi CLI 的仓库已归档，改名 Kimi Code；Windsurf 已并入 Devin，不列；DS Harness 是 DeepSeek Harness 的缩写 | 已核 |
| E50 | 2026-06-28，苏州地铁一处通道的屏幕停在 Windows 蓝屏上 | [照片与拍摄时间](https://commons.wikimedia.org/wiki/File:BSoD_at_Suzhou_Metro_Chale_TOD_Passageway_20260628.jpg) | 整屏英文说明是 Windows 8 与 Server 2012 之前的样式，见[蓝屏条目](https://en.wikipedia.org/wiki/Blue_screen_of_death)；具体版本不明 | 已核 |
| E51 | 2026 年还有公共设备在用老 Windows：葡萄牙 Granja 站的售票机背后是 Windows 2000；伦敦 Limehouse 站的信息屏是 XP 时代的系统 | The Register [2026-01-14](https://www.theregister.com/offbeat/2026/01/14/windows-2000-rusts-in-peace-by-the-sea/4191750)、[2026-06-13](https://www.theregister.com/offbeat/2026/06/13/xp-era-windows-spotted-haunting-londons-driverless-railway/5253651) | 后一例原文说也可能是 Server 2003。配图是读者投稿，没有可用的许可，只能引用事实，不能用照片 | 已核 |
| E52 | 上手：放在可写目录里双击即可，无需安装；点「连接模型」选服务商，协议和接口地址由预设填好，选型号、填 API Key、测试连接、保存。API Key 三种保存方式：Windows 保护（系统自带的 DPAPI，不另设密码，绑定本机账号）、密码加密（可随 U 盘换机，每次运行首次使用时输入密码）、明文 | yaca `README-zh.rst` 第 2.2、3.1、3.2 节 | 「GitHub Release 下载」须等正式版发布 | 已核（项目文档） |
| E53 | 程序是 32 位，x86 与 x64 的 Windows 都能用；多个标签的任务可以同时进行；深浅色按本机时间切换，与 Windows 是否支持深色模式无关 | yaca `README-zh.rst` 第 2.1、7.1、8.3 节 | — | 已核（项目文档） |
| E34 | DeepSeek V4.1 Flash 1214 于 2026-12-14 上线，调用名仍是 `deepseek-flash`，价格不变，上下文 1M | [更新日志](https://api-docs.deepseek.com/updates/)、[价格页](https://api-docs.deepseek.com/quick_start/pricing) | 2026-12-23 查 | 已核 |
| E54 | 2026-12-31 重测 E15、E16。对象是当前构建：7,180,800 字节，SHA-256 前八位 `c7c3d6f2`，合 7.2 MB（十进制；资源管理器按二进制显示 7,013 KB、6.84 MB）。再次打开到能输入：没有历史对话时 10 次为 187–234 毫秒，8 次不到 200，中位数 187；有 500 份历史时 187–234，中位数 203。空闲内存 15,464 K | `research/lab/11_measure.py`、`out_11_measure.txt` | 首次启动 249–297 毫秒 | 「不到 0.2 秒」指没有大量历史对话时的常见值 | 已核 |
| E55 | 开始录像里的统计：`month.log` 一个月 8 天共 12 次失败；`server.log` 三万行里 10 行 `ERROR`。两份日志是合成的，数是模型在 2008 上写 Lua 跑出来的，与样例生成时的数一致 | 录像 `src/media/month.png`、`big.png` | `research/lab/samples/` | 样例，不是真实故障 | 已核 |
| E56 | yaca 每次请求都告诉模型本机情况。2008 上实际发出的正文含：`System: Windows Server 2008 Service Pack 2 (6.0.6003), 64-bit Windows / yaca x86`、`Token: not elevated.`、`Windows PowerShell 1.0: Avoid …`、`The ANSI code page is 936 (GBK).`、`Legacy Windows: do not assume newer command switches …` | 2026-12-31 录像时在转发端存下的请求正文（不含密钥，未入库） | 画面上的 Lua 页照抄节选，`…` 处有省略 | — | 已核 |
| E57 | 普通权限的账号在 Yolo 下写 `C:\Windows` 仍被系统拒绝（`Permission denied`） | 录像 `src/media/yolo.png` | 同一脚本写工作目录成功 | 用内置 Lua 页演示，不经模型 | 已核 |
| E58 | 2008 自带的 PowerShell 是 1.0 | 录像 `src/media/desk-console.png`：`$host.version` 输出 `1 0 0 0` | — | — | 已核 |
| E59 | yaca 的随问、引导、停止、悬停按钮、审批、失败颜色、解压编码、Git 查看、手册 F1、21 种提示音，都在 2008 上逐项录到 | `research/lab/10_film.lua` 与各段录像 | — | — | 已核 |
| E60 · c139 | 任务进行中要在三秒内连按两次 Esc 才停止，第一次只在状态栏提示。**停止** 按钮仍是单击生效 | yaca 提交 `69c9c71`：`src/yaca/app.lua` 的 `on_menu`，`README-zh.rst` 第 7.1 节 | `test/recovery.lua`「Escape during a task」在 Server 2008 与 Windows 10 上通过 | 2027-01-01 起。之前的构建按一次就停，已有录像是旧行为 | 已核 |
| E61 · c123、c124 | 上下文、步骤、令牌、XML 大小等在标题右侧，分两行；标题下面是工作目录 | yaca 提交 `69c9c71`：`src/yaca/ui/window.lua`；`docs/images/zh/main.png` | 本片录像 `task`，圈注坐标也在标题右侧 | — | 已核 |
| E62 · c145 | 按钮名是「语法检查」 | yaca 提交 `69c9c71`：`src/yaca/i18n.lua` 的 `lua_check` | — | 提示文字是「只检查语法，不执行脚本」 | 已核 |
| E63 · d1 | 默认在程序旁的 `__yaca__` 保存数据；可在设置中改为本机用户目录或自定义文件夹。源码里没有写注册表的调用 | `README-zh.rst` 第 9.1 节；在 `native/` 里搜索 `RegSetValue`、`RegCreateKey` 没有结果 | Server 2008 桌面上的数据目录只有 `config.ini`、`CONTEXT`、`LOG`、`Archive` | 说的是程序自己。系统对话框等组件会自行留下记录 | 已核 |
| E64 · d2 | `config.ini` 是分节的文本，含连接、权限、语言、外观；从 **设置 > 打开配置文件** 打开后半小时内，保存的改动自动载入，格式有误时原设置继续有效 | `README-zh.rst` 第 8、9.1 节；`src/yaca/app.lua` 每两秒查看一次，共半小时 | — | 不从这个菜单打开时，不保证自动载入 | 已核 |
| E65 · d3、d4 | 每段对话一个 UTF-8 的 XML，按工作目录存放，例如 `C:\Logs` 在 `CONTEXT\C\Logs`；消息按序号排列，分用户、助手、工具三类 | `README-zh.rst` 第 9.1 节；`src/yaca/context.lua` | 2008 上实际为 `CONTEXT\C\Users\Administrator\*.xml` | 单个最大 32 MiB。数据与工作目录同在可移动磁盘时记为 `CONTEXT\~` | 已核 |
| E66 · d5 | `LOG` 下是 `.txt` 运行日志，默认每天一个；记录任务开始、停止等事件与错误号，不记对话正文、密钥和命令内容 | `README-zh.rst` 第 9.4 节；`src/yaca/log.lua` | 2008 上实际为 `LOG\2026-12-31.txt` | `.txt` 是日志，不是备份 | 已核 |
| E67 · d6 | 自动备份对话默认不开启，默认目录 `C:\YACABAK`；副本是 XML，与原件逐字节相同时显示「已同步」 | `README-zh.rst` 第 9.3 节 | yaca 的 `test/manual_backup.lua` 在 Server 2008 与 Windows 10 上通过 | 备份不含模型配置、日志和工作文件 | 已核 |
| E68 · c190 | 2027-01-01 重测：同一台 2008 上，yaca 7,204,352 字节（SHA-256 前八位 `c55c9691`）没有历史对话时再次打开 20 次，16 次为 234 毫秒，其余为 250（两次）、265 和 390。同日交替量 2026-12-31 的 7,182,336 字节版本，也多为 234 毫秒 | yaca 的 `test/startup.lua`，在管理员的登录会话里运行 | E54 在普通权限下测得 187–234 | 除去那一次 390，合起来是 187–265，所以改说「约 0.2 秒」。E15、E54 的「不到 0.2 秒」不再使用 | 已核 |
| E69 · c016 | Windows 8 的支持期是 2012-10-30 至 2016-01-12 | [微软生命周期](https://learn.microsoft.com/en-us/lifecycle/products/windows-8) | — | 说的是 8，不是 8.1 | 已核 |
| E70 · c165–c166 | 990 PRO 顺序读最高 7,450 MB/s；VivoTab Smart 拷 4.97 GB 混合文件用 4 分 48 秒 | [三星数据表](https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_990_PRO_Datasheet_Rev.1.0_10129514072296.pdf)、[Laptop Mag 评测](https://www.laptopmag.com/reviews/tablets/asus-vivotab-smart) | — | 平板是实测；「不到 1 秒」是按最高顺序读换算，不是实测，画面上写明「按最高速度算」 | 已核 |
| E71 · c167、c188 | 奔腾 III 1999 年上市，乱序执行；i386 1985、i486 1989、Pentium 1993、Pentium Pro 1995 | 维基百科各型号条目；E42、E45 | — | 「掰手腕」是玩笑，画面没有给出跑分 | 已核 |
| E72 · c170–c171 | Windows 10 各版本年月：1507 2015.7、1511 2015.11、1607 2016.8、1703 2017.4、1709 2017.10、1803 2018.4、1809 2018.10；Windows 10 2015-07、Windows 11 2021-10 发布；PowerShell 1.0 是 2006 年 | [微软版本信息](https://learn.microsoft.com/en-us/windows/release-health/release-information) 与生命周期页 | — | — | 已核 |
| E73 · c060–c061 | `codex.exe` 354,558,768 字节，`yaca.exe` 7,204,352 字节，相差 49.2 倍 | 两个文件的实际字节数 | yaca 为 `c55c9691` | 只比单个程序文件，功能范围不同，画面上写明 | 已核 |
| E74 · c182–c183 | C 约 25,800 行（`ui.c` 9,892、`net.c` 1,469、`proc.c` 938、`sound.c` 709、`mark.c` 252）；Lua 约 42,400 行（`ui` 15,546、`agent` 11,566、`providers` 1,646） | yaca 提交 `69c9c71`，逐文件数行 | — | 含注释与空行，不含第三方库 | 已核 |
| E75 · c175 | GitHub 不再接受 TLS 1.0、1.1 | [GitHub 公告](https://github.blog/news-insights/company-news/weak-cryptographic-standards-removed/) | — | 画面用 IE 的「无法显示此页」代表这一类失败，是示意 | 已核 |

## 取证中发现、没有进入成片的事实

- 体积从 2026-12-13 候选版的 13,371,392 字节降到现在的约 6.8 MB。
- 21 种提示音由程序合成，不带音频文件。
- 停止正在运行的命令，在 2008 上 281 至 328 毫秒出现停止提示（`STATUS.md`）。

## 复核

预览 r1（2026-12-22）：画面上的数字与 E 编号对过，没有新增未登记的数。成片阶段还要复核三件事：

- E21：用真实模型在 2008 上完成一次任务。2026-12-31 已用 Mac Studio 上的 Qwen3.8-Flash-Next 做过（备份诊断、日志统计、随问）；DeepSeek 仍没有用真实密钥跑过。
- E6、E15、E16：体积、启动时间与内存，换成正式版后重测。当前构建的数见 E54。
- 样例数据：`month.log` 与 `fail.csv` 是为拍摄造的，8 天里共 12 次失败，不是真实故障。
