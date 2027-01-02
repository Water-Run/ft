# 视频与 Credit 盘点

<!-- 由 node kit/tools/catalog.js 从 videos/catalog.json 与各片 project.json 生成，不要手改。 -->

已登记制作项目 62 部，已登记发布 43 部，其余 19 部；另有 167 个计划选题（可仅保留简报），见[片单](README.md)。

此处核对结构化署名记录，未逐部观看成片；字段齐全不代表最终验收通过。模型名按原记录列出，不合并简称或猜测版本；一片可有多个模型，参与片数不能相加当成总片数。服务另列。

## 交付前署名缺口

共 6 部。已发布片保留原名单，后补身份与依据见本片 README；在制片须在交付前解决。规则见[署名](../docs/roles.md#5-署名)。

| 片 | 状态 | 缺口 |
|---|---|---|
| [200 秒了解 Lean 4：什么是形式化证明，以及它为什么可靠](in-seconds/lean4/README.md) | 已发布（冻结） | 「GPT-6（型号未记录）」的真实型号未完整登记：交付前核实，不用占位名或简称 |
| [古代来的 Shell：Windows 批处理（.bat）](standalone/windows-batch/README.md) | 已发布（冻结） | 「Claude（型号未记录）」的真实型号未完整登记：交付前核实，不用占位名或简称<br>「DeepSeek（型号未记录）」的真实型号未完整登记：交付前核实，不用占位名或简称 |
| [10 年代的电商网站管理后台是什么样的？OpenCart 1.5 时代典型网页管理后端](standalone/opencart-1-5-admin/README.md) | 已发布（冻结） | 「GPT-6（型号未记录）」的真实型号未完整登记：交付前核实，不用占位名或简称 |
| [道交法中的路权](standalone/traffic-law-right-of-way/README.md) | 审稿 | 「型号未记录（经 Codex 客户端）」的真实型号未完整登记：交付前核实，不用占位名或简称 |
| [怎么打手枪？](standalone/pistol-shooting/README.md) | 取证 | credits.models 为空：登记实际参与的模型及分工 |
| [两行代码，十年漏洞：Linux 内核 TCP 的致命缺陷](hot-topics/cve-2026-98432/README.md) | 已放弃 | credits.models 为空：登记实际参与的模型及分工 |

## 按模型汇总

| 原记录模型名 | 已发布 | 未发布 | 参与片目 |
|---|---|---|---|
| Claude Opus 5.5 | 34 | 10 | [一个数据库引擎是如何实现的？——从 MyISAM 说起](database-engines/myisam/README.md)、[一个数据库引擎是如何实现的？——事务性与现代化：InnoDB](database-engines/innodb/README.md)、[一个数据库引擎是如何实现的？——学院派的正统：PostgreSQL](database-engines/postgresql/README.md)、[一个数据库引擎是如何实现的？——小而强大：SQLite](database-engines/sqlite/README.md)、[一个数据库引擎是如何实现的？——OLAP的MergeTree和列式存储：ClickHouse](database-engines/clickhouse/README.md)、[一个数据库引擎是如何实现的？——不是SQL：MongoDB的WiredTiger](database-engines/mongodb/README.md)、[一个数据库引擎是如何实现的？——内存里的键值对：Redis](database-engines/redis/README.md)、[磁带、磁盘和软盘：利用磁力存储的机械年代](storage-media/magnetic/README.md)、[旋转的光盘年代](storage-media/optical/README.md)、[手里的量子力学：闪存的一统天下](storage-media/flash/README.md)、[120 秒关于什么是 2FA，以及它是怎么工作的](in-seconds/two-factor-auth/README.md)、[200 秒了解 Lean 4：什么是形式化证明，以及它为什么可靠](in-seconds/lean4/README.md)、[150 秒了解 LLM 的 Dense 和 MoE：稠密模型与混合专家模型](in-seconds/dense-vs-moe/README.md)、[256 秒搞懂 SSH](in-seconds/ssh/README.md)、[128 秒关于 Tmux：是什么，怎么用，如何实现的](in-seconds/tmux/README.md)、[192 秒了解虚拟机：第一类、第二类与进程虚拟机](in-seconds/virtual-machine-types/README.md)、[150 秒了解 Agent 的手：Harness](in-seconds/harness/README.md)、[200 秒了解 Web 登录机制：怎么验证你是你](in-seconds/web-login/README.md)、[96 秒了解 HTTP 状态码](in-seconds/http-status-codes/README.md)、[150秒认识五大主流配置文件](in-seconds/config-file-formats/README.md)、[128秒认识冯·诺伊曼架构](in-seconds/von-neumann/README.md)、[100 秒速通 IPv4](in-seconds/ipv4/README.md)、[192秒了解RDP: Windows远程的优雅实现](in-seconds/rdp/README.md)、[150 秒速通 GitHub 协作：为什么要 Fork、开分支、再提 PR](in-seconds/github-collaboration/README.md)、[120 秒了解量化：让模型变小的方式和代价](in-seconds/quantization/README.md)、[100秒了解Windows沙盒: 系统自带的便携VM](in-seconds/windows-sandbox/README.md)、[PowerPC 时代的麦金塔](eras/powerpc-macintosh/README.md)、[AMD Go! 恐龙年代的AMD](eras/amd-early/README.md)、[AMD No! 农机年代的AMD](eras/amd-bulldozer-era/README.md)、[AMD Yes! 锐龙年代的AMD](eras/amd-ryzen/README.md)、[luainstaller：把 Lua 脚本交给没有 Lua 的人](open-source-projects/luainstaller/README.md)、[隐藏 14 年的致命 RCE：PHP2Shell 漏洞是什么和影响](hot-topics/php2shell/README.md)、[Lua源码全解析](source-code/lua-source/README.md)、[OpenClaw, Hermes 和实现](standalone/openclaw-hermes/README.md)、[10 年代的电商网站管理后台是什么样的？OpenCart 1.5 时代典型网页管理后端](standalone/opencart-1-5-admin/README.md)、[道交法中的路权](standalone/traffic-law-right-of-way/README.md)、[OpenClaw 和 OpenCode 的 v2 大改：我们从过去一年的 Agent 工程化学习到了什么](standalone/openclaw-opencode-v2/README.md)、[从 WSL 1 到 WSL 2，再到「WSL 3」](standalone/wsl/README.md)、[垃圾回收的艺术](standalone/garbage-collection/README.md)、[CoT：先思考，再回答](standalone/chain-of-thought/README.md)、[既能做服务又能嵌入式，数据库小众的第三选择：Firebird](standalone/firebird/README.md)、[OpenAI 发布 Pando：为什么 AI 巨头都在重造 Git？](hot-topics/pando/README.md)、[DeepSeek Harness Uncensored：更自由的探索未至之境](open-source-projects/deepseek-harness-uncensored/README.md)、[200 秒了解正则表达式](in-seconds/regex/README.md) |
| MiniMax M4 | 5 | 6 | [一个数据库引擎是如何实现的？——内存里的键值对：Redis](database-engines/redis/README.md)、[Carbon Design](design-languages/carbon/README.md)、[磁带、磁盘和软盘：利用磁力存储的机械年代](storage-media/magnetic/README.md)、[旋转的光盘年代](storage-media/optical/README.md)、[手里的量子力学：闪存的一统天下](storage-media/flash/README.md)、[120 秒搞懂 PHP 是如何呈现出一个网站的](in-seconds/php/README.md)、[128秒搞明白SVN: 中心化的代码管理](in-seconds/svn/README.md)、[PowerPC 时代的麦金塔](eras/powerpc-macintosh/README.md)、[Lua源码全解析](source-code/lua-source/README.md)、[200 秒了解正则表达式](in-seconds/regex/README.md)、[yaca：给老 Windows 准备的 Coding Agent](open-source-projects/yaca/README.md) |
| GPT-6.3-Astra | 0 | 9 | [AMD Go! 恐龙年代的AMD](eras/amd-early/README.md)、[AMD No! 农机年代的AMD](eras/amd-bulldozer-era/README.md)、[AMD Yes! 锐龙年代的AMD](eras/amd-ryzen/README.md)、[回顾：传统 Office 二进制格式](office-internals/office-binary-formats/README.md)、[引入 OpenXML](office-internals/openxml/README.md)、[Excel 的底层是什么样的？](office-internals/excel-internals/README.md)、[Word 的底层是什么样的？](office-internals/word-internals/README.md)、[PowerPoint 的底层是什么样的？](office-internals/powerpoint-internals/README.md)、[Lua源码全解析](source-code/lua-source/README.md) |
| Gemini 4 Argon | 5 | 2 | [256 秒搞懂 SSH](in-seconds/ssh/README.md)、[96 秒了解 HTTP 状态码](in-seconds/http-status-codes/README.md)、[150秒认识五大主流配置文件](in-seconds/config-file-formats/README.md)、[128秒认识冯·诺伊曼架构](in-seconds/von-neumann/README.md)、[道交法中的路权](standalone/traffic-law-right-of-way/README.md)、[垃圾回收的艺术](standalone/garbage-collection/README.md)、[CoT：先思考，再回答](standalone/chain-of-thought/README.md) |
| MiniMax M3.1 Flash | 2 | 4 | [磁带、磁盘和软盘：利用磁力存储的机械年代](storage-media/magnetic/README.md)、[旋转的光盘年代](storage-media/optical/README.md)、[手里的量子力学：闪存的一统天下](storage-media/flash/README.md)、[256 秒搞懂 SSH](in-seconds/ssh/README.md)、[96 秒了解 HTTP 状态码](in-seconds/http-status-codes/README.md)、[垃圾回收的艺术](standalone/garbage-collection/README.md) |
| Claude Sonnet 5.5 | 5 | 0 | [一个数据库引擎是如何实现的？——OLAP的MergeTree和列式存储：ClickHouse](database-engines/clickhouse/README.md)、[一个数据库引擎是如何实现的？——不是SQL：MongoDB的WiredTiger](database-engines/mongodb/README.md)、[120 秒了解量化：让模型变小的方式和代价](in-seconds/quantization/README.md)、[96秒了解TTFT(首Token延迟)](in-seconds/ttft/README.md)、[OpenClaw, Hermes 和实现](standalone/openclaw-hermes/README.md) |
| Gemini 4 Neon | 4 | 1 | [128 秒了解内存是怎么工作的，以及它为什么这么快](in-seconds/how-ram-works/README.md)、[128秒搞明白SVN: 中心化的代码管理](in-seconds/svn/README.md)、[Lua源码全解析](source-code/lua-source/README.md)、[DeepSeek Harness Uncensored 12 月更新汇总：一个月十版进化](open-source-projects/dshu-2026-12-update/README.md)、[DeepSeek Harness Uncensored 现已支持 Android](open-source-projects/dshu-android/README.md) |
| Claude Opus 5.6 | 2 | 2 | [磁带、磁盘和软盘：利用磁力存储的机械年代](storage-media/magnetic/README.md)、[Lua源码全解析](source-code/lua-source/README.md)、[yaca：给老 Windows 准备的 Coding Agent](open-source-projects/yaca/README.md)、[DeepSeek Harness Uncensored 现已支持 Android](open-source-projects/dshu-android/README.md) |
| Claude Fable 5.2 | 3 | 0 | [一个数据库引擎是如何实现的？——内存里的键值对：Redis](database-engines/redis/README.md)、[192 秒了解虚拟机：第一类、第二类与进程虚拟机](in-seconds/virtual-machine-types/README.md)、[120 秒了解量化：让模型变小的方式和代价](in-seconds/quantization/README.md) |
| DeepSeek V4.1 Flash 1017 | 3 | 0 | [128 秒关于 Tmux：是什么，怎么用，如何实现的](in-seconds/tmux/README.md)、[200 秒了解 Web 登录机制：怎么验证你是你](in-seconds/web-login/README.md)、[垃圾回收的艺术](standalone/garbage-collection/README.md) |
| GPT-6.3 Astra | 2 | 1 | [Carbon Design](design-languages/carbon/README.md)、[128秒搞明白SVN: 中心化的代码管理](in-seconds/svn/README.md)、[120 秒速通｜Computer Use 是怎么控制你的电脑的？](in-seconds/computer-use/README.md) |
| Claude Haiku 5.5 | 2 | 0 | [120 秒了解量化：让模型变小的方式和代价](in-seconds/quantization/README.md)、[96秒了解TTFT(首Token延迟)](in-seconds/ttft/README.md) |
| GPT-6 Astra | 1 | 1 | [10 年代的电商网站管理后台是什么样的？OpenCart 1.5 时代典型网页管理后端](standalone/opencart-1-5-admin/README.md)、[道交法中的路权](standalone/traffic-law-right-of-way/README.md) |
| GPT-6.1 Sol | 1 | 1 | [一个数据库引擎是如何实现的？——小而强大：SQLite](database-engines/sqlite/README.md)、[Lua源码全解析](source-code/lua-source/README.md) |
| GPT-6（型号未记录） | 2 | 0 | [200 秒了解 Lean 4：什么是形式化证明，以及它为什么可靠](in-seconds/lean4/README.md)、[10 年代的电商网站管理后台是什么样的？OpenCart 1.5 时代典型网页管理后端](standalone/opencart-1-5-admin/README.md) |
| Grok 4.7 | 1 | 1 | [256 秒搞懂 SSH](in-seconds/ssh/README.md)、[128 秒关于 Tmux：是什么，怎么用，如何实现的](in-seconds/tmux/README.md) |
| Kimi K3.2 Flash | 2 | 0 | [yaca：给老 Windows 准备的 Coding Agent](open-source-projects/yaca/README.md)、[DeepSeek Harness Uncensored 现已支持 Android](open-source-projects/dshu-android/README.md) |
| Claude Fable 5.1 | 1 | 0 | [垃圾回收的艺术](standalone/garbage-collection/README.md) |
| Claude（型号未记录） | 1 | 0 | [古代来的 Shell：Windows 批处理（.bat）](standalone/windows-batch/README.md) |
| DeepSeek（型号未记录） | 1 | 0 | [古代来的 Shell：Windows 批处理（.bat）](standalone/windows-batch/README.md) |
| GLM-5.4 | 0 | 1 | [MiniScript：最简单的编程语言：语法设计和实现](standalone/miniscript-design/README.md) |
| GPT-6.1-Terra | 1 | 0 | [96秒了解TTFT(首Token延迟)](in-seconds/ttft/README.md) |
| GPT-6.2 Astra | 1 | 0 | [100秒了解Windows沙盒: 系统自带的便携VM](in-seconds/windows-sandbox/README.md) |
| GPT-6.2-Sol | 1 | 0 | [192 秒了解虚拟机：第一类、第二类与进程虚拟机](in-seconds/virtual-machine-types/README.md) |
| Kimi K2.8 | 0 | 1 | [道交法中的路权](standalone/traffic-law-right-of-way/README.md) |
| Kimi K3.1 Pro | 1 | 0 | [100 秒速通 IPv4](in-seconds/ipv4/README.md) |
| MiniMax-M4 | 0 | 1 | [MiniScript：最简单的编程语言：语法设计和实现](standalone/miniscript-design/README.md) |
| Qwen 4 Max Preview | 1 | 0 | [150 秒速通 GitHub 协作：为什么要 Fork、开分支、再提 PR](in-seconds/github-collaboration/README.md) |
| Qwen-4-Max-Preview | 1 | 0 | [120 秒了解量化：让模型变小的方式和代价](in-seconds/quantization/README.md) |
| 型号未记录（经 Codex 客户端） | 0 | 1 | [道交法中的路权](standalone/traffic-law-right-of-way/README.md) |

## 未发布视频

| 片 | 阶段 | 策划 | 模型与分工 | 服务与分工 |
|---|---|---|---|---|
| [Carbon Design](design-languages/carbon/README.md) | 预览迭代 | WaterRun | MiniMax M4：取证、前期文案<br>GPT-6.3 Astra：重写文案、设计与制作、配乐 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Gentle_Youth<br>Whisper small：旁白转写复核 |
| [磁带、磁盘和软盘：利用磁力存储的机械年代](storage-media/magnetic/README.md) | 预览迭代 | WaterRun | MiniMax M3.1 Flash：取证、文案初稿与改稿、真实素材收集、文案复核、事实表同步、三维实物建模<br>MiniMax M4：系列起点与共同约定、文案确认登记、文案多轮修订与迭代、事实表同步、交审稿导出、审片页与关键帧、音色代选、配音候选、读法回听与全片配音、配乐与音效、场景实现、独立事实核对、自对抗审查、混音、扫描与预览<br>Claude Opus 5.5：文案重构与改稿、事实表同步、待决事项处理、试听句更新、审片页重建、视觉方向与交接设计<br>Claude Opus 5.6：自对抗审查与画面修正、重新混音、扫描与预览 | MiniMax speech-2.8-hd：配音试听（5 个候选音色）、配音 · male-qn-daxuesheng-jingpin（青年大学生）<br>音频理解工具（模型未披露）：读音回听、音色候选试听评价 |
| [旋转的光盘年代](storage-media/optical/README.md) | 审稿 | WaterRun | MiniMax M3.1 Flash：取证、文案初稿、文案改稿、真实素材收集、交审说明、文案复核、事实表同步<br>MiniMax M3.1 Flash：三维实物建模<br>MiniMax M4：系列起点与共同约定、文案修订、审片页、关键帧、配音候选与读法回听、配乐小样<br>Claude Opus 5.5：文案改稿与叙事重构、事实表同步、试听句重选与配音候选重新合成、审片页重建、跨集交接设计 | MiniMax speech-2.8-hd：配音试听（5 个候选音色）<br>音频理解工具（模型未披露）：读音回听 |
| [手里的量子力学：闪存的一统天下](storage-media/flash/README.md) | 审稿 | WaterRun | MiniMax M3.1 Flash：取证、文案初稿、文案改稿、真实素材收集、文案复核、事实表同步<br>MiniMax M3.1 Flash：三维实物建模<br>MiniMax M4：系列起点与共同约定、文案修订、审片页、关键帧、配音候选与读法回听、配乐小样、素材与道具修正<br>Claude Opus 5.5：叙事重构与文案改稿、待决事项处理、事实表同步、试听句更新、审片页重建 | MiniMax speech-2.8-hd：配音试听（5 个候选音色）<br>音频理解工具（模型未披露）：读音回听 |
| [256 秒搞懂 SSH](in-seconds/ssh/README.md) | 已放弃 | WaterRun | MiniMax M3.1 Flash：事实测绘、实验、中文文案、视觉与配乐方向<br>Grok 4.7：视觉系统、配乐初稿、文案对抗审稿、英文翻译<br>Gemini 4 Argon：中文稿<br>Claude Opus 5.5：分镜、场景实现、配乐、音效与混音、封面、渲染与验收 | 网页抓取服务（模型未披露）：网页检索<br>MiniMax speech-2.8-hd：zh 配音 · Chinese (Mandarin)_Radio_Host |
| [PowerPC 时代的麦金塔](eras/powerpc-macintosh/README.md) | 预览迭代 | WaterRun | MiniMax M4：取证、文案初稿、视觉设计、关键帧、配音候选、配乐小样、审片页、真实素材检索与登记、三维场景与运镜、配乐、音效、混音、预览<br>Claude Opus 5.5：视觉与场景重做、真实素材补充与对位、三维模型与布景、倒影与灯光、运镜、音效、混音、封面重做、预览 r2 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Warm_Girl、配音试听（5 个候选音色）<br>mcode-tools connector__matrix__audios_understand（模型未披露）：配音试听与配乐小样的转写与描述 |
| [AMD Go! 恐龙年代的AMD](eras/amd-early/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：史料核对、文案、视觉设计、配乐、联审页、动画、混音<br>Claude Opus 5.5：全片审查、画面与动画修订、预览 | MiniMax speech-2.8-hd：普通话旁白 |
| [AMD No! 农机年代的AMD](eras/amd-bulldozer-era/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：史料核对、文案、视觉设计、配乐、联审页、动画、混音<br>Claude Opus 5.5：全片审查、画面与动画修订、预览 | MiniMax speech-2.8-hd：普通话旁白 |
| [AMD Yes! 锐龙年代的AMD](eras/amd-ryzen/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：史料核对、文案、视觉设计、配乐、联审页、动画、混音<br>Claude Opus 5.5：全片审查、画面与动画修订、预览 | MiniMax speech-2.8-hd：普通话旁白 |
| [回顾：传统 Office 二进制格式](office-internals/office-binary-formats/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：取证、文案、视觉设计、场景、配乐、联审 | Microsoft neural TTS：配音 · zh-CN-YunxiNeural |
| [引入 OpenXML](office-internals/openxml/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：取证、文案、视觉设计、场景、配乐、联审 | Microsoft neural TTS：配音 · zh-CN-YunxiNeural |
| [Excel 的底层是什么样的？](office-internals/excel-internals/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：取证、文案、视觉设计、场景、配乐、联审 | Microsoft neural TTS：配音 · zh-CN-YunxiNeural |
| [Word 的底层是什么样的？](office-internals/word-internals/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：取证、文案、视觉设计、场景、配乐、联审 | Microsoft neural TTS：配音 · zh-CN-YunxiNeural |
| [PowerPoint 的底层是什么样的？](office-internals/powerpoint-internals/README.md) | 预览迭代 | WaterRun | GPT-6.3-Astra：取证、文案、视觉设计、场景、配乐、联审 | Microsoft neural TTS：配音 · zh-CN-YunxiNeural |
| [Lua源码全解析](source-code/lua-source/README.md) | 预览迭代 | WaterRun | GPT-6.1 Sol：源码测绘、取证<br>Claude Opus 5.5：分集拟定、补充取证、文案、视觉设计、配乐、画面修复、预览迭代<br>Gemini 4 Neon：文案审读、文案优化、视觉与前端优化、预览迭代<br>MiniMax M4：文案定稿、视觉实现、场景实现、声音、验收、画面修复、预览迭代<br>GPT-6.3-Astra：画面修复、布局优化、讲解节奏与源码导读、动作音效、预览迭代<br>Claude Opus 5.6：叙事与节奏重构、文案改稿、全片画面重绘、逐帧检修、预览迭代 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Crisp_Girl |
| [道交法中的路权](standalone/traffic-law-right-of-way/README.md) | 审稿 | WaterRun | Kimi K2.8：第 5–6 稿润色<br>型号未记录（经 Codex 客户端）：取证、立项、第 7 稿<br>Claude Opus 5.5：补充取证、中文文案<br>GPT-6 Astra：提示组织、源稿核对、反馈整合<br>Gemini 4 Argon：第 1–2 轮文案讨论 | 未登记 |
| [怎么打手枪？](standalone/pistol-shooting/README.md) | 取证 | WaterRun | 未登记 | 未登记 |
| [MiniScript：最简单的编程语言：语法设计和实现](standalone/miniscript-design/README.md) | 预览迭代 | WaterRun | GLM-5.4：立项、取证、实验、事实表、文案第 1 稿、关键帧、配音候选与配乐小样、审片页<br>MiniMax-M4：场景实现、配音合成、配乐、送审记录、自查与预览、文案第 2 稿至第 9 稿修订、真实素材的取得与整理 | WebSearch、WebFetch（模型未披露）：网页检索<br>MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Unrestrained_Young_Man<br>MiniMax 图像生成 · image-generation-h3：吉祥物关键帧（姿势表） |
| [两行代码，十年漏洞：Linux 内核 TCP 的致命缺陷](hot-topics/cve-2026-98432/README.md) | 已放弃 | WaterRun | 未登记 | 未登记 |

## 已发布视频

| 片 | 阶段 | 策划 | 模型与分工 | 服务与分工 |
|---|---|---|---|---|
| [一个数据库引擎是如何实现的？——从 MyISAM 说起](database-engines/myisam/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：旧版取证与文案（沿用）、补充取证与文案扩充、视觉设计与场景动画、配乐与声音、封面 | MiniMax speech-2.8-hd：旁白合成 |
| [一个数据库引擎是如何实现的？——事务性与现代化：InnoDB](database-engines/innodb/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、视觉、场景、配乐 | MiniMax speech-2.8-hd：旁白合成 |
| [一个数据库引擎是如何实现的？——学院派的正统：PostgreSQL](database-engines/postgresql/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、视觉、场景、配乐 | MiniMax speech-2.8-hd：旁白合成 |
| [一个数据库引擎是如何实现的？——小而强大：SQLite](database-engines/sqlite/README.md) | 已发布（冻结） | WaterRun | GPT-6.1 Sol：取证、实测与结构测绘、简报整理<br>Claude Opus 5.5：补充取证、文案、视觉设计、场景、配乐 | MiniMax speech-2.8-hd：旁白合成 |
| [一个数据库引擎是如何实现的？——OLAP的MergeTree和列式存储：ClickHouse](database-engines/clickhouse/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实测、文案、视觉设计、封面设计、配乐、文案修订、读法修正、场景修订（预览 r2–r10）、成片级自查<br>Claude Sonnet 5.5：文案修订、文案对抗审查、补充实测（合并）、关键帧、配乐小样、封面设计、审片页、配音合成、场景实现、配乐与混音、预览 r1 | MiniMax speech-2.8-hd：配音 |
| [一个数据库引擎是如何实现的？——不是SQL：MongoDB的WiredTiger](database-engines/mongodb/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、配音试听、配乐小样、视觉设计、对抗审读、场景实现、预览迭代、配乐<br>Claude Sonnet 5.5：场景实现、预览草稿 | MiniMax speech-2.8-hd：配音、配音试听<br>Whisper small：读音回听 |
| [一个数据库引擎是如何实现的？——内存里的键值对：Redis](database-engines/redis/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、配音试听、配乐小样、视觉设计、场景实现、配乐、混音、自查<br>Claude Fable 5.2：取证、文案<br>MiniMax M4：视觉设计、场景实现、镜头与节奏、混音、自查 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Sincere_Adult |
| [120 秒关于什么是 2FA，以及它是怎么工作的](in-seconds/two-factor-auth/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、翻译、视觉、场景、配乐、封面、审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成<br>Whisper small：读音回听<br>WebSearch、WebFetch（模型未披露）：网页检索 |
| [200 秒了解 Lean 4：什么是形式化证明，以及它为什么可靠](in-seconds/lean4/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、翻译、视觉、场景、配乐、封面、审查<br>GPT-6（型号未记录）：收尾复核、局部重渲、封装与交付记录 | Microsoft Edge 在线语音（模型未披露）：旁白合成<br>Whisper small：读音回听<br>WebSearch、WebFetch（模型未披露）：网页检索 |
| [150 秒了解 LLM 的 Dense 和 MoE：稠密模型与混合专家模型](in-seconds/dense-vs-moe/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、翻译、视觉、场景、配乐、审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成<br>Whisper small：读音回听<br>WebSearch、WebFetch（模型未披露）：网页检索 |
| [128 秒关于 Tmux：是什么，怎么用，如何实现的](in-seconds/tmux/README.md) | 已发布（冻结） | WaterRun | DeepSeek V4.1 Flash 1017：事实测绘、实验、叙事测绘<br>Grok 4.7：第 1–4 轮旁白<br>Claude Opus 5.5：第 5 轮旁白、场景、封面、混音、成片与审查 | MiniMax speech-2.8-hd：旁白合成 |
| [192 秒了解虚拟机：第一类、第二类与进程虚拟机](in-seconds/virtual-machine-types/README.md) | 已发布（冻结） | WaterRun | GPT-6.2-Sol：取证、文案、视觉设计、配乐小样、审片页<br>Claude Opus 5.5：文案诘问与第 2–9 稿、取证复核、关键帧补画、配乐「金属机架」、审片页第 2 版与定稿陈列页、场景实现、混音与预览<br>Claude Fable 5.2：第 10–11 稿（主例子改用 VMware）、VMware 取证、徽标铭牌、第一类与对比两场重做、预览 r7 与成片 | Microsoft neural TTS：配音 · zh-CN-YunxiNeural、音色试听 · 5 个中文音色<br>Whisper small：读音回听 |
| [150 秒了解 Agent 的手：Harness](in-seconds/harness/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、视觉设计、场景、配乐、音效、封面 | MiniMax speech-2.8-hd（音色 Chinese (Mandarin)_Crisp_Girl）：旁白配音<br>DeepSeek deepseek-flash（经 DeepSeek API）：实验中被调用的模型<br>制作会话自带的 WebSearch、WebFetch（内部所用模型未披露）：取证时查找与摘录原始来源 |
| [200 秒了解 Web 登录机制：怎么验证你是你](in-seconds/web-login/README.md) | 已发布（冻结） | WaterRun | DeepSeek V4.1 Flash 1017：事实测绘、叙事测绘、第 1–6 稿文案<br>Claude Opus 5.5：第 7–11 稿文案、英文、实验、视觉、场景、配乐、成片与审查 | MiniMax speech-2.8-hd：旁白合成<br>Whisper small：读音回听<br>Web Fetch（模型未披露）：网页检索 |
| [96 秒了解 HTTP 状态码](in-seconds/http-status-codes/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：zh 视觉设计 / en Visual design、zh 场景与动画 / en Scenes & animation、zh 配乐与音效 / en Music & sound、zh 读法与音色选择 / en Readings & voice choice、zh 取证补充 / en Additional research、zh 封面 / en Cover、zh 渲染与验收 / en Render & review<br>Gemini 4 Argon：文案<br>MiniMax M3.1 Flash：取证、实验、事实表、开工反馈应用 | MiniMax speech-2.8-hd：zh 配音 / en Narration<br>Whisper small：zh 读音回听 / en Pronunciation check |
| [128 秒了解内存是怎么工作的，以及它为什么这么快](in-seconds/how-ram-works/README.md) | 已发布（冻结） | WaterRun | Gemini 4 Neon：立项与简报、取证与实验、文案、视觉设计、场景实现、配乐与声音、自查与预览 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Gentle_Senior、配音试听（5 个候选音色） |
| [120 秒搞懂 PHP 是如何呈现出一个网站的](in-seconds/php/README.md) | 已发布（冻结） | WaterRun | MiniMax M4：取证、文案、视觉、场景、配乐 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Kind-hearted_Antie、配音试听（5 个候选音色）<br>mcode-tools connector__matrix__audios_understand（模型未披露）：配音与混音的回听 |
| [150秒认识五大主流配置文件](in-seconds/config-file-formats/README.md) | 已发布（冻结） | WaterRun | Gemini 4 Argon：文案、逐句画面设计<br>Claude Opus 5.5：事实核查与改稿、画面实现、配乐 | Microsoft Edge 在线语音（模型未披露）：旁白合成 |
| [128秒认识冯·诺伊曼架构](in-seconds/von-neumann/README.md) | 已发布（冻结） | WaterRun | Gemini 4 Argon：文案初稿、逐句画面初稿<br>Claude Opus 5.5：取证、文案修改、视觉设计、场景实现、配乐、音效、验收 | Microsoft neural TTS：配音 · zh-CN-YunyangNeural |
| [100 秒速通 IPv4](in-seconds/ipv4/README.md) | 已发布（冻结） | WaterRun | Kimi K3.1 Pro：简报、取证、实验、文案初稿、视觉候选、配音候选、配乐小样、审片页<br>Claude Opus 5.5：文案重写、补充取证、视觉设计、场景动画、配乐、配音、审片页、成片 | 未登记 |
| [192秒了解RDP: Windows远程的优雅实现](in-seconds/rdp/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：简报、取证、实验、文案、视觉设计、场景、配乐、音效、审片页、成片 | MiniMax speech-2.8-hd（音色 male-qn-daxuesheng）：旁白配音<br>制作会话自带的 WebSearch、WebFetch（内部所用模型未披露）：取证时查找与摘录原始来源 |
| [150 秒速通 GitHub 协作：为什么要 Fork、开分支、再提 PR](in-seconds/github-collaboration/README.md) | 已发布（冻结） | WaterRun | Qwen 4 Max Preview：取证、文案草稿<br>Claude Opus 5.5：补充取证、文案、配音、视觉与动画、配乐与音效 | MiniMax speech-2.8-hd（音色 Chinese (Mandarin)_Warm_Girl）：旁白配音 |
| [120 秒了解量化：让模型变小的方式和代价](in-seconds/quantization/README.md) | 已发布（冻结） | WaterRun | Claude Sonnet 5.5：片单迁移、立项建骨架、简报、观众诘问<br>Claude Opus 5.5：取证、实验、数据生成、配乐小样、叙事与文案修改、视觉重做、场景实现、配音合成<br>Claude Fable 5.2：中文文案、独立审读、关键帧、审片页<br>Claude Haiku 5.5：实现、配乐、配音合成<br>Qwen-4-Max-Preview：全面返修、闪烁与过渡修复、视觉重制、文案修改 | MiniMax speech-2.8-hd：配音 |
| [96秒了解TTFT(首Token延迟)](in-seconds/ttft/README.md) | 已发布（冻结） | WaterRun | GPT-6.1-Terra：取证、首版文案、配乐方向<br>Claude Sonnet 5.5：文案、画面、基建、配乐脚本、动画修订<br>Claude Haiku 5.5：场景实现、配音执行、音效、预览 | Microsoft neural TTS：配音 · zh-CN-XiaoyiNeural<br>Whisper small：读音回听 |
| [128秒搞明白SVN: 中心化的代码管理](in-seconds/svn/README.md) | 已发布（冻结） | WaterRun | GPT-6.3 Astra：取证、文案初稿、审片页、视觉方向设计、配乐小样<br>Gemini 4 Neon：实验与文案修订、场景实现、配乐与混音、自查与预览<br>MiniMax M4：文案修订与重配、场景重构、画面缺陷修复、自查与预览 | MiniMax speech-2.8-hd：配音 · male-qn-jingying-jingpin |
| [100秒了解Windows沙盒: 系统自带的便携VM](in-seconds/windows-sandbox/README.md) | 已发布（冻结） | WaterRun | GPT-6.2 Astra：首稿取证与文案、审片页<br>Claude Opus 5.5：补充取证、第 2、3 稿文案、视觉与场景、配乐与音效 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Warm_Bestie |
| [luainstaller：把 Lua 脚本交给没有 Lua 的人](open-source-projects/luainstaller/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、翻译、视觉、场景、配乐、审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成 |
| [隐藏 14 年的致命 RCE：PHP2Shell 漏洞是什么和影响](hot-topics/php2shell/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、视觉设计、场景实现、配乐 | MiniMax speech-2.8-hd：配音 |
| [古代来的 Shell：Windows 批处理（.bat）](standalone/windows-batch/README.md) | 已发布（冻结） | WaterRun | Claude（型号未记录）：取证、文案、视觉系统、任务书<br>DeepSeek（型号未记录）：场景、声音编排、封面、渲染与审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成 |
| [OpenClaw, Hermes 和实现](standalone/openclaw-hermes/README.md) | 已发布（冻结） | WaterRun | Claude Sonnet 5.5：取证、第一版文案与场景<br>Claude Opus 5.5：改版文案、视觉、场景、配乐、审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成<br>Whisper small：读音回听 |
| [10 年代的电商网站管理后台是什么样的？OpenCart 1.5 时代典型网页管理后端](standalone/opencart-1-5-admin/README.md) | 已发布（冻结） | WaterRun | GPT-6（型号未记录）：选题前预研<br>GPT-6 Astra：深入测绘、脱敏验证、第 2–3 稿文案、交接<br>Claude Opus 5.5：实验、取证、第 1 稿文案、视觉、场景、配音接入、成片与审查 | MiniMax speech-2.8-hd：旁白合成 |
| [OpenClaw 和 OpenCode 的 v2 大改：我们从过去一年的 Agent 工程化学习到了什么](standalone/openclaw-opencode-v2/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、翻译、视觉、场景、配乐、封面、审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成<br>Whisper small：读音回听 |
| [从 WSL 1 到 WSL 2，再到「WSL 3」](standalone/wsl/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、翻译、视觉、场景、审查 | Microsoft Edge 在线语音（模型未披露）：旁白合成 |
| [垃圾回收的艺术](standalone/garbage-collection/README.md) | 已发布（冻结） | WaterRun | DeepSeek V4.1 Flash 1017：事实测绘、实验、叙事测绘<br>Claude Fable 5.1：原始文献复核、补充实验<br>Gemini 4 Argon：第 8 稿文案<br>MiniMax M3.1 Flash：第 8 稿落盘与核对、交接<br>Claude Opus 5.5：配音、视觉、场景、配乐、英文译稿、封面、成片与审查 | MiniMax speech-2.8-hd：旁白合成 |
| [CoT：先思考，再回答](standalone/chain-of-thought/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、视觉设计、场景实现、配乐<br>Gemini 4 Argon：文案诘问 | MiniMax speech-2.8-hd：配音<br>Whisper small（faster-whisper）：读音回听 |
| [既能做服务又能嵌入式，数据库小众的第三选择：Firebird](standalone/firebird/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、实验、文案、视觉与封面、场景、配乐、混音 | MiniMax speech-2.8-hd：旁白合成 |
| [OpenAI 发布 Pando：为什么 AI 巨头都在重造 Git？](hot-topics/pando/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、视觉与动画、配乐、封面 | MiniMax speech-2.8-hd（冷淡学长）：配音 |
| [DeepSeek Harness Uncensored：更自由的探索未至之境](open-source-projects/deepseek-harness-uncensored/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案初稿、事实核对、视觉设计、场景实现、配乐 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Warm_Bestie<br>Whisper small：读音回听 |
| [200 秒了解正则表达式](in-seconds/regex/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.5：取证、文案、事实核查、视觉设计、配乐、实现、混音<br>MiniMax M4：文案（第 3 稿）、事实核查、视觉设计、实现、配乐、混音、验收 | MiniMax speech-2.8-hd：配音（male-qn-qingse-jingpin）<br>Whisper small：读音回听<br>音频理解工具（模型未披露）：读音与混音回听 |
| [120 秒速通｜Computer Use 是怎么控制你的电脑的？](in-seconds/computer-use/README.md) | 已发布（冻结） | WaterRun | GPT-6.3 Astra：取证、文案、实验、三维建模、动画、配乐、混音 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Sweet_Lady |
| [yaca：给老 Windows 准备的 Coding Agent](open-source-projects/yaca/README.md) | 已发布（冻结） | WaterRun | Claude Opus 5.6：zh 取证 / en Research、zh 文案初稿 / en First script draft、zh 画面设计与实现 / en Visual design and implementation、zh 真机录像 / en Real-machine recording、zh 编曲、音效与混音 / en Arrangement, sound effects and mixing、zh 自审 / en Self-review<br>Kimi K3.2 Flash：zh 文案整理与界面段补写 / en Script editing and UI section、zh 配音选型与配音合成 / en Voice selection and synthesis、zh 配乐作曲与程序合成 / en Music composition and synthesis<br>MiniMax M4：zh r5 修改：文案、读法与停顿 / en r5 revisions: script, pronunciation and pauses、zh 英文文案重译 / en English script rewrite、zh 画面英文化与封面 / en On-screen English and covers、zh 配音补配与成片 / en Voiceover and final cuts | MiniMax speech-2.8-hd：zh 配音 / en Voiceover |
| [DeepSeek Harness Uncensored 12 月更新汇总：一个月十版进化](open-source-projects/dshu-2026-12-update/README.md) | 已发布（冻结） | WaterRun | Gemini 4 Neon：取证、事实核对、视觉设计、场景实现、配乐 | MiniMax speech-2.8-hd：配音 · Chinese (Mandarin)_Warm_Bestie<br>Whisper small：读音回听 |
| [DeepSeek Harness Uncensored 现已支持 Android](open-source-projects/dshu-android/README.md) | 已发布（冻结） | WaterRun | Kimi K3.2 Flash：取证核对、文案草稿、初版视觉与场景、配乐、配音适配<br>Gemini 4 Neon：写实视觉重塑、全片场景重写、停顿节奏调校、封面重制<br>Claude Opus 5.6：三维机身与动效、界面录制、全片场景重制、配乐重排、封面 | MiniMax 矩阵 TTS（模型未披露）：配音 · Chinese (Mandarin)_Warm_Bestie<br>Whisper small：读音回听 |

## 整理与取舍

清理候选按上面的模型与分工定位，由策划者指定范围。已发布片按[发布后冻结](../docs/guides/release.md#发布后冻结)处理；生成物清理先预览、归档并校验。
