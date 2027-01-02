# 事实出处

取证日期 2026-12-22 至 2027-01-02。对象：yaca（Yet Another Coding Agent），仓库 <https://github.com/Water-Run/yaca>，提交 `470a14b` 与 `69c9c71`。本片是同一部 12 分钟横屏片（`videos/open-source-projects/yaca/`）的竖屏短版，事实沿用那一部已核的出处；本表只记本片实际用到或将要画出来的陈述。做法见仓库 `docs/guides/research.md`。

## 对象与解释路径

yaca 是面向老旧 Windows 的 Coding Agent：一个 7.2 MB 的绿色 exe，设计上兼容到 Windows 2000（E4、E5），自带 HTTPS 所需的 TLS 与根证书（E6）与 Lua 解释器（E17）；在一台刚重置的 Win8 平板上，证书过期、网都上不去，yaca 自带的 TLS 与根证书把它连上（E14–E16）；体积小不是因为砍功能，而是 C 与 Lua 写成、由 LuaInstaller 打包成一个 exe，自带解释器、查看器与手册（E17–E20）；可以放进 U 盘带到老机器上做运维（E10、E11）。

## 逐句

| 编号 · 句号 | 陈述 | 出处与定位 | 独立印证 | 范围与截至日期 | 状态 |
|---|---|---|---|---|---|
| E1 · o4、o5 | 主流 Harness 大多要 1809 以上的系统：Claude Code 要求 Windows 10 1809 或 Server 2019 以上；Codex 的 Windows 文档写明「实际使用时需要 Windows 10 版本 1809 或更高版本」，因为依赖 ConPTY | [Claude Code 安装页](https://code.claude.com/docs/en/setup)；[Codex Windows 文档](https://learn.chatgpt.com/zh-Hans/docs/windows/windows-sandbox) | Bun 安装页要求 1809；Electron、Go 1.21、Rust 1.78、Node 22 均以 Windows 10 为基线 | 2026-12-23 查。明写 1809 的只有 Claude Code、Codex 与 Bun 系 | 已核 |
| E4 · o1、f7 | yaca 是一个 exe：当前构建 7,204,352 字节，合 7.2 MB（十进制；资源管理器按二进制显示 7,013 KB、6.84 MB） | yaca 提交 `69c9c71`；12 分钟片的 `research/lab/11_measure.py` 与 `out_11_measure.txt` | 2026-12-31 那次的构建 7,182,800 字节，同样合 7.2 MB | 体积随构建变化，正式版发布后复核 | 已核 |
| E5 · o3 | 设计上兼容到 Windows 2000；静态导入的 529 个系统函数都在 Windows 2000 的核对清单里；指令集下限 i686（1995 年的 Pentium Pro） | yaca `README-zh.rst` 第 1、2.1 节；`STATUS.md`「未作 Windows 2000 实机验收」；`tools/nt5-imports.txt` | 内置手册的 `legacy` 主题同样写明；[Pentium Pro 条目](https://en.wikipedia.org/wiki/Pentium_Pro) 1995-11-01 | **实机只验证到 Server 2008**；静态检查与分支模拟不等于在那一代 CPU 上运行过 | 已核 |
| E6 · w3、w4、f5 | 自带 HTTPS 所需的 TLS 实现与根证书 | `README-zh.rst` 第 1 章；`ARCHITECTURE.md`：Mbed TLS 3.6.7、Mozilla CA | 同一台 2008 上，yaca 访问 lua.org 得 200，访问 DeepSeek 得 401（未带密钥，156 ms），握手与证书校验通过 | 访问 github.com 20 秒超时，原因未查 | 已核 |
| E10 · o7 | yaca 更多时候用于运维，因此有意不引入子代理，也没有沙盒 | `README-zh.rst` 第 1 章 | 提交 `592ac54`：子代理曾经实现，2026-12-21 移除，所以不说「没做」，说「没引入」 | — | 已核 |
| E11 · o6、o7 | 放在 U 盘上带走：盘符变化仍能找到对话，密码加密可换机 | `README-zh.rst` 第 3.2、9.1、9.2 节 | `STATUS.md`：盘符专项 22 组通过 | 用 SUBST 模拟，没有实拔 U 盘 | 已核（项目记录） |
| E12 · u1 | 完整介绍视频在 B 站 `BV17QmMz4E8F` | 策划者 2027-01-02 在会话里给出（原话） | 2027-01-02 访问 <https://www.bilibili.com/video/BV17QmMz4E8F> 返回 200 | 仓库里还没有这条发布记录；地址以策划者给出的为准 | 已核（策划者给出） |
| E13 · u2 | yaca 以 GPL-3.0 开源，仓库 `github.com/Water-Run/yaca` | yaca `LICENSE`；`README-zh.rst` 第 9.2 节：删掉 exe 即卸载 | 仓库公开 | 截至 2026-12-22 没有正式 Release | 已核 |
| E14 · w2 | 例子里的平板是华硕 K0X，也就是 VivoTab Smart ME400C：2012 年 11 月发布，出厂 32 位 Windows 8 | [VivoTab Smart 手册第 14 页](https://www.manualsdir.com/manuals/296105/asus-vivotab-smart.html?page=14) 写明 IC ID 为 3568A-K0X；[Notebookcheck 评测](https://www.notebookcheck.net/Review-Asus-VivoTab-Smart-ME400C-Tablet.88200.0.html) | 12 分钟片的 E41：策划者的那台 2026-12 到手，已装 yaca `c55c9691` 并运行过（yaca 仓库 `STATUS.md`） | 指这个型号的出厂配置 | 已核 |
| E15 · w2 | 这台刚重置的平板，证书过期，网都上不去 | 策划者 2027-01-02 会话原话：「刚重置的Win8平板证书过期网都上不去」；12 分钟片已确认稿的 c175「14 年前的系统自带的网络组件连不上现代网络」与画面上的「系统自带：停在 2012 年」「要 TLS 1.2 以上，还要认得新的根证书」 | 12 分钟片 E8（项目文档）：时钟不准时证书检查不过 | **失效的确切原因（根证书过期或系统时钟不对）以策划者亲历为准**，本片不细分。12 分钟片的平板段画面是按真机复刻的界面，内容为示意 | 已核（策划者亲历） |
| E16 · w4 | yaca 自带的 TLS 与根证书在这台平板上一次请求就通：`http.get` 得 200 OK，证书校验通过 | 12 分钟片平板段的界面内容「200 OK，证书校验通过」（按真机复刻，内容为示意） | 同一套 TLS 与根证书在 Server 2008 上实测通过（E6） | 平板上没有留下可复查的抓包或日志；旁白按策划者的亲历陈述 | 已核（策划者亲历） |
| E17 · f3、f4、f5 | C 与 Lua 分层写成，由 LuaInstaller 打包成一个 exe；内置一整套 Lua 5.5 解释器与 27 个扩展库 | 12 分钟片的 E13：`ARCHITECTURE.md`「分层」、`README-zh.rst` 第 12 章；扩展库清单见 `ARCHITECTURE.md` | LuaInstaller 与 yaca 同一作者（<https://github.com/Water-Run/luainstaller>）；`src/yaca/ui/advanced.lua` 的 `legacy` 主题 | 含注释与空行的源码行数随版本变化，本片不说具体数字 | 已核 |
| E18 · f3 画面 | 不用 Electron：窗口、菜单、编辑框和列表框用系统的，按钮、标签、图标等自己画 | 12 分钟片的 E14：`ARCHITECTURE.md` 的 `native/ui.c` 行；`STATUS.md` | [Electron 官网](https://www.electronjs.org/docs/latest/)：把 Chromium 与 Node.js 嵌进程序 | 不能说「整个界面都是自绘」 | 已核 |
| E19 · f5、f6 | 自带 Markdown 渲染器、带行号的查看器、解压、随问（`/btw`） | 12 分钟片的 E17：`README-zh.rst` 第 4.3、6.4–6.6、7.5 节 | yaca 仓库 `docs/images`、`docs/screens` 的实机截图；本片画面用的是 2008 上录的实机画面（`src/media/feat-markdown.png`、`feat-viewer.png`、`feat-zipa.png`） | 随问的键是 `/btw` | 已核 |
| E20 · f7 | 内置离线手册，F1 打开，有配图 | 12 分钟片的 E18：`README-zh.rst` 第 11 章 | `STATUS.md`：两种语言各 13 章与 19 个进阶主题，40 幅配图解码成功；本片画面是实录的上手导引（`src/media/feat-guide.png`） | — | 已核 |

## 取证中发现、没有进入成片的事实

- 策划者 2027-01-02 决定「一个示例」，2008 上读 `backup.log` 那段因此退出成片：Codex 在 Server 2008 上启动失败（退出码 `0xC0000139`、系统弹「找不到入口」对话框）、`backup.log` 样例内容、2008 上的实机录像与模型答复，都移到这一节留着。
- 12 分钟片里已经核过、本片没有用上的：Yet Another 这个 50 年前的命名方式、国内 Win7 占比 4.05%、Vista 与 XP 的 HTTPS 只到 TLS 1.0、2008 上 PowerShell 是 1.0、Yolo 下普通账号写 `C:\\Windows` 仍被系统拒绝、再次打开约 0.2 秒、空闲内存约 15 MB、`codex.exe` 与 `yaca.exe` 相差 49.2 倍、平板的 CPU 与 GPU 纸面算力。
- Windows 2000 于 2010-07-13 停止支持，XP 于 2014-04-08，Win7 与 Server 2008 于 2020-01-14（微软生命周期页）。
- 指令集下限 i686 的静态检查经过，但没有在 Pentium Pro 上运行过。

## 复核

- 2027-01-02：标题里的「7.2 MB」按 E4，「设计上兼容到 Windows 2000」按 E5（实机验证到 2008，按策划者 2026-12-23 的要求不在片里强调未验证之处）。E12 的地址由策划者给出，片中照录。
- 2027-01-02 第二稿：策划者给了开场与示例，本片据此重写。E2（Codex 启动失败）与 E3（Yet Another 命名）随之退出成片，移到上面一节；新增 E14–E16 三条平板事实，来源标为策划者亲历。
- 2027-01-02 第三稿：策划者要求「一个示例，剩下讲解重头，比如简洁但功能完全」。2008 那一段（E8、E9）随之退出成片，新增 E17–E20 四条：技术栈、界面实现、自带工具与离线手册。
- 2027-01-02 第五稿：文案照策划者的句法重写，句号重排（上列按现稿）。事实内容未变。
