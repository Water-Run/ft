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

  const TOTAL = 100;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['o1', '同一行代码，两个人都改了。后提交的说了算吗？', { gap: 0.7 }],
        ['o2', 'SVN 是个管理代码版本的工具。', { gap: 0.65 }],
        ['o3', '大家共用一个仓库。每次提交成功，仓库就多一版。', { gap: 0.3 }],
      ],
    },
    {
      id: 'copies', at: 12, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['a1', '比如，网页上有个按钮，写着“下载”。', { gap: 0.65 }],
        ['a2', '把网页放进空仓库，就有了第 1 版。', { gap: 0.85 }],
        ['a3', '小张和小林各从仓库取一份代码。', { gap: 0.6 }],
        ['a4', '放在自己电脑上改的这份，叫*工作副本*。', { gap: 0.95 }],
        ['a5', '小张在前面加了“免费”，', { gap: 0.55 }],
        ['a6', '小林在后面加了“原图”。', { gap: 0.65 }],
        ['a7', '两人都点了保存，仓库里写的还是“下载”。', { gap: 0.3 }],
      ],
    },
    {
      id: 'commit', at: 35.5, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['b1', '小张先提交，把改动送进仓库。', { gap: 0.65 }],
        ['b2', '仓库有了第 2 版，按钮变成了“免费下载”。', { gap: 0.85 }],
        ['b3', '小林那边，还是“下载原图”。', { gap: 0.85 }],
        ['b4', '小林一提交，就被拒了。', { gap: 0.95 }],
        ['b5', '他这份*文件过期*了，缺了小张加的“免费”。', { gap: 0.3 }],
      ],
    },
    {
      id: 'update', at: 52.5, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['c1', '小林得先*更新*，把小张的改动取回来。', { gap: 0.85 }],
        ['c2', '两处改动错开，SVN 往往能自动合并。', { gap: 1.0 }],
        ['c3', '可这次，两人改了同一行，SVN 标出了*冲突*。', { gap: 1.35 }],
        ['c4', '两人商量好，改成“免费下载原图”。', { gap: 1.05 }],
        ['c5', '小林标记冲突已解决，再提交，才有了第 3 版。', { gap: 0.3 }],
      ],
    },
    {
      id: 'history', at: 75, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['d1', '小张一更新，也看到了这六个字。', { gap: 0.85 }],
        ['d2', '谁加的“免费”？查第 2 版就知道。', { gap: 1.15 }],
        ['d3', '连不上仓库，能改代码，却没法提交。', { gap: 1.05 }],
        ['d4', '大家共用一个仓库记录版本，这就是*中心化*。', { gap: 0.3 }],
      ],
    },
    {
      id: 'outro', at: 92.5, chap: null, lead: 0, tail: 0,
      cues: [['z1', null, { pause: 7.5, gap: 0, credits: true }]],
    },
  ];

  // 读音与显示分开。保留问号、逗号及句末停顿。
  const SAY = { zh: [[/SVN/g, 'S V N'], [/一行/g, '一航'], [/第 (\d) 版/g, (_, n) => '第' + '零一二三'[n] + '版']] };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' && !/[。，！？]$/.test(c[1]) ? '。' : ''));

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
