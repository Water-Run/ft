// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只有中文一种语言，字幕直接写字符串；读法只放在 SAY 表或 tts 字段
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 8, credits: true }]；不写入旁白正文。名单由片尾场景从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 重做稿。校对状态由 review/approval.json 记录。事实与示例见 research/FACTS.md。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.45, tail: 0.45,
      cues: [
        ['o1', '盯住「用电周报」这四个字。', { gap: 0.35 }],
        ['o2', '切到深色，标题去哪儿了？', { gap: 0.55 }],
        ['o3', '选中这行字，果然还在。', { gap: 0.45 }],
        ['o4', '这张报表把标题的颜色写死了。', { gap: 0.25 }],
        ['o5', '背景一换，正好跟字同色。', { gap: 0.65 }],
        ['o6', '把字改白，换回白底，又看不见了。', { gap: 0.7 }],
        ['o7', '怎样改一次，深浅两边都能用？', { gap: 0.6 }],
        ['o8', '用 IBM 的开源设计系统 Carbon，', { gap: 0.15 }],
        ['o9', '来重做这张周报。', { gap: 0.65 }],
      ],
    },
    {
      id: 'theme', chap: ['01', '找回标题'], lead: 3.25, tail: 0.45,
      cues: [
        ['a1', '代码里原本写着一个色值，代表深灰色。', { gap: 0.4 }],
        ['a2', '把它换成一个名字，意思是「主要文字」。', { gap: 0.4 }],
        ['a3', '它说明这行字的用途，具体的颜色先空着。', { gap: 0.3 }],
        ['a4', '在 Carbon 里，这样的名字叫*设计令牌*。', { gap: 0.6 }],
        ['a5', '那究竟用什么颜色？', { gap: 0.35 }],
        ['a6', '得看这一页用的是哪套配色，也就是*主题*。', { gap: 0.55 }],
        ['a7', '白底下查「主要文字」，查到的是深灰。', { gap: 0.4 }],
        ['a8', '换成最深的底色，同一个名字，查到的就接近白色。', { gap: 0.65 }],
        ['a9', '再切一次，标题看得清了。', { gap: 0.55 }],
        ['a10', '可旁边的下载按钮，轮廓原来是蓝的，', { gap: 0.2 }],
        ['a11', '怎么也跟着变白了？', { gap: 0.6 }],
      ],
    },
    {
      id: 'origin', chap: ['02', '谁定的规矩'], lead: 3.5, tail: 0.45,
      cues: [
        ['b1', '放大看，这个按钮的边框有自己的令牌。', { gap: 0.35 }],
        ['b2', '它和标题用两个名字，查的却是同一套主题。', { gap: 0.6 }],
        ['b3', '这样，做标题和做按钮的人，', { gap: 0.15 }],
        ['b4', '只要约好各自用哪个名字，换主题时就能配合。', { gap: 0.75 }],
        ['b5', '当年 IBM 的设计团队走到一起，', { gap: 0.15 }],
        ['b6', '就是想给不同的产品定一套共同的规矩。', { gap: 0.45 }],
        ['b7', '颜色怎么选，字有多大，版面怎么分，', { gap: 0.18 }],
        ['b8', '这些规矩构成了 IBM 设计语言的一部分。', { gap: 0.5 }],
        ['b9', 'Carbon 把它们写进了代码。', { gap: 0.7 }],
        ['b10', '翻回 2015 年 6 月，Carbon 仓库的第一次提交，', { gap: 0.2 }],
        ['b11', '只有一份两行的说明文件。', { gap: 0.55 }],
        ['b12', '到了 2022 年，第 11 版成为主版本，', { gap: 0.18 }],
        ['b13', '同一页里，已经可以让深色页眉搭配浅色正文。', { gap: 0.6 }],
      ],
    },
    {
      id: 'layout', chap: ['03', '给图表腾地方'], lead: 3.75, tail: 0.45,
      cues: [
        ['c1', '把周报放到手机上，还有个麻烦。', { gap: 0.4 }],
        ['c2', '左边是每天的用电量，右边是明细表。', { gap: 0.35 }],
        ['c3', '整页一起缩小，表里的数字就太小了。', { gap: 0.5 }],
        ['c4', '先把宽屏上的图和表拿开，看看下面的格子。', { gap: 0.4 }],
        ['c5', '从中间对半分，每一份再对半分，', { gap: 0.18 }],
        ['c6', '一直分到 16 栏。', { gap: 0.5 }],
        ['c7', '这种反复对分的排法，来自 IBM 的 *2x 网格*。', { gap: 0.65 }],
        ['c8', '这张周报，左边的图占 10 栏，表占剩下的 6 栏。', { gap: 0.45 }],
        ['c9', '到了 320 像素宽的小屏幕，标准网格只有 4 栏。', { gap: 0.55 }],
        ['c10', '让图占满这 4 栏，把表搬到下一排。', { gap: 0.4 }],
        ['c11', '字还跟原来一样大，图和表都放得下了。', { gap: 0.6 }],
      ],
    },
    {
      id: 'type', chap: ['04', '同一行，换种字'], lead: 3.75, tail: 0.45,
      cues: [
        ['d1', '报表要出个英文版。标题换成英文，', { gap: 0.18 }],
        ['d2', '为什么字号也跟着变了？', { gap: 0.55 }],
        ['d3', 'Carbon 用的开源字体叫 IBM Plex。', { gap: 0.35 }],
        ['d4', '这套字体在 2024 年有了简体中文版。', { gap: 0.55 }],
        ['d5', '把两行标题放在一起看。', { gap: 0.4 }],
        ['d6', '这里选的标题样式，英文字号是 28 像素，', { gap: 0.2 }],
        ['d7', '整行占 36 像素高。', { gap: 0.5 }],
        ['d8', '按 IBM 的建议，中文字号取英文的 95%，', { gap: 0.2 }],
        ['d9', '算下来是 26.6 像素。', { gap: 0.5 }],
        ['d10', '这一行占的高度，还是 36 像素。', { gap: 0.45 }],
        ['d11', '所以切换语言，底下的图还在原位。', { gap: 0.65 }],
      ],
    },
    {
      id: 'report', chap: ['05', '一张周报，两种读法'], lead: 4.15, tail: 0.45,
      cues: [
        ['e1', '颜色、位置、字号，都有了规矩。', { gap: 0.3 }],
        ['e2', '那做出来的产品，会不会都长一个样？', { gap: 0.55 }],
        ['e3', '看这周哪天用电最多，找最高的柱子就行。', { gap: 0.45 }],
        ['e4', '是周四。', { gap: 0.55 }],
        ['e5', '要核对周四比周三多用了几度电，', { gap: 0.2 }],
        ['e6', '把明细表摆在前面，查起来更方便。', { gap: 0.45 }],
        ['e7', '周三 21 度，周四 36 度，相差 15 度。', { gap: 0.7 }],
        ['e8', '两种排法，用的是同一张表、同一个下载按钮。', { gap: 0.35 }],
        ['e9', '这些能拿来反复用的界面部件，叫*组件*。', { gap: 0.45 }],
        ['e10', 'Carbon 把它们做成了现成的代码。', { gap: 0.65 }],
        ['e11', 'IBM 设计语言里有个原则，', { gap: 0.2 }],
        ['e12', '设计要有延续性，也要给创造留出空间。', { gap: 0.6 }],
        ['e13', '再换一次深色。两张周报的标题都还在。', { gap: 0.5 }],
        ['e14', '至于先看到趋势，还是先读到数字，', { gap: 0.18 }],
        ['e15', '就看拿到周报的人，最想知道什么。', { gap: 0.8 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 0.25, tail: 0.6,
      cues: [['credits', null, { pause: 9, credits: true }]],
    },
  ];

  // 数字和多音字按词处理，字幕保留标准写法。
  const SAY = {
    zh: [
      [/(\d{4}) 年/g, (_, y) => [...y].map(d => '零一二三四五六七八九'[+d]).join('') + '年'],
      [/IBM/g, 'I B M'], [/2x 网格/g, '二 X 网格'], [/95%/g, '百分之九十五'],
      [/26\.6/g, '二十六点六'], [/320 像素/g, '三百二十像素'],
      [/这行字/g, '这航字'], [/两行/g, '两航'], [/整行/g, '整航'], [/这一行/g, '这一航'],
      [/长一个样/g, '掌一个样'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  // 句末已带标点时不再补句号（避免「，。」「？。」）；分号、冒号收尾的改成句号再合成
  const ttsText = (c) => {
    if (c[2] && c[2].tts) return c[2].tts;
    let s = strip(c[1]);
    if (LANG !== 'zh') return ttsNorm(s);
    s = s.replace(/[；：]$/, '。');
    if (!/[，。？！、]$/.test(s)) s += '。';
    return ttsNorm(s);
  };

  // 没有实测时长时的估算（合成旁白之前的占位）：按候选音色「率真弟弟」在语速 1.05 的 17 句实测做最小二乘拟合（留一交叉验证均方根 0.47 s），
  //   每句秒数 = 0.0833 + 0.1882 × 汉字音节 + 0.2974 × 拉丁音节 + 0.3522 × 句内标点（数字按中文读法的音节数计）
  //   本轮试听另测候选的相对语速，只以此估算排时，最终时长以全片实测为准。
  const LATIN = { carbon: 2, ibm: 3, plex: 1, white: 1, gray: 1, react: 2, web: 1, components: 3, text: 1, primary: 3, x: 1, apache: 2 };
  const numSyll = (n) => {
    if (n < 10) return 1;
    if (n < 20) return 2;
    if (n < 100) return n % 10 === 0 ? 2 : 3;
    if (n < 1000) return 2 + (n % 100 === 0 ? 0 : numSyll(n % 100));
    return String(n).length;
  };
  const units = (text) => {
    let h = 0, l = 0, p = 0;
    const re = /(\d{4})(?=\s*年)|(\d+)\.(\d+)|(\d+)|([A-Za-z]+)|([\u4e00-\u9fff])|([，、；：])/g;
    let m;
    while ((m = re.exec(text))) {
      if (m[1]) h += 4;
      else if (m[2]) h += numSyll(+m[2]) + 1 + m[3].length;
      else if (m[4]) h += numSyll(+m[4]);
      else if (m[5]) { const w = m[5].toLowerCase(); l += LATIN[w] || Math.max(1, (w.match(/[aeiouy]+/g) || []).length); }
      else if (m[6]) h += 1;
      else if (m[7]) p += 1;
    }
    return { h, l, p };
  };
  const estimate = (text) => {
    if (LANG !== 'zh') return 0.3 + text.split(/\s+/).length / 2.7;
    const u = units(text);
    return Math.max(0.3, 0.0833 + 0.1882 * u.h + 0.2974 * u.l + 0.3522 * u.p);
  };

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
