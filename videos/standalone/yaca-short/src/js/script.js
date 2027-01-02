// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只有中文一种语言，字幕直接写字符串。
// - 字幕里 *词* 标出术语（字幕上显示为强调）：该术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS 核对）。
// - tts 缺省时由字幕按 SAY 表换成读法；字幕写正式拼写，读法只放在 SAY 表里。
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿。
// - 片尾署名只上画面：['credits', null, { pause: 9, credits: true }]，名单由 scenes/s9_credits.js 从 project.json 读取。
// - 每段一个 scene：chap null 表示没有章节卡；lead 是本段第一句之前的留白，tail 是段末留白。
// - 文案风格按策划者 2027-01-02 给的开场一段仿写：高密度技术陈述，句子短，术语不解释也知道在说什么。
// - 结构（策划者 2027-01-02：「保持简洁 时长有限 一个示例 剩下讲解重头，比如简洁但功能完全等」）：
//   开场讲清是什么、面向谁、怎么带走 → 一个示例（Win8 平板的证书与 HTTPS）→ 重头：简洁不等于简陋 → 收尾。
// - 时长目标 70–85 秒（策划者 2027-01-02）。
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);

  const RAW = [
    { id: 'open', chap: null, lead: 0.9, tail: 0.5, cues: [
      ['o1', 'yaca 是一个 7.2 MB 的绿色 exe，', { gap: 0.25 }],
      ['o2', '双击就开箱即用。', { gap: 0.45 }],
      ['o3', '也是设计上兼容到 Win2000 的 Coding Agent，', { gap: 0.4 }],
      ['o4', '而那些需要 1809 以上系统的主流 Harness，', { gap: 0.3 }],
      ['o5', '老旧 Windows 就在它们的视野之外。', { gap: 0.5 }],
      ['o6', '你甚至可以轻松地把它装进 U 盘，', { gap: 0.3 }],
      ['o7', '带到哪台老机器上就在哪台干活。', { gap: 0.7 }],
    ]},
    { id: 'what', chap: null, lead: 0.35, tail: 0.5, cues: [
      ['w1', '就拿一台刚重置的 Win8 平板来说，', { gap: 0.3 }],
      ['w2', '它自带的证书停在 2012 年，', { gap: 0.3 }],
      ['w3', '网页一验就过期，现在的 https 都上不去；', { gap: 0.4 }],
      ['w4', 'yaca 自带一整套 TLS 和根证书，', { gap: 0.35 }],
      ['w5', '一句 http.get 下去，200 OK，证书校验通过。', { gap: 0.7 }],
    ]},
    { id: 'full', chap: null, lead: 0.35, tail: 0.5, cues: [
      ['f1', '体积小，不是因为把功能砍掉了。', { gap: 0.4 }],
      ['f2', 'C 与 Lua 写成，LuaInstaller 打包成 exe。', { gap: 0.45 }],
      ['f3', '命令行弱的老系统，自带 Lua 5.5 解释器；', { gap: 0.35 }],
      ['f4', 'Markdown 渲染器、带行号的查看器、', { gap: 0.25 }],
      ['f5', '解压、离线手册，都装在这 7.2 MB 里。', { gap: 0.7 }],
    ]},
    { id: 'out', chap: null, lead: 0.35, tail: 0.5, cues: [
      ['u0', '老旧 Windows 上，也有 Coding Agent。', { gap: 0.5 }],
      ['u1', '完整介绍视频在 B 站，链接在画面上。', { gap: 0.55 }],
      ['u2', 'yaca 以 GPL-3.0 开源在 GitHub。', { gap: 0.9 }],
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
      [/Windows 10 1809/g, 'Windows 十、幺八零九'],
      [/Windows Server 2008/g, 'Windows Server 二零零八'],
      [/Windows 2000/g, 'Windows 两千'],
      [/Win2000/g, 'Win 两千'],
      [/1809/g, '幺八零九'],
      [/2012 年/g, '二零一二年'],
      [/backup\.log/g, 'backup 点 log'],
      [/http\.get/g, 'http 点 get'],
      [/200 OK/g, '二百 OK'],
      [/Win8/g, 'Win 八'],
      [/LuaInstaller/g, 'Lua Installer'],
      [/带行号/g, '带航号'],
      [/Markdown/g, 'Markdown'],
      [/\bTLS\b/g, 'T L S'],
      [/https/g, 'H T T P S'],
      [/GPL-3\.0/g, 'G P L 三点零'],
      [/7\.2 MB/g, '七点二兆'],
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
