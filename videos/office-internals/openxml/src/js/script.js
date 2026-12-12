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
        ['o1', '解压以后，怎么找不到“报名”这张表？', { gap: 0.78 }],
        ['o2', '在 Excel 里打开读书会的名单，能看到这个表名。', { gap: 0.4 }],
        ['o3', '可在压缩包里，找不到叫“报名”的文件。', { gap: 0.4 }],
        ['o4', '它用的是 Office Open XML 格式。', { gap: 0.4 }],
        ['o5', '这种格式下，没加密的表格、文档和演示文稿，', { gap: 0.14 }],
        ['o6', '都能像 ZIP 压缩包一样拆开看。', { gap: 0.4 }],
        ['o7', '换个内部文件名，Excel 还能找到原来的表吗？', { gap: 0.78 }],
      ],
    },
    {
      id: 'entry', chap: ['01', '从哪里开始读'], lead: 1.65, tail: 0.45,
      cues: [
        ['a1', '看这份工作簿，表名列在一份文件里，', { gap: 0.14 }],
        ['a2', '格子却装在另一份文件里。', { gap: 0.4 }],
        ['a3', '文件包里这样分开存放的内容，叫*部件*。', { gap: 0.4 }],
        ['a4', '要认出其中一张表，有两条线索。', { gap: 0.4 }],
        ['a5', '先看包里的内容类型表。', { gap: 0.4 }],
        ['a6', '这一项写明，对应的文件装着一张工作表。', { gap: 0.4 }],
        ['a7', '可它是名叫“报名”的那一张吗？', { gap: 0.78 }],
        ['a8', '光看类型，分不出哪张是哪张。', { gap: 0.4 }],
        ['a9', '还要看谁指向它。这条指向叫*关系*。', { gap: 0.88 }],
      ],
    },
    {
      id: 'sheet', chap: ['02', '从表名找到文件'], lead: 1.65, tail: 0.45,
      cues: [
        ['b1', '先看整个包的关系。找出指向主文档的那一条，', { gap: 0.14 }],
        ['b2', '它给出的位置，是这里的工作簿文件。', { gap: 0.4 }],
        ['b3', '打开工作簿，才看到熟悉的表名“报名”。', { gap: 0.4 }],
        ['b4', '名字旁边有个关系编号，写着 rId1。', { gap: 0.4 }],
        ['b5', '包的关系里也有这个编号，能拿来用吗？', { gap: 0.78 }],
        ['b6', '回头一看，那一条指向的是工作簿本身。', { gap: 0.4 }],
        ['b7', '这里的编号写在工作簿里，', { gap: 0.14 }],
        ['b8', '就要去查工作簿自己的关系列表。', { gap: 0.4 }],
        ['b9', '同一个编号，这次指到了工作表。', { gap: 0.4 }],
        ['b10', '从工作簿所在的目录出发，按这条路径走，', { gap: 0.14 }],
        ['b11', '就能找到存放格子的文件。', { gap: 0.75 }],
      ],
    },
    {
      id: 'rename', chap: ['03', '换一个文件名'], lead: 1.65, tail: 0.45,
      cues: [
        ['c1', '把副本里的工作表文件改名，叫 hall.xml。', { gap: 0.4 }],
        ['c2', '内容类型表里登记的路径也一起改。', { gap: 0.4 }],
        ['c3', '这时再从“报名”出发，还是走到了旧地址。', { gap: 0.4 }],
        ['c4', '文件明明还在，顺着关系却找不到它了。', { gap: 0.4 }],
        ['c5', '再把关系的目标改成新地址。', { gap: 0.4 }],
        ['c6', '用 Excel 打开这份副本，表名依旧是“报名”，', { gap: 0.14 }],
        ['c7', '第一格也照样显示“蓝厅”。', { gap: 0.4 }],
        ['c8', '换掉内部文件名，指向它的关系也得跟着改。', { gap: 0.88 }],
      ],
    },
    {
      id: 'outro', chap: null, lead: 0.55, tail: 0.45,
      cues: [
        ['d1', '现在能解释了，“报名”是写在工作簿里的表名。', { gap: 0.65 }],
        ['d2', '按表名找到关系，再沿着关系找到工作表，', { gap: 0.14 }],
        ['d3', '就能读到第一格的“蓝厅”。', { gap: 0.88 }],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6, cues: [
      ['credits', null, { pause: 8, credits: true }],
    ] },
  ];

  const SAY = {
    zh: [
      [/rId1/g, 'R I D 一'],
      [/Office Open XML/g, 'Office Open X M L'],
      [/hall\.xml/g, 'H A L L 点 X M L'],
      [/ZIP/g, 'zip'],
      [/XML/g, 'X M L'],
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
