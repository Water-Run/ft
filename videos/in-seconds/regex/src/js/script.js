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

  const TOTAL = 200;
  const RAW = [
    {
      id: 'open', at: 0, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['o1', '按 Ctrl+F，只能搜一个写死的词。', { gap: 0.5 }],
        ['o2', '可要是想把一段文字里的日期全找出来呢？', { gap: 0.4 }],
        ['o3', '日期有成千上万个，总不能挨个去搜。', { gap: 0.6 }],
        ['o4', '这时候要用的，是*正则表达式*。', { gap: 0.4 }],
        ['oT', null, { pause: 3.0 }],
      ],
    },
    {
      id: 'what', at: 20.5, chap: null, lead: 0.8, tail: 0.4,
      cues: [
        ['w1', '正则表达式是一种写法，它描述的不是哪一个词，', { gap: 0.2 }],
        ['w2', '而是一类文字长什么样。', { gap: 0.7 }],
        ['w3', '比如日期：四个数字，一个横杠，两个数字，', { gap: 0.15 }],
        ['w4', '再一个横杠，再两个数字。', { gap: 0.5 }],
        ['w5', '写成正则，就是这一串。', { gap: 0.9 }],
        ['w6', '看着像乱码，其实每一段都对得上刚才那句话。', { gap: 0.7 }],
        ['w7', '编辑器的搜索框、Python、JavaScript，都认这种写法。', { gap: 0.4 }],
      ],
    },
    {
      id: 'build', at: 49.5, chap: null, lead: 0.8, tail: 0.4,
      cues: [
        ['b1', '拿这行字来试：一个订单号，两个日期。', { gap: 0.6 }],
        ['b2', '先写 2026。普通字符只匹配它自己，找到两处。', { gap: 0.7 }],
        ['b3', '可年份不只 2026。反斜杠 d，代表任意一个数字。', { gap: 0.5 }],
        ['b4', '它一次只管一个字符，于是每个数字都单独亮了。', { gap: 0.7 }],
        ['b5', '后面加上花括号 4，意思是前面这个重复四次。', { gap: 0.5 }],
        ['b6', '现在找的是连着的四个数字，订单号的前四位也混了进来。', { gap: 0.7 }],
        ['b7', '再接上横杠和后面两段，日期的样子就完整了。', { gap: 0.5 }],
        ['b8', '订单号那四位后面不是横杠，被筛掉，只剩两个日期。', { gap: 0.4 }],
      ],
    },
    {
      id: 'scan', at: 90.5, chap: null, lead: 0.8, tail: 0.4,
      cues: [
        ['e1', '电脑怎么找？从左往右，在每个位置试着把正则对上。', { gap: 0.6 }],
        ['e2', '第一个字不是数字，第一段就对不上，往右挪一格。', { gap: 0.6 }],
        ['e3', '到了订单号，前四段都对上了，', { gap: 0.2 }],
        ['e4', '第五段要的是横杠，这里却是 6。', { gap: 0.5 }],
        ['e5', '对不上，就从下一个位置重来。', { gap: 0.8 }],
        ['e6', '到这里，十段全部对上，记下一处，从它后面接着找。', { gap: 0.6 }],
        ['e7', '一行走完，结果就是这两个日期。', { gap: 0.4 }],
      ],
    },
    {
      id: 'tools', at: 123, chap: null, lead: 0.8, tail: 0.4,
      cues: [
        ['t1', '常用的还有：点是任意一个字符，加号是一次或多次，', { gap: 0.3 }],
        ['t2', '方括号是括号里任选一个，竖线是「或者」。', { gap: 0.6 }],
        ['t3', '还有星号，表示零次或多次。这个符号有来历。', { gap: 0.7 }],
        ['h1', '1951 年，数学家克莱尼在一份备忘录里，', { gap: 0.2 }],
        ['h2', '研究一种神经元网络能对哪些「事件」做出反应。', { gap: 0.5 }],
        ['h3', '他用三种运算把简单的事件拼起来：', { gap: 0.2 }],
        ['h4', '「或」「接着」「零次或多次」，星号就是最后这一种。', { gap: 0.5 }],
        ['h5', '这样拼出来的事件，他叫作「正则事件」，', { gap: 0.2 }],
        ['h6', '还在括号里补了一句：欢迎大家提个更贴切的名字。', { gap: 0.4 }],
      ],
    },
    {
      id: 'edge', at: 167.5, chap: null, lead: 0.8, tail: 0.4,
      cues: [
        ['x1', '不过，正则只认样子，不懂意思。', { gap: 0.6 }],
        ['x2', '2026-13-45 没有十三月，它照样匹配。', { gap: 0.6 }],
        ['x3', '日期存不存在，得交给程序另外检查。', { gap: 0.4 }],
      ],
    },
    {
      id: 'end', at: 181, chap: null, lead: 0.6, tail: 0.3,
      cues: [
        ['c1', '所以，正则表达式就是用一行符号描述文字的样子，', { gap: 0.2 }],
        ['c2', '再让电脑从左往右，一个位置一个位置去比。', { gap: 0.4 }],
      ],
    },
    {
      // 片尾名单：策划、参与模型与分工、开源视频的仓库地址。约 7.5 秒，不配旁白
      id: 'outro', at: 192.5, chap: null, lead: 0.5, tail: 0,
      cues: [
        ['z1', null, { pause: 6.5, credits: true }],   // 名单取自 project.json 的 credits
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/2026-13-45/g, '二零二六杠十三杠四十五'],
      [/Ctrl\+F/g, 'Control F'],
      [/1951 年/g, '一九五一年'],
      [/2026/g, '二零二六'],
      [/花括号 4/g, '花括号四'],
      [/这里却是 6/g, '这里却是六'],
    ],
    en: [
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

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
