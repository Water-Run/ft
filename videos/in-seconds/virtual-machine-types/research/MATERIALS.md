# 视觉与声音材料

2026-11-18 核对；2026-11-29 按第 10 稿更新（主例子换成 VMware，各产品用自己的徽标）。机柜、器件与流程是自绘图解，配乐由本片脚本合成。

| 对象 | 可识别的部件与材料 | 出处 |
| --- | --- | --- |
| VMware Workstation | 宿主与客体、宿主上的一个窗口、虚拟磁盘文件 `.vmdk`、虚拟机内存出自宿主内存 | [Using VMware Workstation Pro 17.0](https://techdocs.broadcom.com/us/en/vmware-cis/desktop-hypervisors/workstation-pro/17-0/using-vmware-workstation-pro.html)，逐条原话见 [FACTS.md](FACTS.md) |
| VMware ESX | 直接装在物理硬件上的监控器，上面并排几台虚拟机 | [VMware，What is a hypervisor?](https://www.vmware.com/topics/hypervisor)；vSphere 9.0《ESX Installation and Setup》，见 FACTS |
| JVM | `javap -c` 的字节码偏移列和指令助记符，运行结果单列 | [本片实验](lab/add.txt) |

画面上的窗口、桌面和终端是示意，不是任何产品界面的截图或临摹。磷绿与琥珀是本片自定的显示语汇。

## 徽标

2026-11-29 策划者要求「Windows, Linux, Docker, VMWare等...直接出现真实Logo」。文件在 `src/img/`，由 `src/js/parts.js` 的 `lg()` 放在一块浅色方牌上，原样使用、不改色、不变形，只用来指明所讲的产品（经验规则 F16、[商标说明](../../../../docs/reference/third-party.md#商标)）；不表示这些产品的所有者认可或参与本片。徽标的商标权属于各自的所有者，不随本仓库的 GPL 许可授出。取回日期均为 2026-11-29。

| 文件 | 是什么 | 取自 | 该页标注的许可与作者 | 用在哪 | SHA-256（前 16 位） |
| --- | --- | --- | --- | --- | --- |
| `windows.svg` | Windows 徽标（2021 年起，Windows 11 所用） | [Wikimedia Commons：Windows logo - 2021.svg](https://commons.wikimedia.org/wiki/File:Windows_logo_-_2021.svg) | Public domain（简单几何图形）；商标属于 Microsoft | Windows 那一层、桌面与终端的标题栏 | `0f6b74d8d8ede1ec` |
| `linux-tux.svg` | Linux 的吉祥物 Tux | [Wikimedia Commons：Tux.svg](https://commons.wikimedia.org/wiki/File:Tux.svg) | Attribution（署名即可使用）。作者 Larry Ewing、Simon Budig、Garrett LeSage | Linux 客体、右上角的问题 | `cd503ad510e16ff2` |
| `vmware-workstation.svg` | VMware Workstation Pro 的产品图标（Commons 条目写的是 16 版） | [Wikimedia Commons：Vmware workstation 16 icon.svg](https://commons.wikimedia.org/wiki/File:Vmware_workstation_16_icon.svg) | Public domain（上传者 MVTTXW$ 标注）；商标属于 VMware / Broadcom | VMware Workstation 那一层、窗口标题、右上角的问题 | `0522e3be72263464` |
| `vmware.svg` | VMware 字标 | [Wikimedia Commons：Vmware.svg](https://commons.wikimedia.org/wiki/File:Vmware.svg) | Public domain（文字徽标）；由 Vulphere 据 VMware 的公开演示稿描成矢量；商标属于 VMware / Broadcom | ESX 那一层 | `21d9c2046c339bcc` |
| `xen-project.svg` | Xen Project 徽标（单色版） | [Wikimedia Commons：Xen project logo.svg](https://commons.wikimedia.org/wiki/File:Xen_project_logo.svg)，原件来自 Xen 项目的 `xen_project_logo_unicolor.pdf` | Public domain（Commons 标注）；商标属于 The Linux Foundation | 「同类：Xen」标签 | `521b12369ece0a2c` |
| `virtualbox.svg` | VirtualBox 徽标（2024 年版） | [Wikimedia Commons：VirtualBox 2024 Logo.svg](https://commons.wikimedia.org/wiki/File:VirtualBox_2024_Logo.svg) | Public domain（Commons 标注）；商标属于 Oracle | 「同类：VirtualBox」标签 | `888bb62007f1c004` |
| `docker.svg` | Docker 的符号（2026 年的现行标识，官方称这个黑色为 Ether） | [Docker 品牌页](https://www.docker.com/company/newsroom/media-resources/) 上的 `docker-mark-ether.svg` | Docker 的商标，按该页的品牌规范使用：不改色、不变形、不低于 24 像素高、深色标放在浅底上 | 「Docker 容器」标题 | `1dc3f65bc4255375` |
| `java-duke.svg` | Java 的吉祥物 Duke（挥手） | [Wikimedia Commons：Duke (Java mascot) waving.svg](https://commons.wikimedia.org/wiki/File:Duke_(Java_mascot)_waving.svg) | BSD 许可（Commons 标注；sbmehta 据 Sun 公开的 Duke 图稿转成 SVG） | JVM 那一层、右上角的问题 | `2dffceb55588f417` |

说明：

- `xen-project.svg` 在原文件的 `<svg>` 上加了一个 `viewBox="0 0 635 250"` 属性，否则放进 `<img>` 不能缩放；图形本身没有改动。`virtualbox.svg`、`java-duke.svg` 取回时是 CRLF 换行，入库时由 Git 统一成 LF（上表是入库后的校验和）。其余文件与取回时逐字节相同。
- JVM 用的是 Duke 而不是 Java 的咖啡杯徽标：咖啡杯徽标不在 Wikimedia Commons 上，本轮没有找到可以放进公开仓库的许可依据；Duke 有明确的 BSD 许可。策划者若要换成咖啡杯，需要先确认授权。
- Docker 在 2026 年换了标识，这里用的是它官网品牌页上的现行符号，不是此前那只蓝色鲸鱼。
- VMware Workstation 的图标取的是 Commons 上标为 16 版的那一份，本轮没有另找 17 版的图标文件核对两者是否相同。
