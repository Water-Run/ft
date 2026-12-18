// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 字幕里 *词* 标出术语（字幕上显示为强调），第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿
// - 字幕按系列惯例不带句末句号：送去合成时由 ttsText 补上
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。本片只有中文。
//
// 本系列（XX 秒速通）的时间线是定长的：片名里的秒数就是成片的时长。
// - 场景的 at 是它开始的时刻（秒）。上一场的旁白说完之后，余下的时间留白到这一刻；说不完就是超出，记入 L.problems，总闸门不通过。
// - TOTAL 是全片的时长，最后一场补齐到这一刻。
// - 旁白还没有合成（文案未确认），下面的时刻按字数估算；配音后由 timing.zh.js 的实测时长重排。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const TOTAL = 120;
  const RAW = [
    {
      // 现象：网址以 .php 结尾，源代码里却没有一行 PHP
      id: 'open', at: 0, chap: null, lead: 0.5, tail: 0.3,
      cues: [
        ['o1', '打开一个网址，结尾是 .php', { gap: 0.4 }],
        ['o2', '页面正常显示，查看源代码，却找不到一行 *PHP*', { gap: 0.5 }],
        ['o3', '那几行代码去哪了？', { tts: '那几行代码，去哪了？', gap: 0.4 }],      // 读法里加一个逗号：问句在「代码」后顿一下，字幕不变
        ['oT', null, { pause: 3.9, gap: 0 }],              // 片名卡：一直停到本场结束（场景末尾余 0.2 秒）
      ],
    },
    {
      // 它是什么：服务器上的一个文件，两种内容，一对标签
      id: 'what', at: 16, chap: null, lead: 0.8, tail: 0.5,
      cues: [
        ['w1', 'PHP 是一种程序语言，主要在服务器上运行', { gap: 0.6 }],
        ['w2', '这种 .php 文件里，*HTML* 和 PHP 代码写在一起', { gap: 0.6 }],
        ['w3', '中间用一对 *PHP 标签* 隔开', { gap: 0.6 }],
        ['w4', '所以浏览器拿到的，并不是这个文件', { gap: 0.3 }],
      ],
    },
    {
      // 它怎么工作：跟着一次请求走完 浏览器 → Web 服务器 → 解释器 → 输出 → 浏览器
      id: 'how', at: 34.75, chap: null, lead: 0.8, tail: 0.5,
      cues: [
        ['h1', '那它拿到的是什么？浏览器向服务器要这个文件', { gap: 0.7 }],
        ['h2', 'Web 服务器看到 .php 后缀，就把它交给 PHP *解释器*', { tts: '喂布服务器看到 点 P H P 后缀，就把它交给 P H P 解释器。', gap: 0.7 }],   // 读法：引擎直接念 Web 会被听成「外部」「微博」，改按「喂布」的读法合成；字幕不变
        ['h3', '要是后缀是 .html，就原样发回去', { gap: 1.0 }],
        ['h4', '解释器拿到文件，从上往下读', { gap: 0.5 }],
        ['h5', 'HTML 部分，原样抄进输出', { gap: 0.6 }],
        ['h6', '读到 PHP 标签，就执行里面的代码', { gap: 0.6 }],
        ['h7', '第一行代码，先连上 *数据库*，取出三件商品', { gap: 0.6 }],
        ['h8', '接着，把每件商品写成一个列表项', { gap: 0.7 }],
        ['h9', '读完，得到十行 HTML', { gap: 0.5 }],
        ['h9b', '里面没有一行 PHP', { gap: 0.6 }],
        ['h10', '这份 HTML 发回浏览器，浏览器把它画成页面', { gap: 0.3 }],
      ],
    },
    {
      // 边界与请求级热更新：三次请求，改代码、改数据库，都不用重启
      id: 'edge', at: 80.25, chap: null, lead: 0.8, tail: 0.5,
      cues: [
        ['e1', '这样的过程，每来一次请求就重新来一遍', { gap: 0.7 }],
        ['e2', '所以改一行代码，不用重启服务器', { gap: 0.6 }],
        ['e3', '等上两三秒，刷新页面，就是新的', { gap: 0.7 }],
        ['e4', '数据库里加一件商品，页面同样跟着变', { gap: 0.7 }],
        ['e5', '三次请求，浏览器收到的都只有 HTML', { gap: 0.3 }],
      ],
    },
    {
      // 一句结论，并回答开头的问题
      id: 'end', at: 101.75, chap: null, lead: 0.8, tail: 0.5,
      cues: [
        ['c1', 'PHP 不在浏览器里画页面', { gap: 0.7 }],
        ['c2', '它在服务器上，把 HTML 算出来。那几行代码，一直都在', { gap: 0.3 }],
      ],
    },
    {
      // 片尾名单：策划、参与模型与分工、开源视频的仓库地址。约 7.5 秒，不配旁白
      id: 'outro', at: 112.5, chap: null, lead: 0.5, tail: 0,
      cues: [
        ['z1', null, { pause: 6.5, credits: true }],   // 名单取自 project.json 的 credits
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。读法未经试听（文案未确认，不能调用配音）。
  const SAY = {
    zh: [
      [/\.php/gi, '点 P H P'],
      [/\.html/gi, '点 H T M L'],
      [/PHP/g, 'P H P'],
      [/HTML/g, 'H T M L'],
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
