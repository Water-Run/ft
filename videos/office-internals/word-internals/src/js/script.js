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
        ['o1', '“蓝厅共 31 人。”这句话在 Word 里好好的，', { gap: 0.14 }],
        ['o2', '怎么打开正文文件，反倒搜不到了？', { gap: 0.78 }],
        ['o3', '这是读书会的通知，只有人数加了粗。', { gap: 0.4 }],
        ['o4', '把这份文档解开，取出存正文的 XML 文件。', { gap: 0.4 }],
        ['o5', '单独搜“蓝厅”，找得到。搜数字，也找得到。', { gap: 0.4 }],
        ['o6', '可把整句话原样复制过来，就匹配不上。', { gap: 0.88 }],
      ],
    },
    {
      id: 'pieces', chap: ['01', '一句拆成三段'], lead: 1.65, tail: 0.45,
      cues: [
        ['a1', '把“蓝厅”后面的内容展开。', { gap: 0.4 }],
        ['a2', '“蓝厅共”三个字到这里就停了，', { gap: 0.14 }],
        ['a3', '接着是一段标记，越过它才是数字。', { gap: 0.4 }],
        ['a4', '这里既能记下文字，也能给这几个字单独设格式。', { gap: 0.4 }],
        ['a5', '这样的一小段文字，在文件里叫 *run*。', { gap: 0.4 }],
        ['a6', '这份通知里，中间那个片段写着 31，', { gap: 0.14 }],
        ['a7', '旁边还有一个加粗标记。', { gap: 0.4 }],
        ['a8', '它前后的两个片段，都没写这个标记。', { gap: 0.4 }],
        ['a9', '把同一段落里三处文字按顺序接起来，', { gap: 0.14 }],
        ['a10', '就读到了完整的通知。', { gap: 0.4 }],
        ['a11', '直接搜文件时，夹在中间的标记把原句隔开了。', { gap: 0.75 }],
      ],
    },
    {
      id: 'style', chap: ['02', '蓝色从哪里来'], lead: 1.65, tail: 0.45,
      cues: [
        ['b1', '还有件事。通知里的字明明全是蓝色，', { gap: 0.14 }],
        ['b2', '三个片段里却都找不到蓝色的设置。', { gap: 0.4 }],
        ['b3', '段落开头有个样式编号。', { gap: 0.4 }],
        ['b4', '拿它去查样式文件，', { gap: 0.14 }],
        ['b5', '就能找到这段文字共用的颜色。', { gap: 0.4 }],
        ['b6', '把这份*段落样式*里的蓝色改成绿色。', { gap: 0.4 }],
        ['b7', '再比较两份正文文件，每个字节都一样。', { gap: 0.4 }],
        ['b8', '可用 Word 一打开，整句话都变绿了。', { gap: 0.4 }],
        ['b9', '中间的数字也变绿了，还保留着粗体。', { gap: 0.75 }],
      ],
    },
    {
      id: 'override', chap: ['03', '只留下蓝色的数字'], lead: 1.65, tail: 0.45,
      cues: [
        ['c1', '要让数字单独保持蓝色呢？', { gap: 0.78 }],
        ['c2', '保留绿色的段落样式，', { gap: 0.14 }],
        ['c3', '只在数字这个片段里，直接写上蓝色。', { gap: 0.4 }],
        ['c4', '再打开，左右是绿的，只有 31 是蓝的。', { gap: 0.4 }],
        ['c5', '这次单独设置的是颜色，所以覆盖了样式的颜色。', { gap: 0.4 }],
        ['c6', '先前只设了粗体，颜色就还跟着段落走。', { gap: 0.75 }],
      ],
    },
    {
      id: 'outro', chap: null, lead: 0.55, tail: 0.45,
      cues: [
        ['d1', '所以，搜不到原句，是因为文字中间夹着格式标记。', { gap: 0.65 }],
        ['d2', '按顺序读完三个片段，整句通知一个字也没少。', { gap: 0.65 }],
        ['d3', '把它放到读书会的汇报上，标题就有了。', { gap: 0.65 }],
        ['d4', '蓝厅共 31 人。', { gap: 0.88 }],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6, cues: [
      ['credits', null, { pause: 8, credits: true }],
    ] },
  ];

  const SAY = {
    zh: [
      [/XML/g, 'X M L'],
      [/ ?31 ?/g, '三十一'],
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
