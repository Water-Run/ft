# 虚拟机的两条分类轴

取证于 2026-11-18；画面事实补到预览 r3（2026-11-28）。系统虚拟机看操作系统获得什么样的计算机接口。第一类和第二类描述提供该接口的虚拟机监控器位于哪一层。进程虚拟机看程序获得什么样的执行接口。全片用 Xen、VirtualBox 和 JVM 说明各自的典型架构。

## 取证环境

- Xen 采用项目手册和 Xen 4.16 管理指南描述的典型 Dom0 架构。结构图为原理示意。
- VirtualBox 采用 Oracle VirtualBox 7.2 用户手册描述的常规宿主式架构与 VDI 文件。磁盘写入为文档机制示意。
- JVM 依据 Java SE 21 虚拟机规范。Windows 上用 OpenJDK 27 的 `javac --release 21` 编译自写的 [Add.java](lab/Add.java)，再用 `javap -c` 反汇编并用 `java` 运行。完整命令及结果见 [add.txt](lab/add.txt)。

## 文案与画面依据

本表对应第 8 稿（稿本 `7a528134…`）。第 8 稿相对第 7 稿只改措辞（o5、v2、j5、c1，见 `review/NOTES.md`），句号与依据不变。更早各稿的句号与依据见 Git 历史。Smith 与 Nair 的页码为该 PDF 的页脚页码。

| 句号 | 已核对的陈述及边界 | 依据 |
| --- | --- | --- |
| o1–o3 | 在 Windows 上用 VirtualBox 开一台虚拟机运行 Linux，属于系统虚拟机。JVM 的全称是 Java 虚拟机。开头只提出两者是否同类的问题。 | [Oracle VirtualBox 7.2，Introduction](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/Introduction.html)；[JVMS 21，§1.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2) |
| o4–o5 | 常规操作系统内含驱动、内存管理和调度，直接与硬件接口打交道（Smith 与 Nair 图 4）。系统虚拟机要解决的核心问题，是把一套硬件资源分给多个客体操作系统环境（§1.4 原文：“The central problem is that of dividing a single set of hardware resources among multiple guest operating system environments”）。 | Smith 与 Nair，第 5 页图 4、第 13 页 §1.4 |
| o6–o8 | 系统虚拟机由软件提供一整套系统环境，可在其上运行操作系统及其进程。在虚拟机中运行的软件称为客体（guest），下层平台称为宿主（host）。「虚拟电脑」是对「完整系统环境」的口语说法。 | Smith 与 Nair，第 8 页（host、guest 术语与 system virtual machine 定义）；[Oracle VirtualBox 7.2，Virtual Hardware](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/Introduction.html) |
| x1–x2 | 系统虚拟机中的虚拟化软件称为虚拟机监控器（VMM）；Xen 文档称之为 hypervisor。VMM 掌管全部硬件资源；客体执行涉及共享硬件的特权操作时，由 VMM 截获、检查并代为完成，客体软件察觉不到。 | Smith 与 Nair，第 8 页、第 13 页 §1.4；[Xen 项目手册，What makes Xen different](https://handbook.xenproject.org/users/introduction.html) |
| x3–x5 | 监控器的经典放法是直接装在裸机（bare hardware）上；另一种放法建在已有的宿主操作系统之上（hosted VM）。Xen 是开源的裸金属（bare metal）hypervisor，直接运行在硬件上，下面没有操作系统，是第一类。「裸金属」是 bare metal 的直译，指没有装操作系统的硬件本身；旁白用「没装操作系统、光秃秃的硬件」解释。 | Smith 与 Nair，第 14 页 §1.4.1；Xen 项目手册（“Xen is a Type 1 (bare-metal) hypervisor”“It runs directly on the hardware, without an underlying operating system”）；[Xen 4.16 管理指南，Introduction](https://xenbits.xenproject.org/docs/4.16-testing/admin-guide/introduction.html)（“Xen is an open source, bare metal hypervisor”“Xen manages RAM, schedules virtual CPUs on the available physical CPUs”） |
| x6–x8 | Xen 启动时自动启动 dom0；dom0 通常是 Linux，典型配置下担任管理域，负责创建和管理其他虚拟机。dom0 本身是一台虚拟机，与其他客体一样直接位于 Xen 之上。「负责管理的 Linux」是对 dom0 的口语说法，画面标 Dom0。x8 的「裸金属型」即 Type 1 (bare-metal)。 | Xen 4.16 管理指南（“When Xen boots, dom0 is automatically started as well. Dom0 is a virtual machine”）；Xen 项目手册（“All domains, dom0 included, sit directly on the hypervisor”） |
| v1–v3 | VirtualBox 是第二类（宿主型）监控器，需要先有宿主操作系统，以常规应用程序的方式安装。Windows 宿主与 Linux 客体是示例。 | Xen 项目手册（“Type 2 hypervisors like VirtualBox”）；Smith 与 Nair，第 14 页 §1.4.1（“the installation process is similar to installing a typical application program”）；[Oracle VirtualBox 7.2，Portability](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/Introduction.html) |
| v4–v6 | 例子中的客体使用 VDI 镜像：VirtualBox 把客体虚拟磁盘的读写转成宿主上镜像文件的读写。物理落盘时机由宿主缓存等机制决定。“比如”标明这是一次示例写入。 | [Oracle VirtualBox 7.2，Disk Image Files、Host Input/Output Caching](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/storage.html) |
| v7 | 宿主型监控器可以依靠宿主操作系统提供设备驱动和其他底层服务。“借它干活”指这种依赖，v4–v6 的文件写入是其中一例。 | Smith 与 Nair，第 14 页 §1.4.1（“virtualizing software can rely on the host OS to provide device drivers and other lower-level services”） |
| j1–j3 | 进程虚拟机的运行时软件运行在操作系统之上，为一个客体进程而创建，在该进程结束时停止支持。JVM 属于这一类（高级语言虚拟机）。 | Smith 与 Nair，第 8 页（“The runtime is created to support a guest process and runs on top of an operating system … terminates support when the guest process terminates”）、第 12 页 |
| j4–j5 | Java 源程序编译后得到含 JVM 字节码的类文件。字节码是一套虚拟指令集，不针对某款真实处理器，供各平台上实现的 JVM 执行。旁白省略“类文件”一词，画面保留。 | Smith 与 Nair，第 12 页（virtual ISA、bytecodes）；[JVMS 21，§2、§2.1](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html) |
| j6–j9 | `main` 调用 `add(2, 3)`。从底到顶，`add` 的操作数栈依次为 `[]`、`[2]`、`[2, 3]`、`[5]`。第四条指令返回整数，调用方打印 `5`。偏移 0–3 均取自 `javap -c`。栈的变化按规范推导，体现指令语义。旁白称“叠进一个栈”，画面标“操作数栈”。 | [本片回显](lab/add.txt)；[JVMS 21，§2.6.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.6.2)；[JVMS 21，§6.5 的 iload、iadd、ireturn](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5) |
| j10–j11 | 虚拟指令集代码可分发到不同平台，由各平台上实现的 JVM 执行（实现可逐条解释，也可编译成宿主机器指令，旁白不展开）。片中示例只依赖 Java 标准库；实际应用还有类文件版本、依赖和平台相关代码等条件，旁白以「兼容的」概括。 | Smith 与 Nair，第 12 页；[JVMS 21，§5.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.2) |
| c1–c3、c5 | 系统虚拟机提供完整的系统环境，供操作系统使用；进程虚拟机为单个进程提供执行环境。这是 Smith 与 Nair 的两大类划分。系统虚拟机再按监控器直接在裸机上还是在宿主操作系统上分第一类、第二类。 | Smith 与 Nair，第 8–9 页、第 14 页 §1.4.1；Xen 项目手册 |
| c4 | VMware 官网把 ESX 列为第一类 hypervisor 的例子，把 VMware Fusion 列为第二类；Xen 项目手册把 VMware Workstation 与 VirtualBox 并列为第二类。第一类「直接运行在主机硬件上」，第二类「像其他程序一样运行在操作系统上」。 | [VMware，What is a hypervisor?](https://www.vmware.com/topics/hypervisor)（“Type 1 hypervisor examples: ESX. Hyper-V, Citrix, Xen, Linux KVM”“Type 2 hypervisor examples: VMware Fusion, Oracle VM, VirtualBox”）；[Xen 项目手册](https://handbook.xenproject.org/users/introduction.html)（Type 2 hypervisors like VirtualBox or VMware Workstation） |
| c6–c7 | 容器不模拟整台电脑，不启动自己的操作系统与内核；容器仍然是进程，同一台机器上的容器共用这台机器的内核，彼此由内核隔开。Docker 称容器「virtualize the operating system instead of hardware」，与系统虚拟机、进程虚拟机都不同类。「容器里就是程序本身」指容器中运行的是应用进程，而不是一台虚拟机。 | [Docker 文档，What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)（2026-10-21 核验版：“A virtual machine (VM) also isolates software, but it does so by pretending to be a whole computer. Every VM boots its own complete operating system, including its own kernel … A container doesn’t. It’s still a process, so every container on a machine shares that machine’s kernel.”）；[Docker，What is a Container?](https://www.docker.com/resources/what-container/)（“containers virtualize the operating system instead of hardware”“share the OS kernel with other containers, each running as isolated processes in user space”） |
| c8 | 虚拟化软件可以组合使用。客体 Linux 提供进程所需的操作系统接口，因此可以运行 JVM。 | Smith 与 Nair，第 9 页图 8c；[JVMS 21，§1.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2)；[Oracle VirtualBox 7.2，Guest Operating Systems](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/Introduction.html) |

## 画面事实（第 8 稿制作，2026-11-28）

画面上出现、旁白没有说的陈述，按场景列出。注解（`data-gloss`）的第一句都是定义。

| 位置 | 画面上的陈述 | 依据 |
| --- | --- | --- |
| 开场 | JVM 的英文全称 Java Virtual Machine；终端命令 `java Add` | [JVMS 21，§1.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2)；[本片回显](lab/add.txt) |
| 开场 o7 注解 | 客体系统（guest）是装在虚拟机里的操作系统，「以为自己管的是一台真电脑」 | Smith 与 Nair，第 8 页（guest 术语）、第 13 页 §1.4（VMM 截获并代办，客体软件察觉不到） |
| 开场 o8 注解 | 系统虚拟机是软件造出的一整台电脑，处理器、内存、磁盘都有，上面能装一套操作系统 | Smith 与 Nair，第 8 页（system virtual machine 提供完整系统环境）；Oracle VirtualBox 7.2，Virtual Hardware |
| 第一类 x1 注解 | 监控器（Hypervisor）掌管真实硬件，把处理器、内存、磁盘分给各台虚拟机 | Smith 与 Nair，第 13 页 §1.4；Xen 4.16 管理指南（“Xen manages RAM, schedules virtual CPUs on the available physical CPUs”） |
| 第一类 x2 | 客体对虚拟磁盘的一次写入被监控器截下，由它写到真磁盘上（示意路线） | Smith 与 Nair，第 13 页 §1.4（截获、检查、代为完成） |
| 第一类 x4–x5 | 裸金属（bare metal）：没装任何操作系统的硬件本身；Xen 下面没有操作系统 | 见上表 x3–x5 行 |
| 第一类 x6 注解 | Dom0 是 Xen 开机时自动启动的虚拟机，通常是 Linux，用来创建和管理其他虚拟机 | Xen 4.16 管理指南（“When Xen boots, dom0 is automatically started as well. Dom0 is a virtual machine”）；见上表 x6–x8 行 |
| 第一类 x8 注解 | 第一类（Type 1）：监控器直接装在硬件上，所有虚拟机，包括 Dom0，都排在它上面 | Xen 项目手册（“All domains, dom0 included, sit directly on the hypervisor”） |
| 第二类 v2 | VirtualBox 是 Oracle 的产品，和浏览器、编辑器一样是宿主系统上的程序 | [Oracle VirtualBox 7.2，Introduction](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/Introduction.html)；Smith 与 Nair，第 14 页 §1.4.1（安装过程类似一般应用程序）。浏览器、编辑器只是示意的普通程序 |
| 第二类 v3 注解 | 宿主系统（host）是先装在真电脑上的操作系统，监控器作为它上面的一个程序运行 | Smith 与 Nair，第 8 页（host 术语）、第 14 页 §1.4.1 |
| 第二类 v5–v6 | 虚拟磁盘的数据存在宿主上的镜像文件 `disk.vdi` 里，「同一份数据」 | 见上表 v4–v6 行（VDI 镜像） |
| 第二类 v7 注解 | 第二类（Type 2）：监控器像普通程序一样装在宿主系统上，设备驱动这类底层的事交给宿主系统 | Smith 与 Nair，第 14 页 §1.4.1（“virtualizing software can rely on the host OS to provide device drivers and other lower-level services”） |
| 进程虚拟机 j4 注解 | 字节码是一套虚拟指令，`javac` 编译后存进类文件 `Add.class`，由 JVM 执行 | 见上表 j4–j5 行；[本片回显](lab/add.txt) |
| 进程虚拟机 j4–j9 | 四条指令的中文说明：取参数 a、取参数 b、两数相加、返回结果 | [JVMS 21，§6.5 的 iload_&lt;n&gt;、iadd、ireturn](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5)；`add(int a, int b)` 的参数顺序见 [Add.java](lab/Add.java) |
| 进程虚拟机 j6 注解 | 操作数栈：JVM 算东西用的一摞格子，后放进去的先取出来 | [JVMS 21，§2.6.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.6.2)（“Each frame contains a last-in-first-out (LIFO) stack known as its operand stack.”“Both of the int values are popped from the operand stack. They are added, and their sum is pushed back onto the operand stack.”）。2026-11-28 核验 |
| 进程虚拟机 j10 | 同一份 `Add.class` 交给 Windows 与 Linux 上的 JVM，都打印 5 | 见上表 j10–j11 行。两台的结果是示意，本片只在 Windows 上实测运行过 |
| 进程虚拟机 j11 注解 | 进程虚拟机给单个程序（进程）提供执行环境，程序结束它也结束；JVM 是一例 | 见上表 j1–j3 行 |
| 回答开头 c7 注解 | 内核是操作系统的核心，夹在硬件和程序之间：分配内存、安排谁用处理器、驱动设备 | [Red Hat，What is the Linux kernel?](https://www.redhat.com/en/topics/linux/what-is-the-linux-kernel)（页面标注 2026-10-30 更新；“the core interface between a computer’s hardware and its processes”，并列出内存管理、进程管理、设备驱动）。2026-11-28 核验 |
| 回答开头 c6–c7 | 每台虚拟机自带内核；容器里是程序，彼此隔开，共用宿主系统的同一个内核 | 见上表 c6–c7 行（Docker 文档） |
| 回答开头 c8 | 硬件、Windows（宿主）、VirtualBox（监控器）、Linux 客体、JVM 叠成一摞 | 见上表 c8 行 |
| 仪表 | 右上角「离硬件隔几层软件」按画面上的分层计数：Linux 客体在第一类下隔 1 层（监控器），在第二类下隔 2 层（VirtualBox、Windows）；Java 程序隔 2 层（JVM、操作系统）；容器里的程序隔 1 层（宿主系统）；套着用时 Java 程序隔 4 层。这是示意图的层数，不是性能指标 | Smith 与 Nair，第 9 页图 8、第 14 页 §1.4.1 的分层示意 |

## 画面事实（预览 r3 · 器件画法，2026-11-28）

r3 把硬件画成器件：CPU 是芯片，内存是一根带格子的内存条，磁盘是分扇区的盘面；虚拟硬件是同样三样的虚线版。格子与扇区的颜色表示「分给了谁、谁在用」，是分配关系的示意，不是物理字节或真实比例。全片从机柜出现到对比讲完，左上角标「示意」（docs/standards.md 第 1 节）。

| 位置 | 画面上的陈述 | 依据 |
| --- | --- | --- |
| 全片 | 颜色：客体（Linux）客体色；宿主或别的操作系统、普通程序灰色；监控器与 JVM 青柠；冲突与流动的数据琥珀色 | 本片图形语言，见 README「设计」 |
| 开场 o4–o5 | Linux 连上三样器件，内存格子、磁盘扇区、CPU 都涂成它的颜色；Windows 也连上来，两边都当整套硬件归自己，格子变成琥珀色（冲突） | 见上表 o4–o5 行：常规操作系统直接管理内存、调度并驱动设备；系统虚拟机要解决的正是一套硬件分给多个操作系统 |
| 开场 o6–o8 | Linux 改连虚线画的虚拟硬件（虚拟内存条、虚拟磁盘涂成客体色），真硬件只剩 Windows 在用；两者之间空着 | 见上表 o6–o8 行 |
| 第一类 x1 | 监控器自己占两格内存，给虚拟机划出四格内存、两格磁盘与处理器；虚线从虚拟器件连到分给它的那一段 | Xen 4.16 管理指南（“Xen manages RAM, schedules virtual CPUs on the available physical CPUs”）；Smith 与 Nair，第 13 页 §1.4 |
| 第一类 x2 | 客体写进虚拟磁盘的一格；数据被监控器截下，落到真磁盘上分给这台虚拟机的那一格 | 见上表 x2 行（示意路线） |
| 第一类 x4–x7 | 从开机讲起：开机前还没有谁分到内存，磁盘上存着的东西还在；Xen 先跑起来，内存条上先有它的两格，处理器归它；随后 Dom0 分到三格，客体分到四格，两台虚拟机待遇相同 | Xen 4.16 管理指南（“When Xen boots, dom0 is automatically started as well. Dom0 is a virtual machine”；“Xen manages RAM”）；Xen 项目手册（“All domains, dom0 included, sit directly on the hypervisor”）。画面不表示 Xen 是引导器之后第一个运行的程序（见复核 2026-11-25 第 2 稿一条） |
| 第二类 v1–v2 | Windows 开机后先占头几格内存；浏览器、编辑器、VirtualBox 各从 Windows 那里分到内存；客体的内存是 VirtualBox 那一段后面再接的四格，外面一圈青柠框表示都归 VirtualBox 向 Windows 要来 | [Oracle VM VirtualBox 6.0 用户手册 §3.5.1](https://docs.oracle.com/en/virtualization/virtualbox/6.0/user/settings-system.html)（“Base Memory: Sets the amount of RAM that is allocated and given to the VM when it is running. The specified amount of memory will be requested from the host OS … and will not be available to the host while the VM is running.”）。7.2 手册的网页版没有找到同一段（2026-11-28 查过 Introduction 页，另两个候选地址 404），这里用 6.0 版原话，宿主式架构未变；Smith 与 Nair，第 14 页 §1.4.1 |
| 第二类 v5 | VirtualBox 把数据写进 disk.vdi 之后，由 Windows 写到真磁盘上；在 Windows 眼里那一格是它的一个文件（灰色） | 见上表 v4–v6、v7 行（宿主提供设备驱动；物理落盘时机由宿主缓存决定，画面只示意路线） |
| 进程虚拟机 j3、j6 | JVM 启动时亮起、从操作系统分到两格内存；程序结束，它熄灭，两格还回去；演示加法那一次运行再亮起 | 见上表 j1–j3 行；Red Hat，What is the Linux kernel?（内核负责内存管理与进程管理） |
| 回答开头 c1–c5 | 各台机柜的内存条按前几场同样的规则涂色 | 同上各行 |
| 回答开头 c6–c7 | 容器那一边的内存格子都是灰色：容器里是宿主系统上的进程 | 见上表 c6–c7 行（Docker 文档：“It’s still a process”） |
| 回答开头 c8 | JVM 出现时，客体那根虚线内存条上两格变成青柠：JVM 用的内存在客体的（虚拟）内存里 | 见上表 c8 行：客体 Linux 为 JVM 进程提供操作系统接口 |

## 复核

2026-11-25 第 6–7 稿复核：按策划者要求加入 VMware 与 Docker。VMware 的分类取自 VMware 官网的 hypervisor 介绍页（该页未写日期）与 Xen 项目手册；Docker 取自 Docker 官方文档（页面标注 2026-10-21 核验）与 Docker 官网。页面原文存于本地 `research/_src/`（不入库）。KVM 归类存在争议，本片不提。

2026-11-25 第 3–5 稿复核：「裸金属」「开源」两处新说法分别对 Xen 项目手册与 Xen 4.16 管理指南的原话核对，见 x3–x5 行。本片不比较快慢，第 5 稿结尾也不涉及性能。

2026-11-25 第 2 稿复核：逐页读了 Smith 与 Nair 第 5、8、9、12–14 页的原文（PDF 文字层无法抽取，按页面图像核对），重新读了 Xen 项目手册与 Xen 4.16 管理指南的相关段落，原话摘录见上表。管理指南没有写 Xen 是引导器之后第一个运行的程序，旁白只说 Xen 直接在硬件上启动，下面没有操作系统。Smith 与 Nair 写到宿主型因多经一层软件可能损失效率，本片不比较快慢，第 1 稿 c3 删去。

本轮复查了两种架构的示意边界和 JVM 的数字、指令顺序。Java 实际编译、反汇编并运行。Xen 和 VirtualBox 使用官方文档与相关资料交叉核对，本轮没有启动两套环境实测。混合实现、跨指令集仿真与容器留在本片范围之外。
