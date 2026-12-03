# Windows 沙盒的事实底稿

## 对象与取证环境

2026-12-03 核对微软面向 Windows 10/11 的产品文档、Windows 内核团队的设计说明及配置实例。片中以 Windows 11 的个人电脑为例；下面的操作是按文档重建的示意，没有运行安装程序或更改制作机的可选功能。压缩工具、压缩包和照片是同一个教学情境中的道具。

## 对象与解释路径

在支持此功能的电脑上启用沙盒，打开一个有自己内核的临时 Windows。它从主机已有的系统文件组装启动映像。把安装包复制进去，在沙盒本地解压一张照片。关闭窗口后再次启动，新会话中既没有装过的工具，也没有那张解压的照片。若把同一张照片写到可写的映射目录，写入的是主机上的文件。

| 句号或画面 | 经核对的陈述及适用条件 | 原始依据与复核入口 |
|---|---|---|
| o1–o2、标题、封面 | 可以用内置的临时虚拟机试装应用；「便携」描述省去自行备置、维护系统映像的便利。 | [产品说明，特性与使用情境](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/)；[内核团队，Quick start、Windows Sandbox internals](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849) |
| e1–e4、启用页 | 以 Windows 11 专业版为例，硬件虚拟化须启用；家庭版不支持。使用“启用或关闭 Windows 功能”，选 Windows 沙盒，按提示重启，然后从开始菜单启动。企业版、教育版也在支持列表中。 | [安装，Prerequisites 与 Installation](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-install)；[版本支持表及 Home 注记](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/#windows-edition-and-licensing-requirements)；[团队操作记录，Quick start](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849) |
| k1–k4、两层窗口与映像图 | 沙盒启动自己的内核，由虚拟机监控程序隔离。动态基础映像复用主机上不可变的系统文件；可变的系统文件取干净副本。用户无须另备 Windows 安装镜像。此处说的是系统文件，主机上装的应用不会随之出现在沙盒里。 | [架构，Dynamically generated image](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-architecture#dynamically-generated-image)；[内核团队，Dynamically generated image](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849)；[产品总览，独立内核及应用](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/) |
| t1–t3、c1–c2、会话仪表 | 默认允许剪贴板传入文件。将安装包与测试压缩包复制到沙盒，在其中安装并生成本地文件。关闭整个沙盒并确认丢弃后重开，是全新的实例；主机上的原始文件仍在。 | [团队示范，Quick start 步骤 6–11](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox/301849)；[产品说明，关闭与重启的区别](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/)；[配置，Clipboard redirection](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file#clipboard-redirection) |
| b1–b4、共享文件夹与收尾 | 网络默认启用；可用 .wsb 配置关闭网络，将选定的主机文件夹以只读方式映射给沙盒。若允许写入，对该目录的修改在会话关闭后保留。写到沙盒自己桌面的照片仍属临时文件。映射目录是显式配置的例子。 | [配置，Networking、Mapped folders](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file#mapped-folders)；[团队配置示例，Networking、MappedFolder](https://techcommunity.microsoft.com/blog/windowsosplatform/windows-sandbox---config-files/354902) |

## 文案边界

Windows 11 22H2 起，在沙盒内部发起的重启可保留当次会话的数据。丢弃演示只用关闭整个窗口并确认的情形。家庭版、可写映射与默认联网均在第一次需要判断时交代。没有采纳启动耗时、占盘和内存节省比例。
