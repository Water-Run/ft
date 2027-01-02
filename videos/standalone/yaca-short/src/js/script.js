// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只有中文一种语言，字幕直接写字符串。
// - 字幕里 *词* 标出术语（字幕上显示为强调）：该术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS 核对）。
// - tts 缺省时由字幕按 SAY 表换成读法；字幕写正式拼写，读法只放在 SAY 表里。
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿。
// - 片尾署名只上画面：['credits', null, { pause: 9, credits: true }]，名单由 scenes/s9_credits.js 从 project.json 读取。
// - 每段一个 scene：chap null 表示没有章节卡；lead 是本段第一句之前的留白，tail 是段末留白。
// - 时长目标 70–85 秒（策划者 2027-01-02）：只留最重点的四个问题——智能体在老 Windows 上装不上、
//   yaca 是什么、它在 2008 上真干了一次活、它怎么被带到老机器上。
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);

  const RAW = [
    { id: 'open', chap: null, lead: 0.9, tail: 0.5, cues: [
      ['o1', '智能体多得数不过来。', { gap: 0.35 }],
      ['o2', '但大多数要 Windows 10 1809 以上的现代系统。', { gap: 0.45 }],
      ['o3', '在 Server 2008 上双击 codex.exe，', { gap: 0.2 }],
      ['o4', '系统直接弹窗：找不到入口。', { gap: 0.6 }],
    ]},
    { id: 'what', chap: null, lead: 0.35, tail: 0.5, cues: [
      ['w1', 'yaca，Yet Another Coding Agent。', { gap: 0.4 }],
      ['w2', '一个 7.2 MB 的绿色 exe，双击就开箱即用。', { gap: 0.45 }],
      ['w3', '设计上兼容到 Windows 2000。', { gap: 0.55 }],
      ['w4', 'HTTPS 要的 *TLS* 实现与根证书，都在里面。', { gap: 0.45 }],
      ['w5', '命令行弱的老系统，自带一整套 *Lua* 解释器。', { gap: 0.7 }],
    ]},
    { id: 'task', chap: null, lead: 0.35, tail: 0.5, cues: [
      ['t1', '一台 Windows Server 2008，备份失败了，', { gap: 0.25 }],
      ['t2', '只剩一份 backup.log。', { gap: 0.5 }],
      ['t3', '把目录拖进 yaca 问它为什么。', { gap: 0.5 }],
      ['t4', '它读日志，给出判断。', { gap: 0.7 }],
    ]},
    { id: 'out', chap: null, lead: 0.35, tail: 0.5, cues: [
      ['u1', '它更多时候是干运维的活。', { gap: 0.4 }],
      ['u2', '把 exe 放进 U 盘，插到哪台老机器就在哪台干活。', { gap: 0.45 }],
      ['u3', '完整介绍视频在 B 站，链接在画面上。', { gap: 0.5 }],
      ['u4', 'yaca 以 GPL-3.0 开源在 GitHub。', { gap: 0.9 }],
    ]},
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6, cues: [
      ['credits', null, { pause: 9.0, credits: true }],
    ]},
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/yaca\.exe/g, '鸭卡点 E X E'],
      [/\bexe\b/g, 'E X E'],
      [/yaca/g, '鸭卡'],
      [/codex\.exe/g, 'codex 点 E X E'],
      [/Windows 10 1809/g, 'Windows 十、幺八零九'],
      [/Windows Server 2008/g, 'Windows Server 二零零八'],
      [/Server 2008/g, 'Server 二零零八'],
      [/Windows 2000/g, 'Windows 两千'],
      [/1809/g, '幺八零九'],
      [/backup\.log/g, 'backup 点 log'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' && !/[。！？…]$/.test(strip(c[1])) ? '。' : ''));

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
