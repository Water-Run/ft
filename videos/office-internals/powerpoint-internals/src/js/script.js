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
        ['o1', '改了母版，怎么只有一页的标题动了？', { gap: 0.78 }],
        ['o2', '读书会要做一份 PowerPoint 汇报。', { gap: 0.4 }],
        ['o3', '第一页写“蓝厅共 31 人”，第二页写“读书会安排”。', { gap: 0.4 }],
        ['o4', '两页套着同一个版式。', { gap: 0.4 }],
        ['o5', '量一量，两个标题框都离页顶一厘米。', { gap: 0.4 }],
        ['o6', '同样的一厘米，会不会写在不同的地方？', { gap: 0.78 }],
      ],
    },
    {
      id: 'layers', chap: ['01', '标题的位置写在哪儿'], lead: 1.65, tail: 0.45,
      cues: [
        ['a1', '在演示文稿的文件包里，先打开第一页。', { gap: 0.4 }],
        ['a2', '标题的字就在这里，标题框上还有一个标记，', { gap: 0.14 }],
        ['a3', '说明这个位置是特地留给标题的。', { gap: 0.4 }],
        ['a4', '这种预先留好用途的框，叫*占位符*。', { gap: 0.4 }],
        ['a5', '奇怪的是，第一页的标题框里没写坐标。', { gap: 0.4 }],
        ['a6', '那它怎么知道自己该放在哪儿？', { gap: 0.78 }],
        ['a7', '沿着这一页的关系，能找到它用的*版式*。', { gap: 0.4 }],
        ['a8', '版式把这一类页面要用的框预先排好，', { gap: 0.14 }],
        ['a9', '这一页的标题就能沿用版式里对应的标题框。', { gap: 0.4 }],
        ['a10', '可这份版式的标题框，也没单独写位置。', { gap: 0.4 }],
        ['a11', '再沿版式的关系往上找，就找到了*母版*。', { gap: 0.4 }],
        ['a12', '母版给版式提供默认设置。', { gap: 0.4 }],
        ['a13', '母版里的标题框写着位置，', { gap: 0.14 }],
        ['a14', '顶边离页面上沿一厘米。', { gap: 0.4 }],
        ['a15', '第一页显示的那一厘米，就是这样沿用下来的。', { gap: 0.75 }],
      ],
    },
    {
      id: 'master', chap: ['02', '移动母版'], lead: 1.65, tail: 0.45,
      cues: [
        ['b1', '第二页也指向刚才那份版式。', { gap: 0.4 }],
        ['b2', '再看这页自己的标题框，里面直接写了一厘米。', { gap: 0.4 }],
        ['b3', '现在两个框对得齐，是因为这两个数刚好相等。', { gap: 0.4 }],
        ['b4', '把母版上的标题框往下移，', { gap: 0.14 }],
        ['b5', '从离页顶一厘米，改到四厘米。', { gap: 0.4 }],
        ['b6', '第一页跟着到了四厘米。', { gap: 0.4 }],
        ['b7', '第二页留在一厘米，因为本页指定了位置。', { gap: 0.4 }],
        ['b8', '把两个版本的幻灯片文件逐一拿出来比较，', { gap: 0.14 }],
        ['b9', '两页各自的内容都没改，变的是母版里的坐标。', { gap: 0.75 }],
      ],
    },
    {
      id: 'layout', chap: ['03', '让版式也给出位置'], lead: 1.65, tail: 0.45,
      cues: [
        ['c1', '如果只想让这一个版式的标题靠上一点呢？', { gap: 0.78 }],
        ['c2', '保留母版的四厘米，把版式上的标题框放到两厘米。', { gap: 0.4 }],
        ['c3', '第一页这次该听谁的？', { gap: 0.78 }],
        ['c4', '从页面往上找，本页没写，版式写了两厘米，', { gap: 0.14 }],
        ['c5', '于是这里就用两厘米。', { gap: 0.4 }],
        ['c6', '第二页自己写的还是一厘米，依旧留在原地。', { gap: 0.4 }],
        ['c7', '所以，判断标题跟谁动，得看位置写在哪一层。', { gap: 0.75 }],
      ],
    },
    {
      id: 'close', chap: ['04', '一条没动过的线'], lead: 1.65, tail: 0.45,
      cues: [
        ['d1', '再看标题下面那条橙色的短线。', { gap: 0.4 }],
        ['d2', '移动了两次标题，它都停在离页顶九厘米的地方。', { gap: 0.4 }],
        ['d3', '看文件里的形状类型，它其实是个很扁的矩形。', { gap: 0.4 }],
        ['d4', '位置和大小都直接写在这一页里。', { gap: 0.4 }],
        ['d5', '第二页的标题之所以没动，道理也一样。', { gap: 0.4 }],
        ['d6', '它在本页定了位置。第一页才沿用版式的位置。', { gap: 0.88 }],
      ],
    },
    {
      id: 'end', chap: null, lead: 0.55, tail: 0.45,
      cues: [
        ['e1', '回到读书会的标题，“蓝厅共 31 人”。', { gap: 0.65 }],
        ['e2', '按下保存，Office 把这几个字写到哪儿了？', { gap: 0.78 }],
        ['e3', '在报名表里，沿着工作簿的关系找到工作表，', { gap: 0.14 }],
        ['e4', '两个格子用同一个编号，指向同一份“蓝厅”。', { gap: 0.65 }],
        ['e5', '在通知里，人数加了粗，一句话分成三个片段。', { gap: 0.65 }],
        ['e6', '到了幻灯片里，标题的字就写在这一页，', { gap: 0.14 }],
        ['e7', '离页顶多远，却得去查它用的版式。', { gap: 0.65 }],
        ['e8', '这些分开保存的内容，靠引用联系在一起。', { gap: 0.65 }],
        ['e9', '再打开文件，才有了眼前这行完整的字。', { gap: 0.88 }],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6, cues: [
      ['credits', null, { pause: 8, credits: true }],
    ] },
  ];

  const SAY = {
    zh: [
      [/ ?31 ?/g, '三十一'],
      [/这行/g, '这航'],
      [/PowerPoint/g, 'Power Point'],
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
