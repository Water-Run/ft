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

## 逐句与画面

| 句号或画面 | 经核对的陈述及适用条件 | 依据 |
|---|---|---|
| o1、桌面上的「发布者：未知」与撒满桌面又收回的文件 | 沙盒的用途之一是运行不可信的应用、首次试用新软件，免去在主机上安装再卸载。撒满桌面的文件是「担心弄乱电脑」的示意，没有发生。 | 总览：Running Untrusted Applications；Testing or demoing new software for the first time |
| o2、片名 | 沙盒是用完即弃的虚拟机（disposable virtual machine）；所需的一切随受支持的 Windows 版本提供（Part of Windows）。「便携」指不必另备、维护一台虚拟机的系统安装。 | 总览：首段与 Part of Windows |
| e1、版本表 | 专业版、企业版、教育版（含专业教育版/SE）支持；家庭版目前不支持。 | 总览：Windows edition and licensing requirements，及 Home 注记 |
| e2、固件开关（示意）、「硬件虚拟化」注解 | 先决条件之一是在 BIOS 中启用虚拟化。注解的定义为自拟：CPU 自带的一组功能，让一台电脑能同时运行彼此隔离的系统；与总览「Uses hardware-based virtualization for kernel isolation」一致。 | 安装：Prerequisites；总览：Secure |
| e3、「Windows 功能」对话框、重启 | 搜索「Turn Windows Features on or off」，选中 Windows Sandbox，确定，按提示重启。对话框里其他行画成灰条，不写名称。 | 安装：Installation 第 3 步 |
| e4、开始菜单、窗口里的新桌面 | 从开始菜单找到并打开；启动只需几秒；每次运行都像全新安装的 Windows 一样干净。 | 安装：第 4 步；总览：Efficient、Pristine |
| k1–k2、两列叠层与中间的墙、「内核」注解 | 沙盒依靠 Microsoft 虚拟机监控程序运行一个独立的内核，与主机隔离；基于硬件虚拟化。「内核」的定义为自拟的通用说法：操作系统最底层的部分，管理进程、内存和硬件。 | 总览：Secure |
| k3、划掉的安装镜像 | 不需要另外下载或存放一份 Windows 来启动沙盒。 | 架构：Dynamically generated image（「without needing to download or store an extra copy of Windows」） |
| k4–k6、系统文件格、「映像」注解 | 大多数系统文件不会改动，可直接与沙盒共用；少数会改动的文件不能共用，基础映像里放它们的干净副本；两部分合起来就是一套能启动的完整 Windows。格子的数目（32 格中 5 格）只是示意，不代表实际比例。 | 架构：Dynamically generated image |
| k7、磁盘条 | 安装前，动态基础映像是 30 MB 的压缩包；安装后约占 500 MB 磁盘。 | 架构：Dynamically generated image 末段 |
| t1 | 默认开启剪贴板重定向，可以在主机上复制文件、粘贴进沙盒窗口。 | 配置：默认属性 Clipboard redirection 及 Important 第 2 条 |
| t2 | 可以在沙盒里安装应用、打开文件；主机上已装的软件在沙盒里没有，需要在里面单独安装。 | 配置：「You have the freedom to open files, install applications…」；总览第 2 段 |
| t3、关闭确认框（示意） | 关闭沙盒时弹出对话框，确认删除沙盒中的全部内容。对话框文字为示意，不是逐字照录。 | 配置：「When you're finished experimenting, close the sandbox. A dialog box prompts you to confirm the deletion of all sandbox content.」 |
| t4、重开后的空位 | 关闭会删除全部软件、文件与状态；每次启动都是新的实例。主机上的原件不受影响。 | 总览第 2 段、Disposable |
| b1、「网络已连接 / 已断开」、配置文件 | 网络默认开启；可用 .wsb 配置文件的 `<Networking>Disable</Networking>` 关闭。配置文件是 XML，扩展名 .wsb，双击即按其设置启动。同一时间只能运行一个沙盒，所以画面上先关掉会话 2 再按配置文件启动。 | 配置：Networking、Create a configuration file；总览：「doesn't allow multiple instances」 |
| b2、两条映射线、「映射」注解 | `<MappedFolders>` 把主机上的文件夹共享给沙盒；不写 SandboxFolder 时映射到沙盒用户的桌面。路径 `C:\素材`、`C:\带出` 是示意。 | 配置：Mapped folders（HostFolder、SandboxFolder） |
| b3、「素材（只读）」与「拒绝访问」 | `ReadOnly` 为 true 时，沙盒对该文件夹只有读权限；读出压缩包、解出照片放到沙盒自己的桌面是允许的。「拒绝访问」提示为示意。 | 配置：Mapped folders（ReadOnly） |
| b4–b5 | 可写的映射文件夹里，会话中的修改在沙盒关闭后保留；它就是主机上的那个文件夹。 | 配置：Mapped folders 的 Note |
| 右上角的会话计时 | 只是画面里的读数，按旁白节奏走，不代表真实耗时。 | — |

## 文案边界

- Windows 11 22H2 起，在沙盒内部发起的重启会保留数据；片中只演示关闭整个窗口并确认的情形。
- 没有采纳内存节省比例、直接映射（direct map）、vGPU 与 24H2 起收件箱应用不可用等细节。
- 「500 MB」只陈述映像本身，不与完整 Windows 的体积作数值比较（没有取证）。
