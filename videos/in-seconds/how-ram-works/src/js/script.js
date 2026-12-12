// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只做中文，字幕直接写字符串；*词* 标出首次引入的术语（对应画面 data-gloss 注解）
// - 定长 128 秒：各场景 at 为开始时刻，片尾最后 7.5 秒为无旁白名单（F14）
// - 事实出处全部见 research/FACTS.md，实测数据由 tools/gen_data.py 生成到 src/js/data.js
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);

  const TOTAL = 128;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.3, tail: 0.3,
      cues: [
        ['o1', '这台电脑读字母 A，内存只用 129 纳秒', { gap: 0.25 }],
        ['o2', '换成固态硬盘，慢了将近九百倍', { gap: 0.45 }],
        ['oT', null, { pause: 2.2, gap: 0.25 }],
        ['o3', '7200 转机械硬盘光等半圈，更要四百多万纳秒', { gap: 0.3 }],
        ['o4', '内存条里没有转动部件，只有通电即达的硅芯片', { gap: 0.3 }],
      ],
    },
    {
      id: 'store', at: 20.25, chap: null, lead: 0.4, tail: 0.3,
      cues: [
        ['s1', '放大一颗芯片，里面是张巨大的行列网格', { gap: 0.3 }],
        ['s2', '每个格子只有一个微型*电容*，配一个*晶体管*开关', { gap: 0.35 }],
        ['s3', '有电是 1，没电是 0，字母 A 占下八个相邻格子', { gap: 0.35 }],
        ['s4', '但微型电容很快漏电，每隔几十毫秒就要全部补电', { gap: 0.3 }],
        ['s5', '一旦断电，电荷泄空、数据消失，这就是 *DRAM* 的动态', { gap: 0.35 }],
      ],
    },
    {
      id: 'read', at: 43.75, chap: null, lead: 0.4, tail: 0.3,
      cues: [
        ['r1', '在几十亿格里找字母 A，内存不从头挨个翻', { gap: 0.25 }],
        ['r2', '地址拆成行号与列号，电信号直达坐标，这叫随机存取', { gap: 0.35 }],
        ['r3', '先给目标行通电，这一整行的电荷会同时放出', { gap: 0.3 }],
        ['r4', '读一次就会放空原格，底部放大器把弱电还原成 0 和 1', { gap: 0.3 }],
        ['r5', '放大器立刻给原格补电，并把整行上千字节留在*行缓存*', { gap: 0.35 }],
        ['r6', '最后按列号从行缓存里，挑出 A 和相邻字节送往 CPU', { gap: 0.35 }],
      ],
    },
    {
      id: 'fast', at: 75.5, chap: null, lead: 0.4, tail: 0.3,
      cues: [
        ['f1', '内存快，一靠纯电直达，没有机械等待', { gap: 0.25 }],
        ['f2', '也不像闪存要先整块擦除，能按字节就地改写', { gap: 0.3 }],
        ['f3', '二靠批量读写：相邻字节已在行缓存里，直接连读', { tts: '第二靠批量读写，相邻字节已在航缓存里，直接连读。', gap: 0.3 }],
        ['f4', '64 位总线一次送八字节，*DDR* 在时钟上下沿各传一次', { gap: 0.3 }],
        ['f5', '这台电脑实测，连续读取可达每秒 29 GB', { gap: 0.4 }],
        ['f6', 'CPU 里的 *SRAM* 缓存更快，但每比特占六个晶体管', { gap: 0.25 }],
        ['f7', 'L1 实测 1.6 纳秒，但太贵太大，只能做几十兆', { gap: 0.35 }],
      ],
    },
    {
      id: 'end', at: 110.25, chap: null, lead: 0.35, tail: 0.25,
      cues: [
        ['e1', '极简单元换来几十 GB，坐标直达与并行换来纳秒速度', { gap: 0.3 }],
        ['e2', '以断电即失为代价，撑起 CPU 与硬盘间的高速工作台', { gap: 0.3 }],
      ],
    },
    {
      id: 'outro', at: 120.75, chap: null, lead: 0.35, tail: 0,
      cues: [
        ['z1', null, { pause: 6.9, gap: 0, credits: true }],
      ],
    },
  ];

  // 字幕 → 送去合成的读法（长词在前；「并行」保留 xíng，数据行按词核对读音）
  const SAY = {
    zh: [
      [/行缓存/g, '航缓存'],
      [/行列/g, '航列'],
      [/行号/g, '航号'],
      [/目标行/g, '目标航'],
      [/整行/g, '整航'],
      [/7200/g, '七千两百'],
      [/129/g, '一百二十九'],
      [/64 位/g, '六十四位'],
      [/29 GB/g, '二十九 G B'],
      [/1\.6/g, '一点六'],
      [/L1/g, 'L 一'],
      [/DRAM/g, 'D RAM'],
      [/SRAM/g, 'S RAM'],
      [/DDR/g, 'D D R'],
      [/CPU/g, 'C P U'],
    ],
  };

  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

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
