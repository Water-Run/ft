// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 多语言时字幕写成 { zh: '…', en: '…' }；tts、gap、pause 同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
//
// 本系列（XX 秒速通）的时间线是定长的：片名里的秒数就是成片的时长，各语言相同。
// - 场景的 at 是它开始的时刻（秒）。上一场的旁白说完之后，余下的时间留白到这一刻；说不完就是超出，记入 L.problems，总闸门不通过。
// - TOTAL 是全片的时长，最后一场补齐到这一刻。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const TOTAL = 200;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['o1', '按 Ctrl+F，只能搜一个写死的词。', { gap: 0.5 }],
        ['o2', '想把一篇文字里的日期全找出来，得换个说法：', { gap: 0.3 }],
        ['o3', '不说找哪个词，只说日期长什么样。', { gap: 0.5 }],
        ['o4', '这种说法，叫*正则表达式*。', { gap: 0.6 }],
        ['oT', null, { pause: 3.0 }],
      ],
    },
    {
      id: 'what', at: 18.6, chap: null, lead: 0.7, tail: 0.3,
      cues: [
        ['w1', '拿这行字试。写 2026，只找得到这个年份。', { gap: 0.4 }],
        ['w2', '换成反斜杠 d，代表任意一个数字；', { gap: 0.25 }],
        ['w3', '加上花括号 4，表示前面这个重复四次，', { gap: 0.2 }],
        ['w4', '连着的四个数字都亮了，订单号的前四位也混了进来。', { gap: 0.8 }],
        ['w5', '再接上横杠和后面两段，日期的样子就完整了。', { gap: 0.9 }],
      ],
    },
    {
      id: 'scan', at: 41.8, chap: null, lead: 0.7, tail: 0.3,
      cues: [
        ['e1', '电脑怎么找？把正则拆成十小段，', { gap: 0.15 }],
        ['e2', '从左往右，在每个位置一段段试着对。', { gap: 0.4 }],
        ['e3', '到了订单号，前四段都对上，第五段要横杠，', { gap: 0.15 }],
        ['e4', '这里却是 6，只好挪到下一个位置重来。', { gap: 0.6 }],
        ['e5', '十段全对，就记下一处。一行走完，找出两个日期。', { gap: 0.8 }],
      ],
    },
    {
      id: 'hist', at: 64.1, chap: null, lead: 0.7, tail: 0.3,
      cues: [
        ['h1', '这种说法的源头，是 1951 年的一份数学备忘录。', { gap: 0.35 }],
        ['h2', '克莱尼研究神经元网络能对哪些「事件」做出反应，', { gap: 0.2 }],
        ['h3', '用「或」「接着」「零次或多次」拼出一类事件，', { gap: 0.15 }],
        ['h4', '叫作「正则事件」，还在括号里补了一句：', { gap: 0.15 }],
        ['h5', '欢迎提个更贴切的名字。', { gap: 0.8 }],
        ['h6', '这三种运算，至今还是正则的骨架。', { gap: 0.9 }],
        ['h7', '六十年代，贝尔实验室的汤普森让编辑器的搜索', { gap: 0.1 }],
        ['h8', '认得了正则；在那之前，编辑器只能搜写死的词。', { gap: 0.3 }],
        ['h9', '1968 年，他发表了论文。', { gap: 0.8 }],
        ['h10', '后来有人问他，文件太大、编辑器装不下，怎么搜？', { gap: 0.25 }],
        ['h11', '他把这段代码单独拿出来，起名 grep，', { gap: 0.15 }],
        ['h12', '取自编辑器的命令 g/re/p：', { gap: 0.15 }],
        ['h13', '全局找正则，打印出来。', { gap: 0.9 }],
      ],
    },
    {
      id: 'status', at: 116, chap: null, lead: 0.7, tail: 0.3,
      cues: [
        ['s1', '到了 Perl 语言，正则的本事越做越多，', { gap: 0.15 }],
        ['s2', '别的语言纷纷照搬。今天，从各种编程语言、', { gap: 0.1 }],
        ['s3', '数据库到 Excel，都认它。', { gap: 0.8 }],
        ['s4', 'Perl 的作者却说：这样的「正则」，', { gap: 0.1 }],
        ['s5', '和数学上真正的正则，只沾一点边。', { gap: 0.9 }],
      ],
    },
    {
      id: 'fun', at: 134.4, chap: null, lead: 0.7, tail: 0.5,
      cues: [
        ['f1', '它也出了名地难缠。照邮件标准校验地址的一条正则，', { gap: 0.15 }],
        ['f2', '足足六千多个字符。有句玩笑流传很广：', { gap: 0.4 }],
        ['f3', '有些人遇到问题，心想「我用正则吧」，', { gap: 0.2 }],
        ['f4', '现在，他们有两个问题了。', { gap: 0.9 }],
        ['f5', '最要命的还是「试」。很多引擎对不上时，', { gap: 0.1 }],
        ['f6', '会退回去，换一种对法重试。', { gap: 0.7 }],
        ['f7', '四个 a 加一个 b，括号有八种分法，', { gap: 0.6 }],
        ['f8', '引擎会挨个去试，每多一个 a，耗时差不多翻一倍。', { gap: 1.0 }],
        ['f9', '2019 年，Cloudflare 的一条正则这样吃满了 CPU，', { gap: 0.1 }],
        ['f10', '用它的网站打开全是报错页，持续了 27 分钟。', { gap: 0.8 }],
        ['f11', '对策之一，是换成不会这样卡死的引擎；', { gap: 0.3 }],
        ['f12', '而汤普森 1968 年的做法，本来就不回头。', { gap: 0.8 }],
      ],
    },
    {
      id: 'end', at: 182.6, chap: null, lead: 0.4, tail: 0.2,
      cues: [
        ['c1', '一行符号，描述文字的样子。它生在数学里，', { gap: 0.3 }],
        ['c2', '如今到处都是；用它，也得知道电脑怎么试。', { gap: 0.3 }],
      ],
    },
    {
      // 片尾名单：策划、参与模型与分工、开源视频的仓库地址。约 7.5 秒，不配旁白
      id: 'outro', at: 192.5, chap: null, lead: 0.5, tail: 0,
      cues: [
        ['z1', null, { pause: 6.5, credits: true }],   // 名单取自 project.json 的 credits
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/Ctrl\+F/g, 'Control F'],
      [/g\/re\/p/g, 'G 斜杠 R E 斜杠 P'],
      [/grep/g, 'G R E P'],
      [/1951 年/g, '一九五一年'],
      [/1968 年/g, '一九六八年'],
      [/2019 年/g, '二零一九年'],
      [/27 分钟/g, '二十七分钟'],
      [/2026/g, '二零二六'],
      [/花括号 4/g, '花括号四'],
      [/这里却是 6/g, '这里却是六'],
      [/CPU/g, 'C P U'],
      [/这行字/g, '这航字'],
      [/一行走完/g, '一航走完'],
      [/一行符号/g, '一航符号'],
      [/重复/g, '崇复'],
      [/重来/g, '崇来'],
      [/重试/g, '崇试'],
    ],
    en: [
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

  // 没有实测时长时的估算（合成旁白之前的占位）
  const estimate = (text) => (LANG === 'zh' ? 0.35 + text.replace(/[，。：；、\s]/g, '').length / 5.2 : 0.3 + text.split(/\s+/).length / 2.7);

  // 由脚本与实测时长算出整条时间线；浏览器端排动画、Node 端混音与检查都用它
  function layoutScript(DUR) {
    DUR = DUR || {};
    let t = 0;
    const cues = {}, scenes = [], order = [], problems = [];
    const pinTo = (at, what) => {            // 把时间线补齐到定点；已经超过就记为问题
      const last = scenes[scenes.length - 1];
      if (t > at + 1e-6) { problems.push(`场景 ${last.id} 的旁白超出${what} ${(t - at).toFixed(2)} 秒（到 ${t.toFixed(2)}s，应在 ${at}s 之前说完）`); return; }
      last.slack = +(at - t).toFixed(3); t = at; last.end = t;
    };
    for (const sc of SCRIPT) {
      if (sc.at != null && scenes.length) pinTo(sc.at, `下一场 ${sc.id} 的定点`);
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
      t += sc.tail != null ? sc.tail : 0.6;
      scenes.push({ id: sc.id, chap: sc.chap, start: s0, first, end: t, lead: sc.lead || 0, slack: 0 });
    }
    pinTo(TOTAL, '全片时长');
    return { cues, scenes, order, total: t, problems };
  }

  const api = { SCRIPT, LANG, pick, tr, layoutScript, ttsText, ttsNorm, strip, TOTAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { Object.assign(root, api); root.DUR = (root.DUR_ALL || {})[LANG] || {}; }
})(typeof window !== 'undefined' ? window : globalThis);
