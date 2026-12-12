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
        ['o1', '按下保存，Office 把这些字写到哪儿了？', { gap: 0.78 }],
        ['o2', '一场读书会，要做报名表、写通知、放幻灯片。', { gap: 0.4 }],
        ['o3', '同一个地点“蓝厅”，三份文件里都要写。', { gap: 0.4 }],
        ['o4', '拆开它们，看看这两个字是怎么存的。', { gap: 0.4 }],
        ['o5', '先看一张老表，用的是 Excel 97 到 2003 的 .xls。', { gap: 0.4 }],
        ['o6', '两批报名，第一列都填了“蓝厅”。', { gap: 0.4 }],
        ['o7', '屏幕上有两处，文件里也得存两份吗？', { gap: 0.78 }],
      ],
    },
    {
      id: 'stream', chap: ['01', '怎样认出一个格子'], lead: 1.65, tail: 0.45,
      cues: [
        ['a1', '当年的表格、文档和演示文稿，', { gap: 0.14 }],
        ['a2', '都用过一种能按名称分开存数据的*复合文件*。', { gap: 0.4 }],
        ['a3', '先从目录里找到 Workbook，取出工作簿的数据流。', { gap: 0.4 }],
        ['a4', '里面一条条排着二进制记录。', { gap: 0.4 }],
        ['a5', '每条开头两个字节说明类型，', { gap: 0.14 }],
        ['a6', '再用两个字节记下数据有多长。', { gap: 0.88 }],
      ],
    },
    {
      id: 'index', chap: ['02', '两个地址，一个编号'], lead: 1.65, tail: 0.45,
      cues: [
        ['b1', '看第一格的记录。接下来的十个字节里，', { gap: 0.14 }],
        ['b2', '有行号，有列号，最后四个字节存着一个零。', { gap: 0.4 }],
        ['b3', '到下一行，行号变了，末尾还是零。', { gap: 0.4 }],
        ['b4', '这里的零是文字的编号，从零开始数。', { gap: 0.4 }],
        ['b5', '翻到存放文字的那张表，第一项就是“蓝厅”。', { gap: 0.4 }],
        ['b6', '两个格子各记一次编号，文字存一份就够了。', { gap: 0.75 }],
      ],
    },
    {
      id: 'outro', chap: null, lead: 0.55, tail: 0.45,
      cues: [
        ['c1', '所以这张老表里，“蓝厅”只存了一份。', { gap: 0.65 }],
        ['c2', '两条记录指向它，打开表格才会看到两遍。', { gap: 0.65 }],
        ['c3', '把同样的表存成 .xlsx，再用解压工具打开，', { gap: 0.14 }],
        ['c4', '工作簿和工作表，已经分成了不同的文件。', { gap: 0.65 }],
        ['c5', '这就是 Office Open XML 的文件包。', { gap: 0.88 }],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6, cues: [
      ['credits', null, { pause: 8, credits: true }],
    ] },
  ];

  const SAY = {
    zh: [
      [/Office Open XML/g, 'Office Open X M L'],
      [/Excel 97 到 2003/g, 'Excel 九七 到 二零零三'],
      [/\.xlsx/g, '点 X L S X'],
      [/\.xls/g, '点 X L S'],
      [/XML/g, 'X M L'],
      [/Workbook/g, 'work book'],
      [/行号/g, '航号'],
      [/下一行/g, '下一航'],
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
