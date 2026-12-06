// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 多语言时字幕写成 { zh: '…', en: '…' }；只有一种语言时直接写字符串。tts、gap、章节标题同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 8, credits: true }]；不写入旁白正文，不设置 tts。名单由 scenes/s9_credits.js 从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
//
// 本片的写法约定：
// - 一句口播被拆成两条字幕时，前一条带 tts（以逗号收尾，读法已写全，SAY 表不再作用于它），gap 取 0.15，让它读成一个整句。
// - 问句带 tts，避免缺省读法在「？」后面再补一个句号。
// - 字幕不带句末标点；数字、拉丁字母与汉字之间留一个空格。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 2.6, tail: 0.8,
      cues: [
        ['o1', '2003 年 6 月 23 日，旧金山', { gap: 0.35 }],
        ['o2', '苹果的开发者大会上，一台铝机箱的新机器被推上台', { gap: 0.5 }],
        ['o3', '它叫 Power Mac G5', { tts: '它叫 Power Mac G 五，', gap: 0.15 }],
        ['o4', '处理器是 IBM 与苹果共同设计的 *PowerPC* G5', { gap: 0.5 }],
        ['o5', '苹果说，它是世界上最快的个人电脑', { gap: 0.6 }],
        ['o6', '乔布斯又给了一个数字：十二个月之内，主频到 3 GHz', { gap: 0.9 }],
        ['o7', '一年后，还是这个大会', { gap: 0.4 }],
        ['o8', '乔布斯站上台，问了一句：发生了什么？', { tts: '乔布斯站上台，问了一句：发生了什么？', gap: 1.2 }],
        ['o9', '从 1994 到 2006 年，麦金塔用了十二年的 PowerPC', { gap: 0.4 }],
        ['o10', '这十二年里，它带苹果走过最危险的几年', { tts: '这十二年里，它带苹果走过最危险的几年，', gap: 0.15 }],
        ['o11', '也带苹果撞上了一堵墙', { gap: 0.6 }],
        ['o12', '要讲清这堵墙，得先回到 1991 年', { gap: 0.8 }],
      ],
    },
    {
      id: 'ally', chap: ['01', '结盟'], lead: 2.3, tail: 0.7,
      cues: [
        ['a1', '1991 年 10 月，苹果、IBM、摩托罗拉结成同盟', { gap: 0.5 }],
        ['a2', '同盟的目标，是做一套开放标准的计算机平台', { tts: '同盟的目标，是做一套开放标准的计算机平台，', gap: 0.15 }],
        ['a3', '挑战微软和英特尔在个人电脑上的支配地位', { gap: 0.6 }],
        ['a4', '处理器以 IBM 的 POWER 架构为基础', { gap: 0.3 }],
        ['a5', '由 IBM 和摩托罗拉生产，苹果把它装进麦金塔', { gap: 0.6 }],
        ['a6', '同盟的宏大计划大多没有做成', { gap: 0.35 }],
        ['a7', 'Taligent 和 Kaleida 两家软件公司先后失败', { gap: 0.3 }],
        ['a8', '开放标准也少有人采用', { gap: 0.5 }],
        ['a9', '留下来的，是 PowerPC 这颗处理器', { gap: 0.7 }],
        ['a10', '两年半后，它进了苹果的机器', { gap: 0.9 }],
      ],
    },
    {
      id: 'swap', chap: ['02', '换心'], lead: 2.3, tail: 0.7,
      cues: [
        ['b1', '1994 年 3 月 14 日', { tts: '1994 年 3 月 14 日，', gap: 0.15 }],
        ['b2', '苹果发布第一批 Power Macintosh', { gap: 0.4 }],
        ['b3', '三款机器，用的都是 PowerPC 601', { tts: '三款机器，用的都是 PowerPC 六零一，', gap: 0.15 }],
        ['b4', '第一代由三家公司合作完成的处理器', { gap: 0.6 }],
        ['b5', '机器的样子没有变', { gap: 0.3 }],
        ['b6', '6100 用的还是上一代 Centris 610 的薄方盒机箱', { gap: 0.5 }],
        ['b7', '变的是里面', { gap: 0.3 }],
        ['b8', '原有的 68000 程序不能直接运行', { tts: '原有的 68000 程序不能直接运行，', gap: 0.15 }],
        ['b9', '苹果在系统里放了一个*模拟器*，让它们照常运行', { gap: 0.7 }],
        ['b10', '这次换处理器，没有带来转机', { gap: 0.5 }],
        ['b11', '1997 年 8 月，微软向苹果投资 1.5 亿美元', { tts: '1997 年 8 月，微软向苹果投资一点五亿美元，', gap: 0.15 }],
        ['b12', '条件是 Office 继续支持 Mac，IE 成为默认浏览器', { gap: 0.7 }],
        ['b13', '一年后，转机出现了', { gap: 0.9 }],
      ],
    },
    {
      id: 'blue', chap: ['03', '蓝色'], lead: 2.3, tail: 0.7,
      cues: [
        ['c1', '1998 年 5 月 6 日，库比蒂诺。苹果发布 iMac', { gap: 0.5 }],
        ['c2', '233 MHz 的 PowerPC G3，15 英寸显像管', { tts: '233 兆赫兹的 PowerPC G 三，15 英寸显像管，', gap: 0.15 }],
        ['c3', '机箱是半透明的邦迪蓝，没有软驱', { tts: '机箱是半透明的邦迪蓝，没有软驱，', gap: 0.15 }],
        ['c4', '键盘和鼠标改用 USB', { gap: 0.6 }],
        ['c5', '上市 139 天，卖出 80 万台', { gap: 0.5 }],
        ['c6', '到 1998 年 12 月底的那个季度', { tts: '到 1998 年 12 月底的那个季度，', gap: 0.15 }],
        ['c7', '苹果净赚 1.52 亿美元', { gap: 0.4 }],
        ['c8', '一年前同一个季度，这个数字是 4700 万', { gap: 0.7 }],
        ['c9', '1999 年 1 月，iMac 有了五种颜色', { gap: 0.6 }],
        ['c10', '半年后，苹果发布了 G4', { gap: 0.9 }],
      ],
    },
    {
      id: 'aqua', chap: ['04', 'Aqua'], lead: 2.3, tail: 0.7,
      cues: [
        ['d1', '1999 年 8 月，Power Mac G4 发布', { gap: 0.35 }],
        ['d2', '苹果称它是第一台达到超级计算机水平的个人电脑', { gap: 0.6 }],
        ['d3', '2000 年 1 月，苹果展示新的操作系统 Mac OS X', { gap: 0.4 }],
        ['d4', '界面叫 *Aqua*：按钮和滑块像水一样半透明', { tts: '界面叫 Aqua：按钮和滑块像水一样半透明，', gap: 0.15 }],
        ['d5', '最小化的窗口收进 Dock', { gap: 0.6 }],
        ['d6', '2001 年 3 月 24 日，Mac OS X 正式上市', { tts: '2001 年 3 月 24 日，Mac O S X 正式上市，', gap: 0.15 }],
        ['d7', '售价 129 美元', { gap: 0.4 }],
        ['d8', '旧的 Mac OS 9 程序不用重写', { tts: '旧的 Mac O S 九程序不用重写，', gap: 0.15 }],
        ['d9', '在 *Classic* 环境里照常运行', { gap: 0.5 }],
        ['d10', '做法和 1994 年一样：让旧程序在新机器上继续跑', { gap: 0.7 }],
        ['d11', '2002 年 1 月，Mac OS X 成为所有新 Mac 的默认系统', { gap: 0.6 }],
        ['d12', '接下来登场的，是 G5', { gap: 0.9 }],
      ],
    },
    {
      id: 'wall', chap: ['05', '撞墙'], lead: 2.3, tail: 0.7,
      cues: [
        ['e1', '2003 年 6 月，Power Mac G5 发布', { gap: 0.4 }],
        ['e2', '处理器用 130 纳米工艺制造', { gap: 0.4 }],
        ['e3', '它是第一款 64 位台式机处理器，前端总线 1 GHz', { gap: 0.5 }],
        ['e4', '为了压住它的热量，机箱里划出四个*热区*', { tts: '为了压住它的热量，机箱里划出四个热区，', gap: 0.15 }],
        ['e5', '九个风扇各自调节转速', { gap: 0.7 }],
        ['e6', '然后就是那个承诺：十二个月内到 3 GHz', { gap: 0.9 }],
        ['e7', '2004 年 6 月，同一个大会。3 GHz 没有出现', { gap: 0.5 }],
        ['e8', 'IBM 原以为，把 130 纳米换成 90 纳米', { tts: 'IBM 原以为，把 130 纳米换成 90 纳米，', gap: 0.15 }],
        ['e9', '主频会继续往上走', { gap: 0.4 }],
        ['e10', '结果整个行业都撞了墙', { gap: 0.6 }],
        ['e11', '那一年，英特尔最快的芯片从 3.2 GHz 升到 3.6 GHz', { tts: '那一年，英特尔最快的芯片从 3.2 吉赫兹升到 3.6 吉赫兹，', gap: 0.15 }],
        ['e12', '涨了 12.5%；IBM 从 2.0 升到 2.5，涨了 25%', { gap: 0.6 }],
        ['e13', '乔布斯说，会继续努力，总有一天做到', { gap: 0.8 }],
        ['e14', '2005 年 4 月，G5 升到 2.7 GHz', { gap: 0.4 }],
        ['e15', '10 月，Power Mac G5 Quad 用上两颗双核 2.5 GHz', { gap: 0.5 }],
        ['e16', '3 GHz 始终没有到来', { gap: 1.0 }],
        ['e17', '而笔记本上的 PowerBook', { tts: '而笔记本上的 PowerBook，', gap: 0.15 }],
        ['e18', '用的还是 G4，最高 1.67 GHz', { gap: 0.5 }],
        ['e19', 'G5 太热，放不进笔记本', { gap: 0.9 }],
      ],
    },
    {
      id: 'intel', chap: ['06', '再换一次'], lead: 2.3, tail: 0.7,
      cues: [
        ['f1', '2005 年 6 月 6 日，苹果宣布', { tts: '2005 年 6 月 6 日，苹果宣布：', gap: 0.2 }],
        ['f2', '麦金塔将改用英特尔处理器', { gap: 0.4 }],
        ['f3', '乔布斯说，距离上一次换处理器，已经过去十年', { gap: 0.5 }],
        ['f4', '被问到原因，他只说了一个词：功耗', { gap: 0.6 }],
        ['f5', '苹果给出的数字是：PowerPC 每瓦 15 个性能单位', { tts: '苹果给出的数字是：PowerPC 每瓦 15 个性能单位，', gap: 0.15 }],
        ['f6', '英特尔是 70 个', { gap: 0.7 }],
        ['f7', '旧的 PowerPC 程序', { tts: '旧的 PowerPC 程序，', gap: 0.15 }],
        ['f8', '由 *Rosetta* 现场翻译成英特尔的指令', { gap: 0.7 }],
        ['f9', '2006 年 1 月，MacBook Pro 发布', { gap: 0.35 }],
        ['f10', '苹果说，它的性能相当于两颗 G5，机身厚一英寸', { gap: 0.6 }],
        ['f11', '2006 年 8 月，Mac Pro 发布', { gap: 0.35 }],
        ['f12', '苹果说，从第一台英特尔麦金塔到全系列换完', { tts: '苹果说，从第一台英特尔麦金塔到全系列换完，', gap: 0.15 }],
        ['f13', '只用了 210 天', { gap: 0.4 }],
        ['f14', '它的两颗双核至强处理器，主频最高 3.0 GHz', { gap: 0.7 }],
        ['f15', 'PowerPC 没做到的 3 GHz，换了处理器之后到了', { gap: 1.0 }],
      ],
    },
    {
      id: 'coda', chap: ['07', '尾声'], lead: 2.3, tail: 1.2,
      cues: [
        ['g1', '2020 年 6 月，苹果宣布麦金塔第三次换处理器', { gap: 0.4 }],
        ['g2', '这一次，处理器由苹果自己设计', { gap: 0.5 }],
        ['g3', '旧的英特尔程序，由 Rosetta 2 继续翻译', { gap: 0.8 }],
        ['g4', '回到开头那个问题：3 GHz 为什么没有到？', { tts: '回到开头那个问题：3 GHz 为什么没有到？', gap: 0.6 }],
        ['g5', 'IBM 的 90 纳米工艺撞了墙', { tts: 'IBM 的 90 纳米工艺撞了墙，', gap: 0.15 }],
        ['g6', '而苹果的笔记本，等不起一颗放不进去的处理器', { gap: 0.8 }],
        ['g7', '十二年里，苹果能决定机器长什么样', { tts: '十二年里，苹果能决定机器长什么样，', gap: 0.15 }],
        ['g8', '却决定不了处理器什么时候换代', { gap: 0.7 }],
        ['g9', '三次换处理器，用的是同一个办法', { tts: '三次换处理器，用的是同一个办法：', gap: 0.2 }],
        ['g10', '让旧程序，在新机器上继续跑', { gap: 1.2 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [
        ['credits', null, { pause: 8, credits: true }],   // 片尾名单：只上画面，不配旁白；名单取自 project.json 的 credits
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/PowerPC/g, 'Power P C'],
      [/Power Mac G5/g, 'Power Mac G 五'],
      [/PowerBook/g, 'Power Book'],
      [/Mac OS X/g, 'Mac O S X'],
      [/G5/g, 'G 五'],
      [/G4/g, 'G 四'],
      [/G3/g, 'G 三'],
      [/GHz/g, '吉赫兹'],
      [/MHz/g, '兆赫兹'],
      [/68040/g, '六八零四零'],
      [/601/g, '六零一'],
      [/1299/g, '一千二百九十九'],
      [/IBM/g, 'I B M'],
      [/USB/g, 'U S B'],
      [/IE/g, 'I E'],
      // 多音字只按具体词替换，例：[/逐行/g, '逐航']；不要全局替换「行」字。
    ],
    en: [
      [/\bSAY\b/g, 'S A Y'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

  // 没有实测时长时的估算（合成旁白之前的占位）
  const estimate = (text) => (LANG === 'zh' ? 0.35 + text.replace(/[，。：；、\s]/g, '').length / 5.2 : 0.3 + text.split(/\s+/).length / 2.7);

  // 由脚本与实测时长算出整条时间线；浏览器端排动画、Node 端混音与检查都用它
  function layoutScript(DUR) {
    DUR = DUR || {};
    let t = 0;
    const cues = {}, scenes = [], order = [];
    for (const sc of SCRIPT) {
      const s0 = t;
      t += sc.lead || 0;
      const first = t;
      for (const c of sc.cues) {
        const [id, cap, o = {}] = c;
        const meas = DUR[id];
        const d = o.pause != null ? o.pause : (meas ? meas.d : estimate(ttsText(c)));
        cues[id] = { id, scene: sc.id, cap, start: t, end: t + d, d, silent: o.pause != null, tts: o.pause != null ? null : ttsText(c), words: meas ? meas.words : null };
        order.push(id);
        t += d + (o.gap != null ? o.gap : 0.3);
      }
      t += sc.tail || 0.6;
      scenes.push({ id: sc.id, chap: sc.chap, start: s0, first, end: t, lead: sc.lead || 0 });
    }
    return { cues, scenes, order, total: t };
  }

  const api = { SCRIPT, LANG, pick, tr, layoutScript, ttsText, ttsNorm, strip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { Object.assign(root, api); root.DUR = (root.DUR_ALL || {})[LANG] || {}; }
})(typeof window !== 'undefined' ? window : globalThis);
