# 事实出处

取证日期 2026-12-22。对象：yaca 1.0（正式版未发布），仓库 <https://github.com/Water-Run/yaca>，提交 `470a14b`。实验脚本与回显在 `research/lab/`。

## 环境与版本

| 项 | 版本 | 说明 |
|---|---|---|
| 实机 | Windows Server 2008 SP2 x64（6.0.6003），AMD FX-6100，8 GB 内存 | 自带 PowerShell 1.0。注册表里已手动开启 TLS 1.1 与 1.2，比出厂状态好 |
| 实录与计时所用程序 | `yaca.exe` 6,787,072 字节，SHA-256 `d930cac0…da60`（提交 `345582d`） | 正式片须换成发布版重录 |
| 当前候选 | 6,799,360 字节，SHA-256 `39ec4b84…ad12` | 来自 yaca 仓库 `.develope-docs/STATUS.md`，未另行构建 |
| 对话内容 | 样片中的模型答复来自本机回环服务 | 不是真实模型的输出 |

## 对象与解释路径

市面上的智能体随运行时抬高了系统门槛，老 Windows 上只能手动操作（E1–E4）。yaca 把运行所需的东西都放进一个 32 位 exe：Lua 解释器、TLS、根证书、界面（E5–E8）。以一份备份日志走完一次任务：拖入目录、提问、模型调用读取工具、答复（E9）。命令行弱的系统上改用内置 Lua（E11）。

未弄清的环节：Windows 2000、XP、Win7 上的实机表现；真实 DeepSeek 模型在 2008 上的一次完整任务。

## 逐章

| 编号 · 句号 | 陈述 | 出处与定位 | 独立印证 | 范围与截至日期 | 状态 |
|---|---|---|---|---|---|
| E1 · o3、o3b | 多数智能体要 Windows 10 以上，不少要 1809 | [Claude Code 安装页](https://code.claude.com/docs/en/setup)「Windows 10 1809+」；[Codex Windows 页](https://developers.openai.com/codex/windows)「In practice, Windows 10 version 1809 or newer is required」，原因是 ConPTY | [Bun 安装页](https://bun.com/docs/installation) 要求 1809，OpenCode 与 MiMo Code 的仓库用 Bun 构建；[Cursor](https://cursor.com/docs/get-started/quickstart)「Windows 10 and later」；[Electron](https://github.com/electron/electron)、[Rust 1.78 起](https://blog.rust-lang.org/2024/02/26/Windows-7/)、[Go 1.21 起](https://go.dev/wiki/MinimumRequirements)、[Node 22](https://github.com/nodejs/node/blob/v22.x/BUILDING.md) 均以 Windows 10 为基线（Node 22 的 8.1 为实验性） | 2026-12-22。明写 1809 的只有 Claude Code、Codex 与 Bun 系 | 已核。图标墙上 27 家未逐家核对，成片前补齐或减少 |
| E1a · o4、o5 画面 | Codex 在 Server 2008 SP2 上启动失败，退出码 -1073741511（`0xC0000139`，找不到入口点）；它从 `kernel32.dll` 引用的函数里有 10 个这台机器没有，其中 `ResizePseudoConsole` 自 Windows 10 1809 起才有 | `06_codex_on_2008.py`、`out_06_codex_on_2008.txt`；录像 `src/media/agents.png` | [微软文档](https://learn.microsoft.com/en-us/windows/console/resizepseudoconsole)：最低 Windows 10 1809 | 所测 `codex.exe` 354,558,768 字节，SHA-256 `6f267830…6d36`。没有测 Claude Code 等其他几家 | 已核 |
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

## 取证中发现、没有进入成片的事实

- 体积从 2026-12-13 候选版的 13,371,392 字节降到现在的约 6.8 MB。
- 21 种提示音由程序合成，不带音频文件。
- 停止正在运行的命令，在 2008 上 281 至 328 毫秒出现停止提示（`STATUS.md`）。

## 复核

预览 r1（2026-12-22）：画面上的数字与 E 编号对过，没有新增未登记的数。成片阶段还要复核三件事：

- E21：用真实模型在 2008 上完成一次任务。
- E6、E15、E16：体积、启动时间与内存，换成正式版后重测。
- 样例数据：`month.log` 与 `fail.csv` 是为拍摄造的，8 天里共 12 次失败，不是真实故障。
