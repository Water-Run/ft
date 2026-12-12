// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 字幕里 *词* 标出术语（字幕上显示为强调），术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - 本系列（XX 秒速通）的时间线是定长的：片名里的秒数（128 秒）即成片总长。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);

  const TOTAL = 128;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.15, tail: 0.12,
      cues: [
        ['o1', '两人同改一个网页，后保存的一覆盖，前一份就白干。', { gap: 0.25 }],
        ['o2', '2000 年，SVN 为替代 CVS 而生，专管多人协作。', { gap: 0.25 }],
        ['o3', '它靠一座中心仓库，按提交顺序给全库编版本号。', { gap: 0.28 }],
        ['o4', '撞在同一行，SVN 怎么防覆盖，冲突又归谁解？', { gap: 0.2 }],
      ],
    },
    {
      id: 'copies', at: 18.5, chap: null, lead: 0.18, tail: 0.15,
      cues: [
        ['a1', '比如网页里有个按钮，写着“下载”。', { gap: 0.26 }],
        ['a2', '首次放进空仓库，全库就有了第 1 版。', { gap: 0.28 }],
        ['a3', '小张和小林各签出一份，本机叫*工作副本*。', { gap: 0.28 }],
        ['a4', '本机只存当前版本，完整历史留在中心仓库。', { gap: 0.28 }],
        ['a5', '小张改成“免费下载”，小林改成“下载原图”。', { gap: 0.26 }],
        ['a6', '两人都在本机保存，仓库里仍是“下载”。', { gap: 0.2 }],
      ],
    },
    {
      id: 'commit', at: 40, chap: null, lead: 0.18, tail: 0.15,
      cues: [
        ['b1', '小张先提交，把改动送进仓库。', { gap: 0.28 }],
        ['b2', '整库升到第 2 版，按钮变成“免费下载”。', { gap: 0.3 }],
        ['b3', '轮到小林提交，他仍基于第 1 版，当场被拒。', { gap: 0.28 }],
        ['b4', 'SVN 报*文件过期*：仓库已前进，不许覆盖。', { gap: 0.3 }],
        ['b5', '先提交的已落袋，后提交的必须自己来对齐。', { gap: 0.2 }],
      ],
    },
    {
      id: 'update', at: 57.5, chap: null, lead: 0.16, tail: 0.14,
      cues: [
        ['c1', '小林得先*更新*，把第 2 版改动拉回本机。', { gap: 0.25 }],
        ['c2', '改在不同行，如标题和按钮，SVN 会自动合并。', { gap: 0.26 }],
        ['c3', '这次撞在同一行，SVN 立刻停手标出*冲突*。', { gap: 0.26 }],
        ['c4', '文件里并排列出三份：小林的、原文和小张的。', { gap: 0.25 }],
        ['c5', '同时生成三份参考文件，决定权归后提交的小林。', { gap: 0.26 }],
        ['c6', '可只留一方，也能商量后改成“免费下载原图”。', { gap: 0.28 }],
        ['c7', '改完先标记已解决，仍是第 2 版；再提交才成第 3 版。', { gap: 0.26 }],
        ['c8', '小张更新拿到新版；查“免费”谁加的，看第 2 版就行。', { gap: 0.2 }],
      ],
    },
    {
      id: 'history', at: 91.5, chap: null, lead: 0.18, tail: 0.15,
      cues: [
        ['d1', '拉远看，SVN 和 Git 有根本分歧。', { gap: 0.26 }],
        ['d2', 'SVN 是*中心化*，历史在服务器；断网能改，却不能提交。', { tts: 'S V N 是中心化：历史在服务器；断网能改，却不能提交。', gap: 0.28 }],
        ['d3', '2005 年的 Git 是分布式，每人有完整库，断网也能提交。', { gap: 0.3 }],
        ['d4', '但 SVN 没退场：版本号是递增整数，一目了然。', { gap: 0.26 }],
        ['d5', '还能只签出单个子目录，按目录分权限。', { gap: 0.26 }],
        ['d6', '图片等难合并的二进制文件，还能加*文件锁*防覆盖。', { gap: 0.28 }],
        ['d7', '用中心仓库管住秩序与权限，这就是 SVN。', { gap: 0.2 }],
      ],
    },
    {
      id: 'outro', at: 121.5, chap: null, lead: 0, tail: 0,
      cues: [['z1', null, { pause: 6.5, gap: 0, credits: true }]],
    },
  ];

  // 读音与显示分开：缩写逐字母读、年代读中文、“同一行/不同行”读“航”（“执行”保留 xíng）。
  const SAY = {
    zh: [
      [/SVN/g, 'S V N'],
      [/CVS/g, 'C V S'],
      [/2000 年/g, '两千年'],
      [/2005 年/g, '二零零五年'],
      [/(同一|不同|一)行/g, '$1航'],
      [/第 (\d) 版/g, (_, n) => '第' + '零一二三'[n] + '版'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' && !/[。，！？]$/.test(c[1]) ? '。' : ''));

  const estimate = (text) => (LANG === 'zh' ? 0.35 + text.replace(/[，。：；、\s]/g, '').length / 5.2 : 0.3 + text.split(/\s+/).length / 2.7);

  function layoutScript(DUR) {
    DUR = DUR || {};
    let t = 0;
    const cues = {}, scenes = [], order = [], problems = [];
    const pinTo = (at, what) => {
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
