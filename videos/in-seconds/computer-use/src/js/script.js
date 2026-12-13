// 中文定长稿。各段起点与 TOTAL 固定，合成后复查每段余量。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const TOTAL = 120;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.2, tail: 0.1,
      cues: [
        ['o1', '你在网页画板上画了架 737。'],
        ['o2', '给机翼上色，一笔却涂到了塔台旁边。'],
        ['o3', '把截图发给 AI，它说，点右下角的「撤销」。'],
        ['o4', '用上 Computer Use，AI 还能替你点。'],
        ['o5', '从教你怎么点，到替你点，中间多了什么？'],
      ],
    },
    {
      id: 'undo', at: 19, chap: null, lead: 0.2, tail: 0.1,
      cues: [
        ['u1', '这里，多了个能操作浏览器的程序。'],
        ['u2', '你说，帮我给机翼上色。', { gap: 0.38 }],
        ['u3', '程序把这句话和截图发给 AI 模型。'],
        ['u4', '模型在图上找到「撤销」，发回一条点击指令。'],
        ['u5', '里面的两个数，是按钮在截图上的坐标。'],
        ['u6', '程序换算出按钮在网页上的位置，', { gap: 0.12 }],
        ['u7', '再调用浏览器的接口，模拟鼠标按下、松开。'],
        ['u8', '画板收到点击，就撤掉了那一笔。'],
      ],
    },
    {
      id: 'scale', at: 46.25, chap: null, lead: 0.2, tail: 0.1,
      cues: [
        ['a1', '程序再截一张图，模型照着新图找起笔的位置。'],
        ['a2', '从图的左上角往右 320 像素，往下 180，', { gap: 0.12 }],
        ['a3', '正好是机翼和机身相接的地方。', { gap: 0.48 }],
        ['a4', '可让鼠标照着这两个数走，', { gap: 0.12 }],
        ['a5', '笔尖就又落到了塔台旁边。'],
        ['a6', '原来，截图的宽和高都缩小了一半。'],
        ['a7', '换回网页坐标，两个数都得乘 2。'],
      ],
    },
    {
      id: 'draw', at: 70.25, chap: null, lead: 0.2, tail: 0.1,
      cues: [
        ['b1', '刚才点「撤销」，只要换算一个点。'],
        ['b2', '给机翼上色，模型给出的是一串点。'],
        ['b3', '程序逐个换算，在起点按住左键，', { gap: 0.12 }],
        ['b4', '沿着机翼的轮廓拖一圈。'],
        ['b5', '按住左键时，画板收到了 12 次移动事件。'],
        ['b6', '每收到一次，画板就把前后两点连起来。'],
        ['b7', '松开左键，画板就给圈住的翼面填上颜色。'],
      ],
    },
    {
      id: 'close', at: 94.25, chap: null, lead: 0.2, tail: 0.1,
      cues: [
        ['d1', '画错的那一笔，也有 12 次移动。'],
        ['d2', '怎么知道这回画对了？', { gap: 0.48 }],
        ['d3', '程序再发回截图，模型就能核对。'],
        ['d4', '机翼涂好了，塔台旁也干净了。'],
        ['d5', '原先，AI 说「点这里」，得你动手。'],
        ['d6', '现在，模型发出指令，程序替你动手。'],
      ],
    },
    {
      id: 'outro', at: 112.5, chap: null, lead: 0, tail: 0,
      cues: [['z1', null, { pause: 7.5, gap: 0, credits: true }]],
    },
  ];
  const SAY = {
    zh: [
      [/\bAI\b/g, 'A I'], [/737/g, '七三七'], [/320/g, '三百二十'], [/180/g, '一百八十'],
      [/12/g, '十二'], [/2/g, '二'], [/「|」/g, ''],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]));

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
        t += d + (o.gap != null ? o.gap : 0.2);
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
