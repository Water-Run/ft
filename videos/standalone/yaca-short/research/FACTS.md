# 事实出处

取证日期 2026-12-22 至 2027-01-02。对象：yaca（Yet Another Coding Agent），仓库 <https://github.com/Water-Run/yaca>，提交 `470a14b` 与 `69c9c71`。本片是同一部 12 分钟横屏片（`videos/open-source-projects/yaca/`）的竖屏短版，事实沿用那一部已核的出处；本表只记本片实际用到或将要画出来的陈述。做法见仓库 `docs/guides/research.md`。

## 对象与解释路径

老旧 Windows 上装不上智能体（E1、E2）；yaca 把运行所需的东西放进一个 exe，设计上兼容到 Windows 2000（E4、E5），自带 HTTPS 所需的 TLS 与根证书（E6）和 Lua 解释器（E7）；在一台 Server 2008 上读一份 `backup.log`、给出判断（E8、E9）；更多时候干的是运维的活，可以放进 U 盘带走（E10、E11）。

## 逐句

| 编号 · 句号 | 陈述 | 出处与定位 | 独立印证 | 范围与截至日期 | 状态 |
|---|---|---|---|---|---|
| E1 · o2 | 多数智能体要现代 Windows：Claude Code 要求 Windows 10 1809 或 Server 2019 以上；Codex 的 Windows 文档写明「实际使用时需要 Windows 10 版本 1809 或更高版本」，因为依赖 ConPTY | [Claude Code 安装页](https://code.claude.com/docs/en/setup)；[Codex Windows 文档](https://learn.chatgpt.com/zh-Hans/docs/windows/windows-sandbox) | Bun 安装页要求 1809；Electron、Go 1.21、Rust 1.78、Node 22 均以 Windows 10 为基线 | 2026-12-23 查。明写 1809 的只有 Claude Code、Codex 与 Bun 系 | 已核 |
| E2 · o3、o4 | 在 Server 2008 SP2（6.0.6003）上双击 `codex.exe` 启动失败，退出码 `-1073741511`（`0xC0000139`，找不到入口点）；它从 `kernel32.dll` 引用的 10 个函数这台机器没有，其中 `ResizePseudoConsole` 自 Windows 10 1809 起才有 | 12 分钟片的 `research/lab/06_codex_on_2008.py` 与回显；录像 `src/media/desk-codex.png`；2026-12-31 又录到系统的「无法找到入口」对话框 `src/media/codexbox.png`，报的是 `FindPackagesByPackageFamily`，同在这 10 个之内 | [微软文档](https://learn.microsoft.com/en-us/windows/console/resizepseudoconsole)：ConPTY 最低 Windows 10 1809 | 所测 `codex.exe` 354,558,768 字节，SHA-256 `6f267830…6d36`。没有测其他几家 | 已核 |
| E3 · w1 | Yet Another 是 50 年前就在用的命名方式 | [Yacc 论文](https://www.cs.utexas.edu/users/novak/yaccpaper.htm)，1975 | [Yet another 条目](https://en.wikipedia.org/wiki/Yet_another) 列出多例；YAML 1.0 草案 2001-05-26，全名 Yet Another Markup Language | 实际 50 年；12 分钟片里说「30 年前」是约数 | 已核 |
| E4 · w2 | yaca 是一个 exe：当前构建 7,204,352 字节，合 7.2 MB（十进制；资源管理器按二进制显示 7,013 KB、6.84 MB） | yaca 提交 `69c9c71`；12 分钟片的 `research/lab/11_measure.py` 与 `out_11_measure.txt` | 2026-12-31 那次的构建 7,182,800 字节，同样合 7.2 MB | 体积随构建变化，正式版发布后复核 | 已核 |
| E5 · w3 | 设计上兼容到 Windows 2000；静态导入的 529 个系统函数都在 Windows 2000 的核对清单里；指令集下限 i686（1995 年的 Pentium Pro） | yaca `README-zh.rst` 第 1、2.1 节；`STATUS.md`「未作 Windows 2000 实机验收」；`tools/nt5-imports.txt` | 内置手册的 `legacy` 主题同样写明；[Pentium Pro 条目](https://en.wikipedia.org/wiki/Pentium_Pro) 1995-11-01 | **实机只验证到 Server 2008**；静态检查与分支模拟不等于在那一代 CPU 上运行过 | 已核 |
| E6 · w4 | 自带 HTTPS 所需的 TLS 实现与根证书 | `README-zh.rst` 第 1 章；`ARCHITECTURE.md`：Mbed TLS 3.6.7、Mozilla CA | 同一台 2008 上，yaca 访问 lua.org 得 200，访问 DeepSeek 得 401（未带密钥，156 ms），握手与证书校验通过 | 访问 github.com 20 秒超时，原因未查 | 已核 |
| E7 · w5 | 内置一整套 Lua 5.5 解释器与 27 个扩展库；Windows XP 通常没有 PowerShell，Server 2008 自带的是 1.0；剩下的只有 1987 年的 CMD | yaca `README-zh.rst` 第 6.3 节与 `src/yaca/ui/advanced.lua` 的 `legacy` 主题 | `ARCHITECTURE.md` 扩展库清单；[cmd.exe 条目](https://en.wikipedia.org/wiki/Cmd.exe) 1987 年 12 月 | — | 已核 |
| E8 · t1、t2 | 一份 `backup.log`：第 2 行是 `02:08:30 Access denied: D:\\Archive\\orders.zip`，第 3 行是 `02:08:30 Backup stopped` | yaca `README-zh.rst` 第 4 章与项目自带的样例数据（12 分钟片的 `research/lab/samples/`） | 12 分钟片的实录 `research/lab/01_record_sample.lua` 与 `out_01_record_sample.txt` | **日志内容是项目自带的样例，不是真实故障**；画面照录样例，不写成真实事故 | 已核（样例） |
| E9 · t3、t4 | 拖入目录、提问、模型调用读取工具、给出判断：这一段是实机录像 | 12 分钟片的录像 `src/media/task.png`：Windows Server 2008 SP2 上真实运行的 yaca，模型答复由 Mac Studio 上的 Qwen3.8-Flash-Next 经本机端口转发接入 | 流程与 `README-zh.rst` 第 4 章一致 | 答复未预置、未改写；用的不是云端模型。真实 DeepSeek 密钥没有在 2008 上跑过 | 已核 |
| E10 · u1 | yaca 更多时候用于运维，因此有意不引入子代理，也没有沙盒 | `README-zh.rst` 第 1 章 | 提交 `592ac54`：子代理曾经实现，2026-12-21 移除，所以不说「没做」，说「没引入」 | — | 已核 |
| E11 · u2 | 放在 U 盘上带走：盘符变化仍能找到对话，密码加密可换机 | `README-zh.rst` 第 3.2、9.1、9.2 节 | `STATUS.md`：盘符专项 22 组通过 | 用 SUBST 模拟，没有实拔 U 盘 | 已核（项目记录） |
| E12 · u3 | 完整介绍视频在 B 站 `BV17QmMz4E8F` | 策划者 2027-01-02 在会话里给出（原话） | 2027-01-02 访问 <https://www.bilibili.com/video/BV17QmMz4E8F> 返回 200 | 仓库里还没有这条发布记录；地址以策划者给出的为准 | 已核（策划者给出） |
| E13 · u4 | yaca 以 GPL-3.0 开源，仓库 `github.com/Water-Run/yaca` | yaca `LICENSE`；`README-zh.rst` 第 9.2 节：删掉 exe 即卸载 | 仓库公开 | 截至 2026-12-22 没有正式 Release | 已核 |

## 取证中发现、没有进入成片的事实

- 12 分钟片里已经核过、本片没有用上的：国内 Win7 占比 4.05%、Vista 与 XP 的 HTTPS 只到 TLS 1.0、2008 上 PowerShell 是 1.0、Yolo 下普通账号写 `C:\\Windows` 仍被系统拒绝、再次打开约 0.2 秒、空闲内存约 15 MB、`codex.exe` 与 `yaca.exe` 相差 49.2 倍。留着，篇幅允许时再考虑。
- Windows 2000 于 2010-07-13 停止支持，XP 于 2014-04-08，Win7 与 Server 2008 于 2020-01-14（微软生命周期页）。
- 指令集下限 i686 的静态检查经过，但没有在 Pentium Pro 上运行过。

## 复核

- 2027-01-02：标题里的「7.2 MB」按 E4，「设计上兼容到 Windows 2000」按 E5（实机验证到 2008，按策划者 2026-12-23 的要求不在片里强调未验证之处）。E12 的地址由策划者给出，片中照录。
