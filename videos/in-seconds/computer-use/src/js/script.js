// 中文定长稿。各段起点与 TOTAL 固定，合成后复查每段余量。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const TOTAL = 120;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.35, tail: 0.2,
      cues: [
        ['o1', 'AI 给 737 补机翼，怎么画到塔台旁了？', { gap: 0.6 }],
        ['o2', 'Computer Use 让 AI 操作电脑。'],
        ['o3', '一种做法是把截图和任务交给模型。'],
        ['o4', '模型发出指令，配套的程序负责执行。', { gap: 0.6 }],
        ['o5', '控制桌面，可以调用系统接口模拟鼠标。'],
        ['o6', '这款网页画板，用浏览器的接口就行。', { gap: 0.5 }],
      ],
    },
    {
      id: 'scale', at: 24, chap: null, lead: 0.3, tail: 0.2,
      cues: [
        ['a1', '画机翼时，模型用一串坐标指定拖动路径。'],
        ['a2', '从截图左上角往右 320 个像素，往下 180 个。'],
        ['a3', '这里是翼根。可截图的宽高都缩了一半。', { gap: 0.6 }],
        ['a4', '直接照抄，机翼就画到塔台旁边了。', { gap: 0.5 }],
        ['a5', '两个数都乘 2，才是浏览器里的位置。'],
        ['a6', '画布左上角跟网页左上角又没对齐。'],
        ['a7', '再减掉这段偏移，才是画布上的起点。', { gap: 0.6 }],
      ],
    },
    {
      id: 'draw', at: 52, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['b1', '程序把指针移到起点，按住左键。', { gap: 0.5 }],
        ['b2', '拖到翼尖，向左拐，画回机身，再连回起点。', { gap: 0.6 }],
        ['b3', '这次，程序把四条边拆成 12 次移动。'],
        ['b4', '每收到一次移动事件，画板就连起前后两点。'],
        ['b5', '松开左键，画板按设置把机翼填成白色。', { gap: 0.6 }],
        ['b6', '程序发回新截图，模型就能检查机翼的位置。', { gap: 0.6 }],
      ],
    },
    {
      id: 'shift', at: 78, chap: null, lead: 0.3, tail: 0.2,
      cues: [
        ['c1', '再到画廊收藏这幅画。'],
        ['c2', '这次截图没缩放，坐标能直接用。', { gap: 0.5 }],
        ['c3', '刚截完图，两行说明把按钮挤下去了。'],
        ['c4', '按旧坐标，点中的是文字。', { gap: 0.5 }],
        ['c5', '看到新图，模型把落点下移 100 个像素。'],
        ['c6', '点下去，按钮变成了「已收藏」。', { gap: 0.6 }],
      ],
    },
    {
      id: 'close', at: 98.75, chap: null, lead: 0.25, tail: 0.2,
      cues: [
        ['d1', '再点一下呢？'],
        ['d2', '收藏反倒取消了。', { gap: 0.65 }],
        ['d3', '模型选动作，程序把它变成鼠标事件。'],
        ['d4', '继续，还是停手？', { gap: 0.25 }],
        ['d5', '模型得拿新截图跟任务对一对。', { gap: 0.6 }],
      ],
    },
    {
      id: 'outro', at: 112.5, chap: null, lead: 0, tail: 0,
      cues: [['z1', null, { pause: 7.5, gap: 0, credits: true }]],
    },
  ];
  const SAY = {
    zh: [
      [/\bAI\b/g, 'A I'], [/737/g, '七三七'], [/320/g, '三百二十'], [/180/g, '一百八十'], [/100/g, '一百'],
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
