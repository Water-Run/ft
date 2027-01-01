# 文案校对稿 · yaca: A Coding Agent for Old Windows

- 语言：en
- 内容 SHA-256：`4ec08f09333e5efb8fb597604ed428c83da81588cdc1625cba9e21a00ebca3a7`
- 状态：交审稿；本文件不代表人工已确认。
- 首次导出预估总时长：793.8 秒。
- 时间为首次导出时按字数估算；停顿调整后查看 timeline.js，配音实测以 timing 文件为准。
- 目标观众、主问题、逐章答案及舍弃材料：[本片 README](../README.md)。
- 事实、条件与推断：[FACTS.md](../research/FACTS.md)，按句号定位。
- 意见与逐项处理：[校对记录](NOTES.md)。

直接反馈句号、问题与建议即可；制作者修改 script.js 后重新导出。

写稿与交审前读一遍本阶段的经验规则：`node kit/tools/lessons.js show --stage script`。

## 连贯阅读

先通读问题、解释与章节推进，再到逐句表定位意见。下文按源稿顺序连接字幕，保留原文字与标点；不含静默 cue。口播读法与停顿另按配音规则核对。

### open · 无章节卡

There are more Coding Agents on the market than you can count. Almost every model lab has its own, and open-source ones abound. Yet most of them share a strikingly similar tech stack, and mostly require modern Windows, Windows 10 1809 or newer. As for old Windows still common in business and government, like Win7, or Vista and XP lacking modern HTTPS, they sit in a forgotten corner. The mainstream advice is somehow to set up SSH and control them from a modern machine. For someone used to directing an Agent to run a computer, just setting up SSH on these old machines, one hand photographing the screen for your phone, the other doing manual steps, feels too retro. It’s already 2027.

### what · 无章节卡

Meet yaca, Yet Another Coding Agent. Just as that delightfully dated name suggests, yaca is built for old Windows, designed to work as far back as Windows 2000. A portable 7.2 MB exe is all of yaca. Double-click, set up a model, and use it. No installation. It even bundles the TLS implementation and root certificates, so a freshly reinstalled machine with factory networking can still connect straight to the modern web. Look at the animated logo; the sharp-eyed can probably guess: It’s written in C and Lua. packed into one small exe by LuaInstaller. Simplicity is yaca’s design principle, but simple does not mean crude. It does not cut features just to shrink the binary. A full Markdown renderer, a viewer with line numbers and highlighting, an archive extractor, a repo viewer that works without Git, /btw side questions without interrupting, 21 synthesized notification sounds, and even an offline illustrated manual on F1, styled like the software of that era, all packed inside those 7.2 MB. As a general Agent, yaca can handle long development jobs. But since it is more often used for maintenance, like setting up SSH on an old PC, to reach the full Agent on a modern machine, it deliberately omits subagents to keep things simple. No sandbox either.

### lua · 无章节卡

Just as the logo hints, yaca even bundles a full Lua 5.5 interpreter. Server 2008’s bundled PowerShell is still version 1.0, XP usually has no PowerShell at all, leaving only CMD, nearly 40 years old. Making the model wrestle with CMD every day is pointless; just use its built-in Lua. Bundled libraries handle regex, SQLite, CSV and XML, and query the registry, services, processes and event logs, without relying on the host’s script environment. To count daily backup failures over a month, the model runs a Lua script locally and brings back only results. No need to pay per token for it to count.

### task · 无章节卡

This is Windows Server 2008, not R2, from the same generation as Vista. Launch Codex on it and it fails with "entry point not found": It imports ResizePseudoConsole, part of the ConPTY APIs, which arrived ten years later in Windows 10 1809. As a modern Agent, its exe is over 350 MB, nearly fifty times larger, while yaca is 7.2 MB and opens on a double-click. Drag a folder onto yaca.exe and it becomes the workspace. Setting up a model is just as easy. Click Connect Model. Providers like DeepSeek, Qwen, Kimi and GLM all have ready-made presets, Protocol and endpoint are already filled in. Pick a model, enter your API key, test, save, and go. Both OpenAI-compatible and Anthropic Messages APIs work, including models hosted inside your intranet. There are three ways to store an API key. For one fixed PC, choose Windows protection. It uses built-in DPAPI with no extra password, but the key is bound to this machine and this account. For a USB drive on the move, choose password encryption, so a password unlocks it on another PC. Plain text is easy to edit in Notepad, but others can read it in Notepad too — mainly for the wealthy and generously selfless. There are four permission modes. Std is the default, in theory most used, working much like Auto approval; Readonly only reads; Yolo is in practice the one you use most, at your own risk; and User, with your own rules. But none of these can exceed your Windows account rights: if the account cannot write a folder, neither can Yolo. Windows does not care which button you clicked. By default, yaca runs as a regular user. When you need admin rights, choose Restart as Administrator in settings, pass UAC, and a shield appears on the right of the tab bar. Now to work. Still on this Server 2008, a backup failed, leaving a three-line backup.log. Drag the folder in and ask why the backup failed. yaca reads the log: line 2 says access to orders.zip was denied, and the backup stopped one second later. It suggests checking the scheduled task account first. Three lines you can read yourself. With thirty thousand lines, the model writes Lua to count them locally. Its Windows version, whether PowerShell exists, and the code page, yaca tells the model automatically, "This is XP, no PowerShell, stop trying" — you never have to repeat it.

### full · 无章节卡

After all that, a quick look at the interface itself. The whole window is classic Windows software: On top are File, Edit, View, Chat, Tools, Settings and Help menus, Below is a browser-like tab bar: plus adds, cross closes, drag to reorder, Tasks in different tabs can run simultaneously. The top-right icon opens settings, and clicking it again returns to your previous tab. The left column is the navigation bar. Ctrl+B collapses it. Above is Recent and Marked, Ctrl+D marks chats to stay on top; Below is the workspace tree, grouping chats by folder. For running tasks, the path up to the drive letter lights up: amber for waiting approval, red for failure, so you spot blockages at a glance. The main area on the right is the chat. Small text beside the title lists context share, step count, tokens and file size. Tool calls expand to check the raw output. If it answers without tool calls, it honestly notes: answered, not verified by tools. Hover over code for Copy Code, or over a message for token Info. In the bottom input box, plus adds files and Ctrl+V pastes screenshots. S, R, Y and U beside it are the four modes, and the active one shows its full name; Next are model and thinking level pickers, then the blue Send button. Type a slash for all commands, Tab to autocomplete. To chime in mid-task: Enter steers, joining the next step; Ctrl+Enter inserts, interrupting the current step now; Alt+Enter queues until done, all remappable in settings. Pressing Esc twice stops the current task. For a side question, type /btw to open a small side window, never interrupting the main task, and gone when closed. Tools menu pages also open inside tabs. The shell page runs commands manually, keeping directory and history across shells; The Lua page runs hand-written scripts; Check Syntax only checks. The code viewer is read-only, with line numbers, highlighting and encoding, and offers Open in Notepad for edits. Plus Markdown, Git repo and archive viewers. Esc closes these tool tabs. Settings are grouped by category; starred items apply on restart, most right away. By default it switches to light at 7:15 a.m. local time and to dark at 6:45 p.m., regardless of system dark mode — Windows 2000 never heard of such a thing. Even the logo shows live status: for example, the satellite orbits while waiting, the planet talks for main replies, the satellite for side questions, and it stops while waiting for your approval.

### stack · 无章节卡

This is an ASUS K0X. Never mind what it is: a Win8 tablet, a relic of its day. It runs a chip an Atom Z2760 with no out-of-order execution at all, 2 GB of LPDDR2 RAM, and eMMC storage at a fraction of NVMe speed, performance nothing short of astonishing: single-core might lose to a 2000-era Pentium III, a PowerVR SGX GPU in the iPhone 4s family, at only two-thirds of its power. Windows 10 caps out at 1607, never reaching 1809. By rights, no modern Coding Agent belongs here. Pure e-waste. But now there is yaca. Take a freshly reset unit of this tablet: 14-year-old networking can’t reach today’s internet. Run yaca.exe from a USB stick: its own TLS and root certificates open up web pages and downloads, then it looks things up and runs commands, Even on this feeble hardware, it finished basic environment setup smoothly. The CPU is very slow, but yaca is light, like Lua. Windows, networking and processes near the metal are C; interface logic, chat and the Agent loop above are Lua. Windows, menus and edit boxes use native controls, while buttons, labels and icons are drawn in GDI. Logo frames are drawn whole and written at once, updating only that small area and pausing off-tab. Its floor is i686, the 1995 Pentium Pro; the 32-bit exe runs on both 32- and 64-bit Windows. On that 2008 server, reopening takes about 0.2s to type, with idle memory around 15 MB.

### usb · 无章节卡

Carrying it around is just as easy. Settings and chats live in the data folder beside the exe. Copy yaca.exe and that folder onto a USB drive. E: at home, F: on site — no problem, conversations still find their folders. The updater only checks; it never installs, so you download the new exe from GitHub Releases yourself. In theory, yaca shouldn’t update often anyway, which fits a maintenance tool’s design. Plug in, double-click, DeepSeek’s latest V4.1 Flash 1214 runs right away on this old system.

### data · 无章节卡

By default, all of yaca’s data sits in __yaca__ beside the exe. config.ini is the settings file. CONTEXT holds the chats, in folders that mirror your disk: chats about C:\Logs are the XML files in CONTEXT\C\Logs. The .txt files in LOG are run logs. Chats can be backed up automatically; turn it on in Settings.

### outro · 无章节卡

yaca is open source under GPL-3.0 on GitHub. yaca: Yet Another Coding Agent.

## 逐句校对

### open · 无章节卡

预估 58.3 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c001 | There are more Coding Agents on the market than you can count. |
| c002 | Almost every model lab has its own, and open-source ones abound. |
| c003 | Yet most of them share a strikingly similar tech stack, |
| c004 | and mostly require modern Windows, Windows 10 1809 or newer. |
| c005 | As for old Windows still common in business and government, |
| c006 | like Win7, or Vista and XP lacking modern HTTPS, |
| c007 | they sit in a forgotten corner. |
| c008 | The mainstream advice is somehow to set up SSH |
| c009 | and control them from a modern machine. |
| c010 | For someone used to directing an Agent to run a computer, |
| c011 | just setting up SSH on these old machines, |
| c012 | one hand photographing the screen for your phone, the other doing manual steps, |
| c013 | feels too retro. It’s already 2027. |

### what · 无章节卡

预估 99.0 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c014 | Meet yaca, Yet Another Coding Agent. |
| c015 | Just as that delightfully dated name suggests, |
| c016 | yaca is built for old Windows, |
| c017 | designed to work as far back as Windows 2000. |
| c018 | A portable 7.2 MB exe is all of yaca. |
| c019 | Double-click, set up a model, and use it. No installation. |
| c020 | It even bundles the TLS implementation and root certificates, |
| c021 | so a freshly reinstalled machine with factory networking |
| c022 | can still connect straight to the modern web. |
| c023 | Look at the animated logo; the sharp-eyed can probably guess: |
| c024 | It’s written in C and Lua. |
| c025 | packed into one small exe by LuaInstaller. |
| c026 | Simplicity is yaca’s design principle, |
| c027 | but simple does not mean crude. |
| c028 | It does not cut features just to shrink the binary. |
| c029 | A full Markdown renderer, a viewer with line numbers and highlighting, |
| c030 | an archive extractor, a repo viewer that works without Git, |
| c031 | /btw side questions without interrupting, |
| c032 | 21 synthesized notification sounds, |
| c033 | and even an offline illustrated manual on F1, |
| c034 | styled like the software of that era, |
| c035 | all packed inside those 7.2 MB. |
| c036 | As a general Agent, yaca can handle long development jobs. |
| c037 | But since it is more often used for maintenance, |
| c038 | like setting up SSH on an old PC, |
| c039 | to reach the full Agent on a modern machine, |
| c040 | it deliberately omits subagents to keep things simple. No sandbox either. |

### lua · 无章节卡

预估 50.2 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c041 | Just as the logo hints, |
| c042 | yaca even bundles a full Lua 5.5 interpreter. |
| c043 | Server 2008’s bundled PowerShell is still version 1.0, |
| c044 | XP usually has no PowerShell at all, |
| c045 | leaving only CMD, nearly 40 years old. |
| c046 | Making the model wrestle with CMD every day is pointless; |
| c047 | just use its built-in Lua. |
| c048 | Bundled libraries handle regex, SQLite, CSV and XML, |
| c049 | and query the registry, services, processes and event logs, |
| c050 | without relying on the host’s script environment. |
| c051 | To count daily backup failures over a month, |
| c052 | the model runs a Lua script locally and brings back only results. |
| c053 | No need to pay per token for it to count. |

### task · 无章节卡

预估 188.4 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c054 | This is Windows Server 2008, not R2, |
| c055 | from the same generation as Vista. |
| c056 | Launch Codex on it and it fails with "entry point not found": |
| c057 | It imports ResizePseudoConsole, |
| c058 | part of the ConPTY APIs, |
| c059 | which arrived ten years later in Windows 10 1809. |
| c060 | As a modern Agent, its exe is over 350 MB, |
| c061 | nearly fifty times larger, |
| c062 | while yaca is 7.2 MB and opens on a double-click. |
| c063 | Drag a folder onto yaca.exe and it becomes the workspace. |
| c064 | Setting up a model is just as easy. Click Connect Model. |
| c065 | Providers like DeepSeek, Qwen, Kimi and GLM |
| c066 | all have ready-made presets, |
| c067 | Protocol and endpoint are already filled in. |
| c068 | Pick a model, enter your API key, test, save, and go. |
| c069 | Both OpenAI-compatible and Anthropic Messages APIs work, |
| c070 | including models hosted inside your intranet. |
| c071 | There are three ways to store an API key. |
| c072 | For one fixed PC, choose Windows protection. |
| c073 | It uses built-in DPAPI with no extra password, |
| c074 | but the key is bound to this machine and this account. |
| c075 | For a USB drive on the move, choose password encryption, |
| c076 | so a password unlocks it on another PC. |
| c077 | Plain text is easy to edit in Notepad, |
| c078 | but others can read it in Notepad too — |
| c079 | mainly for the wealthy and generously selfless. |
| c080 | There are four permission modes. |
| c081 | Std is the default, in theory most used, |
| c082 | working much like Auto approval; |
| c083 | Readonly only reads; |
| c084 | Yolo is in practice the one you use most, |
| c085 | at your own risk; |
| c086 | and User, with your own rules. |
| c087 | But none of these can exceed your Windows account rights: |
| c088 | if the account cannot write a folder, neither can Yolo. |
| c089 | Windows does not care which button you clicked. |
| c090 | By default, yaca runs as a regular user. |
| c091 | When you need admin rights, choose Restart as Administrator in settings, |
| c092 | pass UAC, and a shield appears on the right of the tab bar. |
| c093 | Now to work. Still on this Server 2008, |
| c094 | a backup failed, leaving a three-line backup.log. |
| c095 | Drag the folder in and ask why the backup failed. |
| c096 | yaca reads the log: line 2 says access to orders.zip was denied, |
| c097 | and the backup stopped one second later. |
| c098 | It suggests checking the scheduled task account first. |
| c099 | Three lines you can read yourself. With thirty thousand lines, |
| c100 | the model writes Lua to count them locally. |
| c101 | Its Windows version, whether PowerShell exists, |
| c102 | and the code page, |
| c103 | yaca tells the model automatically, |
| c104 | "This is XP, no PowerShell, stop trying" — |
| c105 | you never have to repeat it. |

### full · 无章节卡

预估 189.2 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c106 | After all that, a quick look at the interface itself. |
| c107 | The whole window is classic Windows software: |
| c108 | On top are File, Edit, View, |
| c109 | Chat, Tools, Settings and Help menus, |
| c110 | Below is a browser-like tab bar: plus adds, |
| c111 | cross closes, drag to reorder, |
| c112 | Tasks in different tabs can run simultaneously. |
| c113 | The top-right icon opens settings, |
| c114 | and clicking it again returns to your previous tab. |
| c115 | The left column is the navigation bar. Ctrl+B collapses it. |
| c116 | Above is Recent and Marked, |
| c117 | Ctrl+D marks chats to stay on top; |
| c118 | Below is the workspace tree, grouping chats by folder. |
| c119 | For running tasks, the path up to the drive letter lights up: |
| c120 | amber for waiting approval, red for failure, |
| c121 | so you spot blockages at a glance. |
| c122 | The main area on the right is the chat. |
| c123 | Small text beside the title lists context share, |
| c124 | step count, tokens and file size. |
| c125 | Tool calls expand to check the raw output. |
| c126 | If it answers without tool calls, |
| c127 | it honestly notes: answered, not verified by tools. |
| c128 | Hover over code for Copy Code, |
| c129 | or over a message for token Info. |
| c130 | In the bottom input box, plus adds files and Ctrl+V pastes screenshots. |
| c131 | S, R, Y and U beside it are the four modes, |
| c132 | and the active one shows its full name; |
| c133 | Next are model and thinking level pickers, then the blue Send button. |
| c134 | Type a slash for all commands, Tab to autocomplete. |
| c135 | To chime in mid-task: |
| c136 | Enter steers, joining the next step; |
| c137 | Ctrl+Enter inserts, interrupting the current step now; |
| c138 | Alt+Enter queues until done, all remappable in settings. |
| c139 | Pressing Esc twice stops the current task. |
| c140 | For a side question, type /btw to open a small side window, |
| c141 | never interrupting the main task, and gone when closed. |
| c142 | Tools menu pages also open inside tabs. |
| c143 | The shell page runs commands manually, |
| c144 | keeping directory and history across shells; |
| c145 | The Lua page runs hand-written scripts; Check Syntax only checks. |
| c146 | The code viewer is read-only, with line numbers, highlighting and encoding, |
| c147 | and offers Open in Notepad for edits. |
| c148 | Plus Markdown, Git repo and archive viewers. |
| c149 | Esc closes these tool tabs. |
| c150 | Settings are grouped by category; |
| c151 | starred items apply on restart, most right away. |
| c152 | By default it switches to light at 7:15 a.m. local time |
| c153 | and to dark at 6:45 p.m., |
| c154 | regardless of system dark mode — |
| c155 | Windows 2000 never heard of such a thing. |
| c156 | Even the logo shows live status: |
| c157 | for example, the satellite orbits while waiting, |
| c158 | the planet talks for main replies, the satellite for side questions, |
| c159 | and it stops while waiting for your approval. |

### stack · 无章节卡

预估 124.2 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c160 | This is an ASUS K0X. Never mind what it is: |
| c161 | a Win8 tablet, a relic of its day. |
| c162 | It runs a chip |
| c163 | an Atom Z2760 with no out-of-order execution at all, |
| c164 | 2 GB of LPDDR2 RAM, |
| c165 | and eMMC storage at a fraction of NVMe speed, |
| c166 | performance nothing short of astonishing: |
| c167 | single-core might lose to a 2000-era Pentium III, |
| c168 | a PowerVR SGX GPU in the iPhone 4s family, |
| c169 | at only two-thirds of its power. |
| c170 | Windows 10 caps out at 1607, never reaching 1809. |
| c171 | By rights, no modern Coding Agent belongs here. |
| c172 | Pure e-waste. |
| c173 | But now there is yaca. |
| c174 | Take a freshly reset unit of this tablet: |
| c175 | 14-year-old networking can’t reach today’s internet. |
| c176 | Run yaca.exe from a USB stick: |
| c177 | its own TLS and root certificates open up web pages and downloads, |
| c178 | then it looks things up and runs commands, |
| c179 | Even on this feeble hardware, |
| c180 | it finished basic environment setup smoothly. |
| c181 | The CPU is very slow, but yaca is light, like Lua. |
| c182 | Windows, networking and processes near the metal are C; |
| c183 | interface logic, chat and the Agent loop above are Lua. |
| c184 | Windows, menus and edit boxes use native controls, |
| c185 | while buttons, labels and icons are drawn in GDI. |
| c186 | Logo frames are drawn whole and written at once, |
| c187 | updating only that small area and pausing off-tab. |
| c188 | Its floor is i686, the 1995 Pentium Pro; |
| c189 | the 32-bit exe runs on both 32- and 64-bit Windows. |
| c190 | On that 2008 server, reopening takes about 0.2s to type, |
| c191 | with idle memory around 15 MB. |

### usb · 无章节卡

预估 41.4 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c192 | Carrying it around is just as easy. |
| c193 | Settings and chats live in the data folder beside the exe. |
| c194 | Copy yaca.exe and that folder onto a USB drive. |
| c195 | E: at home, F: on site — no problem, |
| c196 | conversations still find their folders. |
| c197 | The updater only checks; it never installs, |
| c198 | so you download the new exe from GitHub Releases yourself. |
| c199 | In theory, yaca shouldn’t update often anyway, |
| c200 | which fits a maintenance tool’s design. |
| c201 | Plug in, double-click, |
| c202 | DeepSeek’s latest V4.1 Flash 1214 |
| c203 | runs right away on this old system. |

### data · 无章节卡

预估 25.9 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| d1 | By default, all of yaca’s data sits in __yaca__ beside the exe. |
| d2 | config.ini is the settings file. |
| d3 | CONTEXT holds the chats, in folders that mirror your disk: |
| d4 | chats about C:\Logs are the XML files in CONTEXT\C\Logs. |
| d5 | The .txt files in LOG are run logs. |
| d6 | Chats can be backed up automatically; turn it on in Settings. |

### outro · 无章节卡

预估 6.9 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c204 | yaca is open source under GPL-3.0 on GitHub. |
| c205 | yaca: Yet Another Coding Agent. |

### credits · 无章节卡

预估 10.3 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| credits | （无旁白；画面停留） |

## 交审核对

- 标题、开头和结尾回答同一个问题。
- 术语第一次出现有解释；因果、适用范围、版本和数字对应 FACTS.md。
- 根据句号逐条核对译文，记录简化与推断；片尾名单留足阅读时间。
- 有疑问的地方逐条写入 NOTES.md，关闭意见后由指定校对者明确确认。
