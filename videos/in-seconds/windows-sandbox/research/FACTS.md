# Windows 沙盒的事实底稿

## 对象与取证环境

2026-12-03 首稿取证（GPT-6.2 Astra），核对微软面向 Windows 10/11 的产品文档、Windows 内核团队的设计说明及配置实例。2026-12-05 第 2 稿（Claude Opus 5.5）重新核对下列四页微软文档的当前版本，并补入映像体积、启动耗时、关闭时的确认对话框、映射目录的默认位置与「同一时间只能开一个沙盒」。片中以 Windows 11 专业版的个人电脑为例；画面中的操作是按文档重建的示意，没有在制作机上运行安装程序或更改可选功能。解压软件、压缩包、照片与「素材」「带出」两个文件夹是同一个教学情境中的道具。

| 简称 | 出处（2026-12-05 读取） |
|---|---|
| 总览 | [Windows Sandbox](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/)，ms.date 2026-03-29 |
| 安装 | [Install Windows Sandbox](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-install)，ms.date 2026-03-29 |
| 架构 | [Windows Sandbox architecture](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-architecture)，ms.date 2024-09-09 |
| 配置 | [Use and configure Windows Sandbox](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file)，ms.date 2026-03-29 |
| 内核团队 | [Windows Sandbox（Windows OS Platform Blog）](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849) 与 [Windows Sandbox - Config Files](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox---config-files/354902) |

## 逐句与画面（第 3 稿）

| 句号或画面 | 经核对的陈述及适用条件 | 依据 |
|---|---|---|
| o1、桌面上的「发布者：未知」与撒满又收回的文件 | 沙盒的用途之一是运行不可信的应用、首次试用新软件，免去在主机上安装再卸载。撒满桌面的文件是「担心弄乱电脑」的示意。 | 总览：Running Untrusted Applications；Testing or demoing new software |
| o2、片名 | 沙盒是用完即弃的虚拟机（disposable VM）；所需的一切随受支持的 Windows 版本提供。「便携」指不必另备、维护一台虚拟机的系统安装。 | 总览：首段、Part of Windows |
| f1 | 默认开启剪贴板重定向，可从主机复制文件粘贴进沙盒；可以在里面安装应用、打开文件。 | 配置：默认属性 Clipboard redirection；「You have the freedom to open files, install applications…」 |
| f2、确认框 | 关闭时弹出对话框确认删除全部内容；关闭会删除全部软件、文件与状态，每次启动都是新的实例。确认框的文字照录本机（2026-12-05，Windows 沙盒应用 0.8.114.0）上的原文：「是否确定要关闭 Windows 沙盒?关闭 Windows 沙盒后，其所有内容都将被放弃并永久丢失。」窗口标题为「Windows Sandbox」，启动时窗里先是黑屏。 | 配置：close the sandbox… confirm the deletion；总览第 2 段；本机截图（research/_src/reference/，不入库） |
| s1 | 专业版、企业版、教育版支持；家庭版目前不支持。 | 总览：Windows edition and licensing requirements |
| s2、固件开关（示意）、「硬件虚拟化」注解 | 先决条件之一是在 BIOS 中启用虚拟化。注解为自拟定义，与「Uses hardware-based virtualization for kernel isolation」一致。 | 安装：Prerequisites；总览：Secure |
| s3、「Windows 功能」对话框 | 搜索「Turn Windows Features on or off」，选中 Windows Sandbox，确定，按提示重启。对话框按本机的样式仿制；列表前五项名称照录本机，「Windows 沙盒」以下三项按 Windows 11 中文版的功能名，未在本机逐项核对。 | 安装：Installation 第 3 步 |
| s4 | 从开始菜单打开；启动只需几秒。 | 安装：第 4 步；总览：Efficient |
| s5（「要断网、映射文件夹」）、记事本与「网络已断开」 | 网络默认开启，可用 .wsb 的 `<Networking>Disable</Networking>` 关闭；`<MappedFolders>` 共享主机文件夹，不写 SandboxFolder 时映射到沙盒桌面；ReadOnly 缺省为 false。双击 .wsb 即按其设置启动。同一时间只能运行一个沙盒，所以画面先关上会话 3。 | 配置：Networking、Mapped folders、Create a configuration file；总览：multiple instances |
| k1–k3、两列叠层与墙、「内核」注解 | 沙盒依靠 Microsoft 虚拟机监控程序运行独立的内核，与主机隔离；基于硬件虚拟化。「内核」为自拟的通用定义。 | 总览：Secure |
| k4–k7、系统文件格、「映像」注解 | 不需要另外下载或存放一份 Windows；大多数系统文件不会改动，可直接共用；少数会改动的文件，基础映像里放干净副本；两部分合起来是一套能启动的完整 Windows。格子数目（32 格中 5 格）只是示意。图标是本机的 .dll、.sys、.iso 图标。 | 架构：Dynamically generated image |
| k8 | 安装前，动态基础映像是 30 MB 的压缩包；安装后约占 500 MB 磁盘。 | 架构：Dynamically generated image 末段 |
| k9 | 每次运行都像全新安装一样干净；基础映像里是干净副本。「所以总是全新的」把两条连起来，是本片的概括。 | 总览：Pristine、第 2 段；架构 |
| h1、卡片「首次公布」 | 2018 年 12 月 18 日，Windows 内核团队发文介绍 Windows Sandbox，要求 Windows 10 专业版或企业版的预览版 18305 及以后。 | [内核团队，Windows Sandbox](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849)（2018-12-18） |
| h2、卡片「正式提供」（1903，同年有了配置文件，预览版 18342） | 2019 年 2 月 21 日，团队发文介绍配置文件，可在预览版 18342 使用；安装文档要求 Windows 10 1903 或更高。1903 的发布历史从 2019 年 5 月开始（版本号 18362）。 | [Config Files](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox---config-files/354902)（2019-02-21）；安装：Installation 第 1 步；[Windows 10 release information](https://learn.microsoft.com/en-us/windows/release-health/release-information)：Version 1903 |
| 时间轴「2022 · 22H2」 | Windows 11 22H2 起，在沙盒内发起的重启会保留数据。 | 总览：Note |
| h3、终端 | Windows 11 24H2 起提供命令行工具。终端里的输出照录本机 `wsb --help`（2026-12-05）。 | [Windows Sandbox command line](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-cli)；本机输出 src/win/wsb-help.txt（不入库） |
| c1 收场句 | 「先放进沙盒里试」是对开头问题的建议，依据沙盒的用途：运行不可信的应用、首次试用新软件。 | 总览：Running Untrusted Applications；Testing or demoing new software |
| 右上角的会话计时 | 画面里的读数，按旁白节奏走，不代表真实耗时。 | — |

## 文案边界

- 片中只演示关闭整个窗口并确认的情形；没有采纳内存共享（direct map）、vGPU 等细节。
- 「500 MB」只陈述映像本身，不与完整 Windows 的体积作数值比较。
- 任务管理器能否显示虚拟化状态，没有找到微软文档出处，所以 s2 用固件设置的示意画面。
