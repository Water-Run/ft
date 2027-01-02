# 文案校对稿 · yaca: A Coding Agent for Old Windows

- 语言：en
- 内容 SHA-256：`1a116dbca25f7c50c76d6fb61104e763b49c2613f770a7c16d26fbad2d479c65`
- 状态：交审稿；本文件不代表人工已确认。
- 首次导出预估总时长：878.8 秒。
- 时间为首次导出时按字数估算；停顿调整后查看 timeline.js，配音实测以 timing 文件为准。
- 目标观众、主问题、逐章答案及舍弃材料：[本片 README](../README.md)。
- 事实、条件与推断：[FACTS.md](../research/FACTS.md)，按句号定位。
- 意见与逐项处理：[校对记录](NOTES.md)。

直接反馈句号、问题与建议即可；制作者修改 script.js 后重新导出。

写稿与交审前读一遍本阶段的经验规则：`node kit/tools/lessons.js show --stage script`。

## 连贯阅读

先通读问题、解释与章节推进，再到逐句表定位意见。下文按源稿顺序连接字幕，保留原文字与标点；不含静默 cue。口播读法与停顿另按配音规则核对。

### open · 无章节卡

There are more coding agents on the market than you can count. Nearly every model lab ships its own, and open-source ones abound. Yet most of them share a strikingly similar tech stack: almost all of them need modern Windows, Windows 10 1809 or newer. And the old Windows that still run so much business and government work, Win7, or Vista and XP, which don't even have complete modern HTTPS, are left in a forgotten corner. The standard advice is to set up SSH and control them from a modern machine. For someone used to telling an agent to operate a computer, just getting SSH working on those old machines one hand photographing the screen for a chat, the other working by hand, feels absurdly retro. It is 2027, after all.

### what · 无章节卡

Meet yaca, Yet Another Coding Agent. As that deliberately old-fashioned name hints, yaca is built for old Windows, designed to run as far back as Windows 2000. A portable 7.2 MB exe is all there is to yaca. Double-click it, set up a model, and it works. Nothing to install. It even bundles its own TLS stack and root certificates, so a freshly reinstalled machine still on factory networking can reach the modern web all the same. Look at yaca's animated logo and you can probably guess: it is written in C and Lua, packed into one small exe by LuaInstaller. Simplicity is yaca's design principle, but simple does not mean crude. It does not strip features just to shrink the binary. A full Markdown renderer, a viewer with line numbers and highlighting, an archive tool, a repository viewer that needs no Git, side questions with /btw that never interrupt, 21 notification sounds synthesized by the program itself, and an illustrated manual that opens offline with F1, plus a getting-started guide styled after the target system, all inside those 7.2 MB. As a general agent, yaca can handle long development work. But it is more often used for maintenance, like setting up SSH on an old machine, so that you can reach a full agent on a modern one, For simplicity it leaves out subagents, and there is no sandbox.

### lua · 无章节卡

As the logo hints, yaca even bundles a complete Lua 5.5 interpreter. Server 2008 ships PowerShell 1.0, XP usually has no PowerShell at all, leaving only CMD, nearly forty years old. Making the model fight CMD every day is pointless, when it can just use the built-in Lua. Bundled libraries handle regex, SQLite, CSV and XML, and query the registry, services, processes and event logs, with no dependence on the host's scripting. To count how often backups failed each day over a month, the model writes Lua, runs it locally, and brings back only the result. No need to pay per token just to count.

### task · 无章节卡

This is Windows Server 2008, not R2, the same generation as Vista. Launch Codex on it and you get "entry point not found": It imports ResizePseudoConsole, the ConPTY family of functions, which only arrived ten years later, in Windows 10 1809. A modern agent's exe is over 350 MB, nearly fifty times bigger, while yaca is 7.2 MB and opens with a double-click. Drag a folder onto yaca.exe and it becomes the workspace. Setting up a model is easy too. Click Connect model, and common providers like DeepSeek, Qwen, Kimi and GLM all come with ready-made presets, with protocol and endpoint already filled in. Pick a model, enter the API key, test the connection, save, done. Both OpenAI-compatible and Anthropic Messages protocols work, and so do models you host on your own network. There are three ways to store an API key. For a single PC, choose Windows protection, which uses the built-in DPAPI and needs no password, but the key is tied to this machine and this account. For a USB drive you carry around, choose password encryption, and a password unlocks it on another machine. Plain text is easy to edit in Notepad, but anyone else can read it in Notepad too. It is for those with money to spare and a taste for sharing. There are four permission modes. Std is the default, in theory the one you use most, and it feels a lot like Auto's automatic approval; Readonly only reads; Yolo is probably the one you actually use most, assuming you know the risks; and User follows your own rules. None of them can exceed your Windows account's own rights: if the account cannot write to a folder, neither can Yolo, and Windows does not care which button you clicked. yaca runs as a standard user by default. When you need administrator rights, choose Restart as administrator in Settings, pass the UAC prompt, and a shield appears on the right of the tab bar. Now the work. Still on this 2008 server, a backup failed and left a three-line backup.log. Drag the folder in and ask why the backup failed. yaca reads the log: line 2 was denied access to orders.zip, and the backup stopped one second later. It suggests checking which account the scheduled task runs as. Three lines you could read yourself; with thirty thousand, the model writes Lua to count them locally. Which Windows version this is, whether it has PowerShell, and what the code page is, yaca tells the model on its own, "This is XP, no PowerShell, stop trying" so you never have to repeat it.

### full · 无章节卡

After all that, a quick look at the interface. The whole window looks like classic Windows software: File, Edit, View, Chat, Tools, Settings and Help menus on top, then a tab bar like a browser's, where plus opens a new tab, the cross closes one, and dragging reorders them, while tasks in different tabs run at the same time. The icon at the top right opens Settings, and clicking it again returns to the tab you were on. The left column is the navigation bar; Ctrl+B collapses it. Recent and marked sits at the top, where Ctrl+D marks important chats to keep them on top; below it, Workspaces groups chats by folder. For a running task, the path up to the drive letter lights up: amber while it waits for your approval, red when it failed, so you can see at a glance what is stuck. The main area on the right is the chat, with two small lines beside the title listing context share, steps, tokens and file size. Tool calls expand so you can check the raw output, and if it answered without calling a tool, it says so plainly: replied, no tool evidence. Hover over a code block for Copy code, or over a message to see token usage. In the input box below, plus adds files and Ctrl+V pastes screenshots. The letters S, R, Y and U beside it are the four permission modes, and the active one shows its full name; further right are the model and reasoning pickers, then the blue Send button. Type a slash in the box to list every command; Tab completes it. Want to chime in before a task finishes? Enter steers, and your message joins the next step; Ctrl+Enter inserts, interrupting the current step at once; Alt+Enter queues it until the task is done; all can be changed in settings. Pressing Esc twice stops the current task. To ask something in passing, type /btw to open a side question, which never interrupts the main task and leaves no record when closed. Pages under the Tools menu open in tabs as well. The Command shells page runs commands by hand, keeping the folder and history when you switch shells; the Lua page runs scripts you write, and Check syntax only checks; the code viewer is read-only, with line numbers, highlighting and encoding, use Open in Notepad to edit it; plus a Markdown viewer, a Git repository viewer and an archive tool, and Esc closes these tool tabs. Settings are laid out by category, starred options apply after a restart, the rest usually at once. By default the appearance turns light at 7:15 a.m. local time, and dark at 6:45 p.m., whether or not the system supports dark mode at all — Windows 2000 never heard of it. Even the logo is a live status indicator: the satellite orbits while it waits for the model, the planet talks for the main chat, the satellite for side questions, and it holds still while it waits for your approval.

### stack · 无章节卡

This is an ASUS K0X. Never mind what that is — it is a Windows 8 tablet, a relic of its time. All you need to know is that it runs an Atom Z2760 with no out-of-order execution, 2 GB of LPDDR2 memory, and eMMC storage that manages a fraction of NVMe speed, The performance is breathtaking: one core might lose to a Pentium III from the year 2000, and the GPU is a PowerVR SGX like the iPhone 4s's, with only two-thirds of its power. Windows 10 stops at 1607 and never reaches the 1809 line. By rights it should have nothing to do with a modern coding agent, pure e-waste. But now there is yaca. Take one of these tablets, freshly reset. The networking that shipped 14 years ago cannot reach today's web. Start yaca.exe from a USB drive, its own TLS and root certificates open up web access and downloads, then it looks things up and runs commands, and on this extremely weak hardware it still finished the basic environment setup smoothly. The CPU is very slow, but yaca is very light, like Lua. Windows, networking and processes close to the system are C, while interface logic, chat and the agent loop above are Lua. Windows, menus and edit boxes use native controls, while buttons, labels and icons are drawn with GDI. The logo animation is drawn as whole frames and written at once, refreshing only that small area, and pausing when the tab is hidden. The instruction set floor is i686, the 1995 Pentium Pro. The program is 32-bit and runs on both 32-bit and 64-bit Windows. On that 2008 server, reopening takes about 0.2 seconds until you can type, and idle memory sits around 15 MB.

### usb · 无章节卡

It is easy to carry around too. Settings and chats live in the data folder beside the exe, so copy yaca.exe and that folder onto a USB drive. It is E: at home and F: on site, but that does not matter, conversations still find the right folder when the letter changes. yaca's updater only checks for updates; it never installs them, so you download the new exe from GitHub Releases yourself. In theory yaca should not need frequent updates anyway, which is by design for a maintenance tool. Plug it in, double-click, and DeepSeek's latest V4.1 Flash 1214 runs straight away on this old system.

### data · 无章节卡

By default all of yaca's data lives in the __yaca__ folder beside the exe. config.ini is the settings file. CONTEXT holds the chats, in folders that mirror the disk: chats about C:\Logs are the XML files in CONTEXT\C\Logs. The .txt files in LOG are the run logs. Chats can be backed up automatically; turn that on in Settings.

### outro · 无章节卡

yaca is open source under GPL-3.0 on GitHub. yaca: Yet Another Coding Agent.

## 逐句校对

### open · 无章节卡

预估 61.6 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c001 | There are more coding agents on the market than you can count. |
| c002 | Nearly every model lab ships its own, and open-source ones abound. |
| c003 | Yet most of them share a strikingly similar tech stack: |
| c004 | almost all of them need modern Windows, Windows 10 1809 or newer. |
| c005 | And the old Windows that still run so much business and government work, |
| c006 | Win7, or Vista and XP, which don't even have complete modern HTTPS, |
| c007 | are left in a forgotten corner. |
| c008 | The standard advice is to set up SSH |
| c009 | and control them from a modern machine. |
| c010 | For someone used to telling an agent to operate a computer, |
| c011 | just getting SSH working on those old machines |
| c012 | one hand photographing the screen for a chat, the other working by hand, |
| c013 | feels absurdly retro. It is 2027, after all. |

### what · 无章节卡

预估 104.9 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c014 | Meet yaca, Yet Another Coding Agent. |
| c015 | As that deliberately old-fashioned name hints, |
| c016 | yaca is built for old Windows, |
| c017 | designed to run as far back as Windows 2000. |
| c018 | A portable 7.2 MB exe is all there is to yaca. |
| c019 | Double-click it, set up a model, and it works. Nothing to install. |
| c020 | It even bundles its own TLS stack and root certificates, |
| c021 | so a freshly reinstalled machine still on factory networking |
| c022 | can reach the modern web all the same. |
| c023 | Look at yaca's animated logo and you can probably guess: |
| c024 | it is written in C and Lua, |
| c025 | packed into one small exe by LuaInstaller. |
| c026 | Simplicity is yaca's design principle, |
| c027 | but simple does not mean crude. |
| c028 | It does not strip features just to shrink the binary. |
| c029 | A full Markdown renderer, a viewer with line numbers and highlighting, |
| c030 | an archive tool, a repository viewer that needs no Git, |
| c031 | side questions with /btw that never interrupt, |
| c032 | 21 notification sounds synthesized by the program itself, |
| c033 | and an illustrated manual that opens offline with F1, |
| c034 | plus a getting-started guide styled after the target system, |
| c035 | all inside those 7.2 MB. |
| c036 | As a general agent, yaca can handle long development work. |
| c037 | But it is more often used for maintenance, |
| c038 | like setting up SSH on an old machine, |
| c039 | so that you can reach a full agent on a modern one, |
| c040 | For simplicity it leaves out subagents, and there is no sandbox. |

### lua · 无章节卡

预估 50.6 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c041 | As the logo hints, |
| c042 | yaca even bundles a complete Lua 5.5 interpreter. |
| c043 | Server 2008 ships PowerShell 1.0, |
| c044 | XP usually has no PowerShell at all, |
| c045 | leaving only CMD, nearly forty years old. |
| c046 | Making the model fight CMD every day is pointless, |
| c047 | when it can just use the built-in Lua. |
| c048 | Bundled libraries handle regex, SQLite, CSV and XML, |
| c049 | and query the registry, services, processes and event logs, |
| c050 | with no dependence on the host's scripting. |
| c051 | To count how often backups failed each day over a month, |
| c052 | the model writes Lua, runs it locally, and brings back only the result. |
| c053 | No need to pay per token just to count. |

### task · 无章节卡

预估 200.5 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c054 | This is Windows Server 2008, not R2, |
| c055 | the same generation as Vista. |
| c056 | Launch Codex on it and you get "entry point not found": |
| c057 | It imports ResizePseudoConsole, |
| c058 | the ConPTY family of functions, |
| c059 | which only arrived ten years later, in Windows 10 1809. |
| c060 | A modern agent's exe is over 350 MB, |
| c061 | nearly fifty times bigger, |
| c062 | while yaca is 7.2 MB and opens with a double-click. |
| c063 | Drag a folder onto yaca.exe and it becomes the workspace. |
| c064 | Setting up a model is easy too. Click Connect model, |
| c065 | and common providers like DeepSeek, Qwen, Kimi and GLM |
| c066 | all come with ready-made presets, |
| c067 | with protocol and endpoint already filled in. |
| c068 | Pick a model, enter the API key, test the connection, save, done. |
| c069 | Both OpenAI-compatible and Anthropic Messages protocols work, |
| c070 | and so do models you host on your own network. |
| c071 | There are three ways to store an API key. |
| c072 | For a single PC, choose Windows protection, |
| c073 | which uses the built-in DPAPI and needs no password, |
| c074 | but the key is tied to this machine and this account. |
| c075 | For a USB drive you carry around, choose password encryption, |
| c076 | and a password unlocks it on another machine. |
| c077 | Plain text is easy to edit in Notepad, |
| c078 | but anyone else can read it in Notepad too. |
| c079 | It is for those with money to spare and a taste for sharing. |
| c080 | There are four permission modes. |
| c081 | Std is the default, in theory the one you use most, |
| c082 | and it feels a lot like Auto's automatic approval; |
| c083 | Readonly only reads; |
| c084 | Yolo is probably the one you actually use most, |
| c085 | assuming you know the risks; |
| c086 | and User follows your own rules. |
| c087 | None of them can exceed your Windows account's own rights: |
| c088 | if the account cannot write to a folder, neither can Yolo, |
| c089 | and Windows does not care which button you clicked. |
| c090 | yaca runs as a standard user by default. |
| c091 | When you need administrator rights, choose Restart as administrator in Settings, |
| c092 | pass the UAC prompt, |
| c092b | and a shield appears on the right of the tab bar. |
| c093 | Now the work. Still on this 2008 server, |
| c094 | a backup failed and left a three-line backup.log. |
| c095 | Drag the folder in and ask why the backup failed. |
| c096 | yaca reads the log: line 2 was denied access to orders.zip, |
| c097 | and the backup stopped one second later. |
| c098 | It suggests checking which account the scheduled task runs as. |
| c099 | Three lines you could read yourself; with thirty thousand, |
| c100 | the model writes Lua to count them locally. |
| c101 | Which Windows version this is, whether it has PowerShell, |
| c102 | and what the code page is, |
| c103 | yaca tells the model on its own, |
| c104 | "This is XP, no PowerShell, stop trying" |
| c105 | so you never have to repeat it. |

### full · 无章节卡

预估 221.8 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c106 | After all that, a quick look at the interface. |
| c107 | The whole window looks like classic Windows software: |
| c108 | File, Edit, View, |
| c109 | Chat, Tools, Settings and Help menus on top, |
| c110 | then a tab bar like a browser's, where plus opens a new tab, |
| c111 | the cross closes one, and dragging reorders them, |
| c112 | while tasks in different tabs run at the same time. |
| c113 | The icon at the top right opens Settings, |
| c114 | and clicking it again returns to the tab you were on. |
| c115 | The left column is the navigation bar; Ctrl+B collapses it. |
| c116 | Recent and marked sits at the top, |
| c117 | where Ctrl+D marks important chats to keep them on top; |
| c118 | below it, Workspaces groups chats by folder. |
| c119 | For a running task, the path up to the drive letter lights up: |
| c120 | amber while it waits for your approval, red when it failed, |
| c121 | so you can see at a glance what is stuck. |
| c122 | The main area on the right is the chat, |
| c123 | with two small lines beside the title listing context share, |
| c124 | steps, tokens and file size. |
| c125 | Tool calls expand so you can check the raw output, |
| c126 | and if it answered without calling a tool, |
| c127 | it says so plainly: replied, no tool evidence. |
| c128 | Hover over a code block for Copy code, |
| c129 | or over a message to see token usage. |
| c130 | In the input box below, plus adds files and Ctrl+V pastes screenshots. |
| c131 | The letters S, R, Y and U beside it are the four permission modes, |
| c132 | and the active one shows its full name; |
| c133 | further right are the model and reasoning pickers, then the blue Send button. |
| c134 | Type a slash in the box to list every command; Tab completes it. |
| c135 | Want to chime in before a task finishes? |
| c136 | Enter steers, and your message joins the next step; |
| c137 | Ctrl+Enter inserts, interrupting the current step at once; |
| c138 | Alt+Enter queues it until the task is done; all can be changed in settings. |
| c139 | Pressing Esc twice stops the current task. |
| c140 | To ask something in passing, type /btw to open a side question, |
| c141 | which never interrupts the main task and leaves no record when closed. |
| c142 | Pages under the Tools menu open in tabs as well. |
| c143 | The Command shells page runs commands by hand, |
| c144 | keeping the folder and history when you switch shells; |
| c145 | the Lua page runs scripts you write, and Check syntax only checks; |
| c146 | the code viewer is read-only, with line numbers, highlighting and encoding, |
| c147 | use Open in Notepad to edit it; |
| c148 | plus a Markdown viewer, a Git repository viewer and an archive tool, |
| c149 | and Esc closes these tool tabs. |
| c150 | Settings are laid out by category, |
| c151 | starred options apply after a restart, the rest usually at once. |
| c152 | By default the appearance turns light at 7:15 a.m. local time, |
| c153 | and dark at 6:45 p.m., |
| c154 | whether or not the system supports dark mode at all — |
| c155 | Windows 2000 never heard of it. |
| c156 | Even the logo is a live status indicator: |
| c157 | the satellite orbits while it waits for the model, |
| c158 | the planet talks for the main chat, the satellite for side questions, |
| c159 | and it holds still while it waits for your approval. |

### stack · 无章节卡

预估 142.0 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c160 | This is an ASUS K0X. Never mind what that is — |
| c161 | it is a Windows 8 tablet, a relic of its time. |
| c162 | All you need to know is that it runs |
| c163 | an Atom Z2760 with no out-of-order execution, |
| c164 | 2 GB of LPDDR2 memory, |
| c165 | and eMMC storage that manages a fraction of NVMe speed, |
| c166 | The performance is breathtaking: |
| c167 | one core might lose to a Pentium III from the year 2000, |
| c168 | and the GPU is a PowerVR SGX like the iPhone 4s's, |
| c169 | with only two-thirds of its power. |
| c170 | Windows 10 stops at 1607 and never reaches the 1809 line. |
| c171 | By rights it should have nothing to do with a modern coding agent, |
| c172 | pure e-waste. |
| c173 | But now there is yaca. |
| c174 | Take one of these tablets, freshly reset. |
| c175 | The networking that shipped 14 years ago cannot reach today's web. |
| c176 | Start yaca.exe from a USB drive, |
| c177 | its own TLS and root certificates open up web access and downloads, |
| c178 | then it looks things up and runs commands, |
| c179 | and on this extremely weak hardware |
| c180 | it still finished the basic environment setup smoothly. |
| c181 | The CPU is very slow, but yaca is very light, like Lua. |
| c182 | Windows, networking and processes close to the system are C, |
| c183 | while interface logic, chat and the agent loop above are Lua. |
| c184 | Windows, menus and edit boxes use native controls, |
| c185 | while buttons, labels and icons are drawn with GDI. |
| c186 | The logo animation is drawn as whole frames and written at once, |
| c187 | refreshing only that small area, and pausing when the tab is hidden. |
| c188 | The instruction set floor is i686, the 1995 Pentium Pro. |
| c189 | The program is 32-bit and runs on both 32-bit and 64-bit Windows. |
| c190 | On that 2008 server, reopening takes about 0.2 seconds until you can type, |
| c191 | and idle memory sits around 15 MB. |

### usb · 无章节卡

预估 49.6 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| c192 | It is easy to carry around too. |
| c193 | Settings and chats live in the data folder beside the exe, |
| c194 | so copy yaca.exe and that folder onto a USB drive. |
| c195 | It is E: at home and F: on site, but that does not matter, |
| c196 | conversations still find the right folder when the letter changes. |
| c197 | yaca's updater only checks for updates; it never installs them, |
| c198 | so you download the new exe from GitHub Releases yourself. |
| c199 | In theory yaca should not need frequent updates anyway, |
| c200 | which is by design for a maintenance tool. |
| c201 | Plug it in, double-click, |
| c202 | and DeepSeek's latest V4.1 Flash 1214 |
| c203 | runs straight away on this old system. |

### data · 无章节卡

预估 30.7 秒。

| 句号 | 字幕 / 旁白原文 |
|---|---|
| d1 | By default all of yaca's data lives in the __yaca__ folder beside the exe. |
| d2 | config.ini is the settings file. |
| d3 | CONTEXT holds the chats, in folders that mirror the disk: |
| d4 | chats about C:\Logs are the XML files in CONTEXT\C\Logs. |
| d5 | The .txt files in LOG are the run logs. |
| d6 | Chats can be backed up automatically; turn that on in Settings. |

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
