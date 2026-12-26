# 事实出处

本片全部事实取自 2026-12-25 实查的 DSHU 仓库（`Water-Run/deepseek-harness-uncensored`）、GitHub Release 公开页面与各上游组件仓库 API / 发行说明。

## 取证环境与版本基线

| 项 | 版本 / 节点 | 来源与核查日期 |
|---|---|---|
| DSHU 起点（首发版） | `v2026.11.23.0`（2026-11-23 发布，提交 `95325688c9`） | GitHub Release & 本地仓库 tag，2026-12-25 已核 |
| DSHU 终点（当前最新版） | `v2026.12.25.0`（2026-12-25 发布，构建提交 `fec262f97cd7`） | GitHub Release & `product.json`，2026-12-25 已核 |
| 上游 DSH 仓库 | `deepseek-ai/deepseek-harness`，`dsh-v0.2.2-rc.5` → `dsh-v0.3.0-rc.5` | `gh api repos/deepseek-ai/deepseek-harness/releases` & `kernel/*/review.md`，2026-12-25 已核 |
| 破甲社区版 | `kingcharleslzy-ai/dsh-purge`，`v1.7.20` → `v1.8.24`（MIT） | `gh api repos/kingcharleslzy-ai/dsh-purge/releases` & `product.json`，2026-12-25 已核 |
| 逆向引擎 REA | `morluto/rea`，`6.9.0`（255 工具）→ `7.2.0`（288 工具，MIT） | `gh api repos/morluto/rea/releases` & `product.json`，2026-12-25 已核 |
| 反编译器 Kuna | `Noelo-Lab/kuna`，`1.1000`（Apache-2.0） | `product.json` & `packages/mcp/rea/README.zh.md`，2026-12-25 已核 |
| 知识库 Seep | `angusdevgo/Seep-Reverse-Lab`，提交 `8d28320793ed`（345 篇：294+10+41） | `product.json` & README，2026-12-25 已核 |
| 知识库 PayloadsAllTheThings | `swisskyrepo/PayloadsAllTheThings`，提交 `22a2a5f0a301`（144 篇：104+33+7 + 24 主题防御摘编） | `product.json` & README，2026-12-25 已核 |

## 对象与解释路径

本片围绕「DSHU 从 11 月 23 日首发至今一个月内经历了哪些核心升级与交互打磨」展开：先以 981 Star 与 11 个正式版 / 10 次更新主时间链建立整体规模，再分「01 核心」与「02 样式和交互」两条主线，用四条时间链条（总版本链、dsh-purge 破甲内核链、DSH 上游内核链、REA 逆向引擎链）与真实 2026.12.25.0 UI 重绘展示每一项变化，最后回到 `2026.12.25.0` 发布包收尾。

## 逐章事实表

### open（开场）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F01 | o1–o3 | DSHU 2026-11-23 首发，截至 2026-12-26 收获 981 个 Star（237 Forks），逼近 1K Star | `gh api repos/Water-Run/deepseek-harness-uncensored` 实测 `stargazers_count: 981`、`forks_count: 237`；首发 tag `v2026.11.23.0` 发布于 `2026-11-23T13:11:24Z` | 2026-12-26 已核 |
| F02 | o4–o6 | 一个月内共发布 11 个正式版，首发后经历 10 次版本更新：`11.23.0` → `11.24.3` → `11.28.0` → `11.29.0` → `12.05.0` → `12.07.0` → `12.12.2` → `12.15.4` → `12.16.2` → `12.19.0` → `12.25.0` | `gh release list -R Water-Run/deepseek-harness-uncensored`；`v2026.11.23.0..v2026.12.25.0` 共 379 次提交 | 2026-12-25 已核 |

### kernels（01 核心 · 破甲与 DSH 内核）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F03 | c1–c5 | 首发版沿用原版 `dsh-purge` 早期 MIT 提交 `e1d8e590`；因原版闭源/删库且停更，从第 2 版 `v2026.11.24.3` 切换至社区版 `dsh-purge Community`（`kingcharleslzy-ai/dsh-purge`）`v1.7.20` | `v2026.11.24.3` Release 说明「破甲核心改用社区维护版 dsh-purge Community，取代已经删库跑路的原版 dsh-purge」；提交 `26016672d5` | 2026-12-25 已核 |
| F04 | c6–c7 | `dsh-purge Community` 在 DSHU 发版中从 `v1.7.20` 升级 6 次到 `v1.8.24`（共 7 个节点：`1.7.20` → `1.7.25` → `1.7.26` → `1.7.33` → `1.8.8` → `1.8.16` → `1.8.24`；上游跨 41 版，12-15 起连跳 4 个发布节点，对应 1214 模型发布后的密集跟进） | 各 tag 的 `product.json`；`kingcharleslzy-ai/dsh-purge` `v1.8.4`–`v1.8.8` 发行说明（issue `#458`「1214 更不服从」） | 2026-12-25 已核 |
| F05 | c8–c10 | DSH 内核在 DSHU 发版中升级 6 次：`0.2.2-rc.5` → `0.2.3-alpha.2`（11-28）→ `0.2.3-alpha.3`（12-05）→ `0.2.3-alpha.4`（12-12）→ `0.3.0-rc.2`（12-15）→ `0.3.0-rc.4`（12-19，内含 `rc.3`）→ `0.3.0-rc.5`（12-25）；上游共跨 10 版，新策略只跟进 `rc` 与正式版 | 各 tag 的 `product.json` 与 `kernel/*/review.md` | 2026-12-25 已核 |
| F06 | c11–c12 | 随上游引入自动电脑操作（Computer Use / CUA，`0.3.0-rc.2`/`rc.3` 落地，支持虚拟指针与操作轨迹）及桌面「设置 → 远程」面板（`#70`，查看地址、扫码登录、设备配对与管理） | `kernel/0.3.0-rc.2/review.md`、`kernel/0.3.0-rc.3/review.md`、`v2026.12.25.0` Release 说明 | 2026-12-25 已核 |

### reverse_kb（01 核心 · REA / Kuna / 知识库）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F07 | k1–k3 | 逆向模式 REA 内核升级 4 次：`6.9.0`（255 工具）→ `6.10.1`（11-29，263）→ `7.0.0`（12-07，274，同步随包引入 `Kuna 1.1000` Apache-2.0 反编译器）→ `7.1.0`（12-16，285）→ `7.2.0`（12-19，288 工具）；上游共更新 5 版 | 各 tag 的 `product.json`、`morluto/rea` Releases、`packages/mcp/rea/README.zh.md` | 2026-12-25 已核 |
| F08 | k4–k5b | 新增两大内置离线知识库：逆向模式 `Seep-Reverse-Lab` 345 篇参考文本（294 知识库 + 10 softseep + 41 exe-reverse，`12.12.2` 引入、`12.19.0` 补全）；网安模式 `PayloadsAllTheThings` 全量 144 篇 Markdown（104 专题 + 33 方法论 + 7 总览）与 24 主题离线防御摘编（`12.25.0` 新增） | `product.json`、README「网安模式」「逆向模式」「版本基线」 | 2026-12-25 已核 |

### prompts_guard（01 核心 · 积极性 / 转正 / PowerShell 保护）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F09 | g1–g3 | 历经多次提示词优化；`12.25.0` 在模式设置新增 3 个可选的积极调用开关（逆向 REA 工具、Seep 知识库、网安 PayloadsAllTheThings） | 提交 `1434669678`（`mode-tool-mandate`）、`v2026.12.25.0` Release 说明 | 2026-12-25 已核 |
| F10 | g4–g5 | DSHU 原实验性功能（跨对话记忆 `11.28`、网安/逆向案件 `12.12`、网安独立代理 `12.15`）全部转正；网安模式「真实目标保护」在 `12.25.0` 彻底移除（保留历史日志只读兼容） | `v2026.11.28.0` / `v2026.12.12.2` / `v2026.12.15.4` / `v2026.12.25.0` Release；提交 `c5bf363cd8`、`6a2939636d`；README 与手册零处残留实验标注 | 2026-12-25 已核 |
| F11 | g6–g7 | 多次 `$HOME` 赋值引发误删事故后，`12.05.0` / `12.12.2` 引入 PowerShell 递归删除四道保护（内置只读变量赋值、受保护根目录、通配符目标、本地链接与 junction 目标）及遇错即停 | 提交 `7c1c60b9d0`（记录第四次删除事故）、`b7b8713d8a`、`c0b43903a2`；README「其它小改进」 | 2026-12-25 已核 |

### install_update（02 样式和交互 · 安装 / 卸载 / 欢迎页 / 更新中心）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F12 | u1–u3 | `12.15.4` 重做 Windows 安装器与独立卸载器：墨滴随进度侵入白鲸图标，进度停住时鲸鱼仍在抵抗，装成全黑、失败退去；卸载器独立于开始菜单，默认保留会话与配置 | README「独立安装与卸载」；实录 `docs/assets/dshu/installer.webp`、`uninstaller.webp` | 2026-12-25 已核 |
| F13 | u4–u5 | `12.15.4` 新增首次启动导引欢迎页：黑水注入图标、鲸鱼数次推开，最后画面转黑 DSH 变为 DSHU | README「首次启动导引」；实录 `docs/assets/dshu/startup.webp` | 2026-12-25 已核 |
| F14 | u6–u7 | `12.25.0` 新增桌面双栏品牌独立更新中心（`#66`），账号旁提供金属更新按钮，支持暂停、取消、切换线路（系统代理/直连/本地代理）与断流续传 | README「桌面独立更新中心」；截图 `docs/assets/dshu/update-center.webp` | 2026-12-25 已核 |

### balance（02 样式和交互 · 余额统计）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F15 | b1–b5 | 余额统计移入「设置 → 模型」，支持时间范围选择（半天/1天/7天/15天/30天）、压缩平稳段横向虚线与充值竖向虚线指示、曲线下方双端可拖动时间条逐笔查看观测区间变化；配合 `DeepSeek-V4.1-Flash [1214]` 模型观测余额消耗 | README「余额与额度限制」、手册 `docs/user/guide/dshu.md`「余额」、截图 `balance.webp`、`model-source-badge.webp` | 2026-12-25 已核 |

### ux_more（02 样式和交互 · 模式排序 / Linux / 历史 / GPT 检测 / 写作）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F16 | x1–x3 | 模式卡片（网安、逆向、写作）支持拖拽或键盘排序（缺省固定首位，`12.25.0`）；新对话默认模式可设始终缺省、沿用全局上次或沿用当前项目上次（`12.12.2`） | README「模式说明与设置」、截图 `mode-settings.webp`、`v2026.12.12.2` / `v2026.12.25.0` Release | 2026-12-25 已核 |
| F17 | x4 | Linux 桌面补齐自定义标题栏、托盘驻留与应用图标，修复普通用户启动、RPM 升级命令失效及粘贴图片崩溃（`#49`、`#54`、`#55`、`#56`、`#58`，社区 `@Kazusa1085` 等贡献） | `v2026.12.12.2`、`v2026.12.15.4`、`v2026.12.16.2` Release；`CONTRIBUTORS.md` | 2026-12-25 已核 |
| F18 | x5–x6 | 输入框为空时，可用方向键召回本会话历史提示词（`12.05.0`） | README「其它小改进」、`v2026.12.05.0` Release | 2026-12-25 已核 |
| F19 | x7–x8 | 新增模型来源常驻徽标（第三方渠道 / 非 DeepSeek / 安全围栏）与安全围栏阻断提示（`#67`，`12.25.0`）：切到 GPT、Claude、Gemini 等围栏模型前弹窗提醒破甲可能不可用及封禁风险 | README「模型来源与安全围栏提示」；截图 `model-source-badge.webp`、`model-source-notice.webp` | 2026-12-25 已核 |
| F20 | x9–x10 | 写作模式资料新增阅读器、分栏编辑与按组批量勾选（`12.12.2`），另有日出日落主题、无界面导出 `export-headless` 等诸多完善 | `v2026.12.12.2` Release、README、截图 `materials-writing.webp` | 2026-12-25 已核 |

### outro（收尾）

| 编号 | 句号 | 陈述 | 原始出处与定位 | 核查 |
|---|---|---|---|---|
| F21 | f1–f3 | 以上更新均包含于正式版 `v2026.12.25.0`（2026-12-25 公开于 GitHub Release，五平台安装包 Windows x64 `.exe`、macOS arm64 `.dmg`、Linux x64 `.deb`/`.rpm`、Linux arm64 `.deb`）；标语「更自由的探索未至之境」 | `gh release view v2026.12.25.0 -R Water-Run/deepseek-harness-uncensored`；README | 2026-12-25 已核 |

## 未入稿但留存的参考数据

- 11 个正式版五平台安装包累计下载 22,258 次（截至 2026-12-26）；关闭 46 个 Issue；4 位外部贡献者（`@kanhuiji100`、`@byJoey`、`@Kazusa1085`、`@NightSay2002`）合入 5 个 PR。
- 下一版规划（未在 `12.25.0` 开放）：Android 内嵌 Termux 三面板版、费用面板左右两栏改造、独立破甲策略面板。
