/* SPDX-License-Identifier: GPL-3.0-or-later */
// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]。字幕写正式拼写、不带句末标点；送去合成时补一个句号，
// 读法放在 SAY 表或 tts 字段。*词* 标出术语，第一次出现的那句说完时画面上要有 data-gloss 相同的注解。
// 本系列的时间线是定长的：场景的 at 是它开始的时刻；上一场说不完记入 L.problems，总闸门不通过。TOTAL 即片名里的秒数。
// 浏览器与 Node 共用本文件（工具读它排时间线）。只做中文。
(function (root) {
  const TOTAL = 192;
  const LANG = 'zh';
  const pick = (value) => value;
  const tr = (zh) => zh;
  const SCRIPT = [
    {
      // 钩子 → 先看第一个：拆开这台电脑，Windows 管着全部硬件 → Linux 也要管，硬件只有一套 → 给 Linux 造一台虚拟的电脑
      id: 'open', at: 0, chap: null, lead: 0.5, tail: 0.3,
      cues: [
        ['o1', '在 Windows 上用 VirtualBox 开一台虚拟机，跑 Linux'],
        ['o2', '跑 Java 程序的 JVM，也叫虚拟机'],
        ['o3', '它们是一回事吗？', { gap: 0.45 }],
        ['title', null, { pause: 4.2, gap: 0.35 }],
        ['o4', '先看第一个，把这台电脑拆开'],
        ['o5', '平时，Windows 直接管着处理器、内存和磁盘', { gap: 0.4 }],
        ['o6', 'Linux 也是操作系统，也要直接管这些硬件'],
        ['o7', '可硬件只有一套，两个系统怎么同时管？', { gap: 0.5 }],
        ['o8', '办法是用软件，给 Linux 造一台虚拟的电脑', { gap: 0.4 }],
        ['o9', '这台虚拟的电脑，叫*系统虚拟机*'],
        ['o10', '装在里面的 Linux，叫*客体系统*', { gap: 0.6 }],
      ],
    },
    {
      // 还在这台电脑里：造虚拟电脑的是 VirtualBox，一个普通程序 → 它替虚拟机去用真硬件：监控器 → 宿主系统 → 一次写盘 → 第二类
      id: 'type2', at: 40.75, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['v1', '造这台虚拟电脑的，正是 VirtualBox'],
        ['v2', '它像普通软件一样，装在 Windows 上', { gap: 0.45 }],
        ['v3', '造出虚拟机、替它去用真硬件的软件，叫*虚拟机监控器*', { gap: 0.5 }],
        ['v4', '这套 Windows，叫*宿主系统*', { gap: 0.5 }],
        ['v5', '比如客体往自己的磁盘写一份数据', { gap: 0.4 }],
        ['v6', 'VirtualBox 把它写进 Windows 上的一个文件', { gap: 0.5 }],
        ['v7', '客体看到一块盘，Windows 只看到一个文件', { gap: 0.5 }],
        ['v8', '监控器借宿主系统干活，这叫*第二类*，也叫宿主型', { gap: 0.7 }],
      ],
    },
    {
      // 把 Windows 这层去掉：监控器直接装在硬件上，Xen → 裸金属 → 没了 Windows 谁来管虚拟机：Dom0 → 第一类
      id: 'type1', at: 72.5, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['x1', '那第一类呢？把 Windows 这层去掉', { gap: 0.4 }],
        ['x2', '监控器直接装在硬件上，比如开源的 Xen', { gap: 0.5 }],
        ['x3', '开机后，Xen 直接跑在*裸金属*上', { gap: 0.4 }],
        ['x4', '就是没装操作系统、光秃秃的硬件', { gap: 0.5 }],
        ['x5', '没了 Windows，谁来管理这些虚拟机？'],
        ['x6', 'Xen 会启动一套负责管理的 Linux'],
        ['x7', '连它也是 Xen 上的一台虚拟机', { gap: 0.5 }],
        ['x8', '监控器直接装在裸金属上，这叫*第一类*，也叫裸金属型', { gap: 0.7 }],
      ],
    },
    {
      id: 'process', at: 103, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['j1', '再看 JVM，它也要一整套操作系统吗？'],
        ['j2', '不用。JVM 只是操作系统上的一个程序'],
        ['j3', '随 Java 程序启动，也随它结束', { gap: 0.5 }],
        ['j4', '它跑的，是 Java 源码编译出的*字节码*'],
        ['j5', '这是写给 JVM 的指令，不针对哪款真实处理器', { gap: 0.6 }],
        ['j6', '比如程序调用加法，传入 2 和 3', { gap: 0.4 }],
        ['j7', '头两条指令，把 2 和 3 依次叠进一个栈', { gap: 0.5 }],
        ['j8', '加法指令取出这两个数，把 5 放回去', { gap: 0.6 }],
        ['j9', '最后一条把 5 返回，程序打印出 5', { gap: 0.6 }],
        ['j10', '同一份字节码，能交给不同平台上兼容的 JVM 去跑', { gap: 0.6 }],
        ['j11', '只给一个程序提供执行环境的，叫*进程虚拟机*', { gap: 0.7 }],
      ],
    },
    {
      id: 'compare', at: 147.25, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['c1', '开头那两个虚拟机不是一回事，要看谁在用它', { gap: 0.5 }],
        ['c2', '操作系统用的，是系统虚拟机', { gap: 0.4 }],
        ['c3', '监控器在裸金属上是第一类，在宿主系统上是第二类', { gap: 0.5 }],
        ['c4', 'VMware 的 ESX 是第一类，Workstation 是第二类', { gap: 0.6 }],
        ['c5', '单个程序用的，是进程虚拟机', { gap: 0.6 }],
        ['c6', 'Docker 容器两样都不是：它不造虚拟电脑', { gap: 0.4 }],
        ['c7', '容器里就是程序本身，只是被隔开，共用宿主系统的内核', { gap: 0.7 }],
        ['c8', '这些还能套着用：VirtualBox 里的 Linux，照样能跑 JVM', { gap: 0.9 }],
      ],
    },
    {
      // 片尾名单：策划、参与模型与分工、开源视频的仓库地址。约 7.5 秒，不配旁白
      id: 'outro', at: 184, chap: null, lead: 0.5, tail: 0,
      cues: [['z1', null, { pause: 7.0, credits: true }]],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面。
  const SAY = [
    [/VMware/g, 'V M ware'],
    [/VirtualBox/g, 'Virtual Box'],
    [/ESX/g, 'E S X'],
    [/Xen/g, 'Zen'],
    [/JVM/g, 'J V M'],
  ];
  const strip = (text) => text.replace(/\*/g, '');
  const ttsNorm = (text) => {
    for (const [match, reading] of SAY) text = text.replace(match, reading);
    return text;
  };
  const ttsText = ([, caption, options]) => (options && options.tts) || ttsNorm(strip(caption) + (/[？！]$/.test(caption) ? '' : '。'));
  // 没有实测时长时的估算（合成旁白之前的占位）
  const estimate = (text) => 0.35 + text.replace(/[，。？！：；、\s]/g, '').length / 5.2;

  function layoutScript(DUR = {}) {
    let time = 0;
    const cues = {}, scenes = [], order = [], problems = [];
    const pinTo = (at, target) => {
      const last = scenes[scenes.length - 1];
      if (time > at + 1e-6) {
        problems.push(`场景 ${last.id} 的旁白超出${target} ${(time - at).toFixed(2)} 秒（到 ${time.toFixed(2)}s，应在 ${at}s 之前说完）`);
        return;
      }
      last.slack = +(at - time).toFixed(3);
      time = at;
      last.end = time;
    };
    for (const scene of SCRIPT) {
      if (scenes.length) pinTo(scene.at, `下一场 ${scene.id} 的定点`);
      const start = time;
      time += scene.lead;
      const first = time;
      for (const cue of scene.cues) {
        const [id, cap, options = {}] = cue;
        const measured = DUR[id];
        const silent = options.pause != null;
        const tts = silent ? null : ttsText(cue);
        const d = silent ? options.pause : (measured ? measured.d : estimate(tts));
        cues[id] = { id, scene: scene.id, cap, start: time, end: time + d, d, silent, tts, words: measured ? measured.words : null };
        order.push(id);
        time += d + (options.gap != null ? options.gap : 0.3);
      }
      time += scene.tail;
      scenes.push({ id: scene.id, chap: scene.chap, start, first, end: time, lead: scene.lead, slack: 0 });
    }
    pinTo(TOTAL, '全片时长');
    return { cues, scenes, order, total: time, problems };
  }

  const api = { SCRIPT, LANG, pick, tr, layoutScript, ttsText, ttsNorm, strip, TOTAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { Object.assign(root, api); root.DUR = (root.DUR_ALL || {})[LANG] || {}; }
})(typeof window !== 'undefined' ? window : globalThis);
