// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 多语言时字幕写成 { zh: '…', en: '…' }；只有一种语言时直接写字符串。tts、gap、章节标题同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 8, credits: true }]；不写入旁白正文，不设置 tts。名单由 scenes/s9_credits.js 从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.55, tail: 0.45,
      cues: [
        ['o1', '十二加十九，怎么合计才三十？', { gap: 0.78 }],
        ['o2', '读书会两批报名，原来是十二人和十八人。', { gap: 0.4 }],
        ['o3', '后来又有一人补报，第二批改成了十九。', { gap: 0.4 }],
        ['o4', '这次是程序直接改了文件，没让 Excel 重算。', { gap: 0.4 }],
        ['o5', '从文件里读出合计，还是三十。', { gap: 0.4 }],
        ['o6', '要弄清少的这一个人，得看看格子里都存了什么。', { gap: 0.75 }],
      ],
    },
    {
      id: 'values', chap: ['01', '同一个零，两种读法'], lead: 1.65, tail: 0.45,
      cues: [
        ['a1', '解开这份工作簿，找到“报名”这张表。', { gap: 0.4 }],
        ['a2', '表里记下了每个有数据的格子的位置。', { gap: 0.4 }],
        ['a3', '比如 A1，就是 A 列第一行。', { gap: 0.4 }],
        ['a4', '在文件里，先认准这个地址，再看它的值。', { gap: 0.4 }],
        ['a5', '屏幕上是“蓝厅”，这里却写着零。', { gap: 0.4 }],
        ['a6', '往下一格，地点还是蓝厅，值也还是零。', { gap: 0.4 }],
        ['a7', '难道文件里只要写个零，就代表蓝厅吗？', { gap: 0.78 }],
        ['a8', '拿一份副本，把第一批人数也改成零。', { gap: 0.4 }],
        ['a9', '这两个零挨在一起，左边读出蓝厅，右边读出零人。', { gap: 0.4 }],
        ['a10', '区别就在地址旁边的类型标记。', { gap: 0.4 }],
        ['a11', '左边有个小写的 s，告诉读表的程序，', { gap: 0.14 }],
        ['a12', '拿这个数去一张专门存文字的表里查。', { gap: 0.4 }],
        ['a13', '这张*共享字符串表*，可以让好几个格子共用一份文字。', { gap: 0.4 }],
        ['a14', '编号从零开始，零对应第一项“蓝厅”，', { gap: 0.14 }],
        ['a15', '一对应第二项“合计”。', { gap: 0.4 }],
        ['a16', '右边的人数格没有这个标记，存的就是数字。', { gap: 0.4 }],
        ['a17', '文字也能直接写进格子，这份表选了共用的办法。', { gap: 0.75 }],
      ],
    },
    {
      id: 'formula', chap: ['02', '合计里为什么有两份信息'], lead: 1.65, tail: 0.45,
      cues: [
        ['b1', '回到补报前的表。第一批十二人，第二批十八人。', { gap: 0.4 }],
        ['b2', '选中下面的 B3，格子里是三十，', { gap: 0.14 }],
        ['b3', '再看公式栏，写的是把上面两格加起来。', { gap: 0.4 }],
        ['b4', '在文件里，这两样东西也能同时找到。', { gap: 0.4 }],
        ['b5', '小写的 f 里面存着公式，', { gap: 0.14 }],
        ['b6', '把 B1 到 B2 的数相加，开头省去了等号。', { gap: 0.4 }],
        ['b7', '旁边小写的 v 里面存着三十。', { gap: 0.4 }],
        ['b8', '把算过的结果留一份，下次就能直接读。', { gap: 0.4 }],
        ['b9', '这份留存的结果，叫*缓存*。', { gap: 0.4 }],
        ['b10', '公式格可以不带缓存。带了，也得看它是什么时候算的。', { gap: 0.75 }],
      ],
    },
    {
      id: 'report', chap: ['03', '补报的那个人'], lead: 1.65, tail: 0.45,
      cues: [
        ['c1', '让程序只改第二批的人数，把十八写成十九。', { gap: 0.4 }],
        ['c2', '公式还在加上面两格，存下的结果却没更新。', { gap: 0.4 }],
        ['c3', '这时只取缓存，读到的自然是原来的三十。', { gap: 0.4 }],
        ['c4', '在 Excel 里打开副本，完整重算一次。', { gap: 0.4 }],
        ['c5', '十二加十九，合计变成三十一。', { gap: 0.4 }],
        ['c6', '少的那一个人，就差在这次重算。', { gap: 0.75 }],
      ],
    },
    {
      id: 'bridge', chap: null, lead: 0.55, tail: 0.45,
      cues: [
        ['d1', '发通知时，把人数写成“蓝厅共 31 人”。', { gap: 0.4 }],
        ['d2', '在 Word 里只把数字加粗，', { gap: 0.14 }],
        ['d3', '文件里的这句话，还会连在一起吗？', { gap: 0.78 }],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6, cues: [
      ['credits', null, { pause: 8, credits: true }],
    ] },
  ];

  const SAY = {
    zh: [
      [/A1/g, 'A 一'],
      [/B1/g, 'B 一'],
      [/B2/g, 'B 二'],
      [/B3/g, 'B 三'],
      [/ ?31 ?/g, '三十一'],
      [/第一行/g, '第一航'],
      [/重算/g, '重新计算'],
      [/小写的 s/g, '小写的 S'],
      [/小写的 f/g, '小写的 F'],
      [/小写的 v/g, '小写的 V'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]));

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
