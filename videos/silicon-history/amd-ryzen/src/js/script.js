// 中文稿，句号用于校对、旁白和视觉定位。静默段不合成。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.54, tail: 0.65,
      cues: [
        ['o1', '2017 年 3 月 2 日，东京。', {gap: 0.35, paragraph: true}],
        ['o2', '白天下过雨，入夜，雨停了。', {gap: 0.72}],
        ['o3', '八点刚过，秋叶原有几家电脑店，门口排起了队。', {gap: 0.35, paragraph: true}],
        ['o4', '到了十点，店里开始提前收钱。', {gap: 0.35}],
        ['o5', '货，要等到零点才能拿。', {gap: 0.84}],
        ['o6', '这一夜，AMD 的新处理器开卖。', {gap: 0.35, paragraph: true}],
        ['o7', '英文叫 Ryzen，中文，又用回了那个龙字。', {gap: 0.84}],
        ['o8', '锐龙。', {gap: 0.72}],
        ['o9', '三家店，来了大约三百人。', {gap: 0.35, paragraph: true}],
        ['o10', '可有些人付完钱，手里只拎着一盒处理器。', {gap: 0.84}],
        ['o11', '店里配它的主板，先卖完了。', {gap: 0.72}],
        ['o12', '当时很难说，一块新主板能用上几年。', {gap: 0.35, paragraph: true}],
        ['o13', '五年后，有人把上市那年留下的板子，又找了出来。', {gap: 0.84}],
        ['ot', null, {pause: 3.4}],
      ],
    },
    {
      id: 'arrival', chap: ['01', '又坐到了一张桌上'], lead: 3, tail: 0.65,
      cues: [
        ['a1', '半年前，AMD 在旧金山演示过一台样机。', {gap: 0.35, paragraph: true}],
        ['a2', '两颗八核处理器，频率调得一样，', {gap: 0.14}],
        ['a3', 'AMD 的 Zen 抢在英特尔前面，画完了一幅图。', {gap: 0.72}],
        ['a4', '演示结束，买家还得等两样东西。', {gap: 0.35, paragraph: true}],
        ['a5', '一份独立评测，一张价目表。', {gap: 0.72}],
        ['a6', '价钱先来了。', {gap: 0.35, paragraph: true}],
        ['a7', '八核的锐龙 7 1800X，499 美元。', {gap: 0.35}],
        ['a8', '旁边放着一起比较的，是英特尔的酷睿 i7-6900K，', {gap: 0.14}],
        ['a9', '同样八核，一千多美元。', {gap: 0.72}],
        ['a10', '在演示台下等着那张图画完的记者，叫瑞安·施劳特。', {gap: 0.35, paragraph: true}],
        ['a11', '这回，他自己搭好了测试平台。', {gap: 0.35}],
        ['a12', '两边都调到 3.5 GHz，换用 Cinebench 渲染。', {gap: 0.72}],
        ['a13', '只开一条线程，酷睿快了大约百分之八。', {gap: 0.35, paragraph: true}],
        ['a14', '把所有线程都打开，先画完的又是锐龙。', {gap: 0.35}],
        ['a15', '只领先了百分之一点五。', {gap: 0.72}],
        ['a16', '两个八核，画完一幅图，前后只差这一点。', {gap: 0.35, paragraph: true}],
        ['a17', '价钱，却差了五百多美元。', {gap: 0.72}],
      ],
    },
    {
      id: 'more', chap: ['02', '同样的五百美元'], lead: 3, tail: 0.65,
      cues: [
        ['b1', '第一代锐龙的八个核心，碰到能分头做的活儿，', {gap: 0.14, paragraph: true}],
        ['b2', '很容易显出好处。', {gap: 0.35}],
        ['b3', '可拿来打游戏，能跑在前面的，常常还是酷睿。', {gap: 0.72}],
        ['b4', '那年年初，英特尔给主流台式机做的酷睿 i7，', {gap: 0.14, paragraph: true}],
        ['b5', '还只有四个核心。', {gap: 0.35}],
        ['b6', '到了秋天，8700K 把它加到了六个。', {gap: 0.72}],
        ['b7', '第二年，AMD 又给锐龙修整了一遍。', {gap: 0.35, paragraph: true}],
        ['b8', '换了 12 纳米工艺，让核心跑得更快，', {gap: 0.14}],
        ['b9', '也缩短了等缓存、等内存的时间。', {gap: 0.35}],
        ['b10', '名字里给 Zen 添了一个加号，Zen+。', {gap: 0.72}],
        ['b11', '2019 年，回头再看那张五百美元的价签，', {gap: 0.14, paragraph: true}],
        ['b12', '上面的核心数又变了。', {gap: 0.72}],
        ['b13', '七月，AMD 给锐龙 9 3900X 开的价，还是 499 美元。', {gap: 0.35, paragraph: true}],
        ['b14', '两年前，这个数买八核。如今买十二核。', {gap: 0.35}],
        ['b15', '到了十一月，连十六核的 3950X，', {gap: 0.14}],
        ['b16', '也装进了家用的 AM4 插座。', {gap: 0.72}],
        ['b17', '在国内，装机的人把对这几年锐龙的好感，', {gap: 0.14, paragraph: true}],
        ['b18', '喊成了一句很短的话。', {gap: 0.35}],
        ['b19', 'AMD Yes。', {gap: 0.72}],
        ['b20', 'AMD 后来写报告，回顾 2019 年在中国的生意，', {gap: 0.14, paragraph: true}],
        ['b21', '把这句流行语也写了进去。', {gap: 0.72}],
      ],
    },
    {
      id: 'pieces', chap: ['03', '顶盖下面的三片硅'], lead: 3, tail: 0.65,
      cues: [
        ['c1', '拆开一颗十二核的 3900X，看它的金属顶盖下面。', {gap: 0.35, paragraph: true}],
        ['c2', '有三片硅。两小，一大。', {gap: 0.72}],
        ['c3', '上面两片小的，做的是同一种东西。', {gap: 0.35, paragraph: true}],
        ['c4', '每片能放八个核心。', {gap: 0.35}],
        ['c5', '在这款处理器上，各开六个，合起来十二个。', {gap: 0.72}],
        ['c6', '核心做计算。跟内存打交道，跟外面的设备传数据，', {gap: 0.14, paragraph: true}],
        ['c7', '这些差事交给了下面那一片。', {gap: 0.72}],
        ['c8', '这样的分工，连做芯片的工艺也可以分开选。', {gap: 0.35, paragraph: true}],
        ['c9', '两片计算芯片用 7 纳米，', {gap: 0.14}],
        ['c10', '那片负责输入输出的，用 12 纳米。', {gap: 0.72}],
        ['c11', '这几种锐龙，计算芯片可以做成一样的。', {gap: 0.35, paragraph: true}],
        ['c12', '一颗处理器里放几片，每片启用几个核心，', {gap: 0.14}],
        ['c13', '就能配出好几种产品。', {gap: 0.72}],
        ['c14', '这种拼法也留下了一个问题。', {gap: 0.35, paragraph: true}],
        ['c15', '算一道题，能分给更多核心。', {gap: 0.35}],
        ['c16', '可要是它们得来来回回地找同一份数据呢？', {gap: 0.72}],
      ],
    },
    {
      id: 'play', chap: ['04', '把游戏追上来'], lead: 2.95, tail: 0.65,
      cues: [
        ['d1', '2019 年，硬件网站 TechSpot，', {gap: 0.14, paragraph: true}],
        ['d2', '把这颗十二核锐龙和八核的酷睿 i9 摆在一起。', {gap: 0.35}],
        ['d3', '同一张显卡，分辨率都设成 1080p，', {gap: 0.14}],
        ['d4', '一连跑了三十六款游戏。', {gap: 0.72}],
        ['d5', '平均下来，锐龙慢了百分之六。', {gap: 0.72, paragraph: true}],
        ['d6', '看回那两片小芯片。', {gap: 0.35, paragraph: true}],
        ['d7', '在 Zen 2 这一代，每片又分成两组。', {gap: 0.35}],
        ['d8', '一组核心就近合用 16 兆三级缓存。', {gap: 0.35}],
        ['d9', '另一组也有 16 兆，中间隔着一道界线。', {gap: 0.72}],
        ['d10', '到 2020 年的 Zen 3，AMD 把这道界线撤掉了。', {gap: 0.35, paragraph: true}],
        ['d11', '一片上的八个核心，', {gap: 0.14}],
        ['d12', '都能直接用上这一整块 32 兆的缓存。', {gap: 0.72}],
        ['d13', '芯片上存得下的东西一样多。', {gap: 0.35, paragraph: true}],
        ['d14', '一个核心伸手够得着的地方，大了一倍。', {gap: 0.72}],
        ['d15', '那年十一月，同一家网站测新出的锐龙 9 5900X。', {gap: 0.35, paragraph: true}],
        ['d16', '这回对手是英特尔的 10900K。', {gap: 0.35}],
        ['d17', '在这一轮十一款游戏里，两边平均下来，已经很接近。', {gap: 0.72}],
        ['d18', '英特尔也在改。', {gap: 0.35, paragraph: true}],
        ['d19', '2021 年，酷睿 i9-12900K 把两种核心装到了一起，', {gap: 0.14}],
        ['d20', '八个性能核，八个能效核。', {gap: 0.72}],
        ['d21', '等到 AMD 再送来一颗专门为游戏做的锐龙，', {gap: 0.14, paragraph: true}],
        ['d22', '打开规格表，还是八个核心。', {gap: 0.72}],
      ],
    },
    {
      id: 'cache', chap: ['05', '旧主板的新处理器'], lead: 3, tail: 0.65,
      cues: [
        ['e1', '2022 年，这颗锐龙 7 5800X3D 上市。', {gap: 0.35, paragraph: true}],
        ['e2', '多出来的东西，得从侧面看。', {gap: 0.72}],
        ['e3', '原来是 32 兆三级缓存。', {gap: 0.35, paragraph: true}],
        ['e4', 'AMD 另做了 64 兆，叠在计算芯片的上面。', {gap: 0.35}],
        ['e5', '两层合起来，96 兆。', {gap: 0.72}],
        ['e6', '游戏里反复要用的数据，多留一些在这里，', {gap: 0.14, paragraph: true}],
        ['e7', '处理器就有机会少等几趟内存。', {gap: 0.35}],
        ['e8', '换一道题，未必合算。', {gap: 0.72}],
        ['e9', '在 TechSpot 的测试里，和普通的 5800X 比，', {gap: 0.14, paragraph: true}],
        ['e10', '跑渲染，这款频率更低的新处理器，慢了百分之七。', {gap: 0.35}],
        ['e11', '换成游戏《看门狗：军团》，用同样的内存，', {gap: 0.14}],
        ['e12', '画面帧率却高出了百分之三十三。', {gap: 0.72}],
        ['e13', '还有一场测试，给它配的主板，已经五岁了。', {gap: 0.72, paragraph: true}],
        ['e14', '评测人留着一块微星的 B350。', {gap: 0.35, paragraph: true}],
        ['e15', '2017 年，大约一百美元买得到。', {gap: 0.35}],
        ['e16', '他找来一颗初代锐龙 5，先让老主板开机。', {gap: 0.35}],
        ['e17', '更新了主板上管开机的那套程序，', {gap: 0.14}],
        ['e18', '再把初代锐龙取下来，换上 5800X3D。', {gap: 0.72}],
        ['e19', '电脑又开起来了。', {gap: 0.35, paragraph: true}],
        ['e20', '在这轮单线程测试里，这块老主板，', {gap: 0.14}],
        ['e21', '跑出了跟新得多的 X570 主板相当的成绩。', {gap: 0.72}],
        ['e22', '得看主板厂商有没有给这块板子做更新。', {gap: 0.35, paragraph: true}],
        ['e23', '可对于恰好买到其中一款的人，', {gap: 0.14}],
        ['e24', '这回攒机，单子上能少写一样东西了。', {gap: 0.72}],
      ],
    },
    {
      id: 'am5', chap: ['06', '把两层倒过来'], lead: 2.8, tail: 0.65,
      cues: [
        ['f1', '同一年，锐龙 7000 系列换上了 Zen 4，', {gap: 0.14, paragraph: true}],
        ['f2', '也终于换了新插座，AM5，改用 DDR5 内存。', {gap: 0.72}],
        ['f3', '第二年的锐龙 7 7800X3D，', {gap: 0.14, paragraph: true}],
        ['f4', '还是八核，还是 96 兆三级缓存。', {gap: 0.35}],
        ['f5', '再过一年，轮到 Zen 5。', {gap: 0.35}],
        ['f6', 'AMD 把那两层的上下次序，倒了过来。', {gap: 0.72}],
        ['f7', '从前，额外那层缓存，', {gap: 0.14, paragraph: true}],
        ['f8', '夹在发热的计算芯片和散热器之间。', {gap: 0.35}],
        ['f9', '到了 9800X3D，缓存垫到了下面。', {gap: 0.35}],
        ['f10', '最需要散热的核心，反而离散热器近了。', {gap: 0.72}],
        ['f11', '跟它一起上场的英特尔旗舰，叫酷睿 Ultra 9 285K。', {gap: 0.35, paragraph: true}],
        ['f12', '在 TechSpot 这轮十四款游戏的平均成绩里，', {gap: 0.14}],
        ['f13', '9800X3D 比上一代的 7800X3D 快百分之十一，', {gap: 0.14}],
        ['f14', '比英特尔那一颗，快了百分之三十三。', {gap: 0.72}],
        ['f15', '五年前，还在一款一款数着游戏，', {gap: 0.14, paragraph: true}],
        ['f16', '看锐龙离酷睿差多少。', {gap: 0.35}],
        ['f17', '这一轮，换英特尔来追了。', {gap: 0.72}],
      ],
    },
    {
      id: 'street', chap: null, lead: 0.7, tail: 0.65,
      cues: [
        ['z1', '2024 年 11 月 15 日，东京秋叶原。', {gap: 0.72, paragraph: true}],
        ['z2', '二十五年前，刚有速龙的时候，', {gap: 0.14, paragraph: true}],
        ['z3', '为了卖一颗新处理器，有家店半夜开门。', {gap: 0.35}],
        ['z4', '卷帘门拉起来，外头排了三个人。', {gap: 0.72}],
        ['z5', '这一回，店家挑的是上午十一点。', {gap: 0.35, paragraph: true}],
        ['z6', '卖的是锐龙 7 9800X3D。', {gap: 0.72}],
        ['z7', '记者去问了几家店。', {gap: 0.35, paragraph: true}],
        ['z8', '店门还没开，买处理器的号，已经发完了。', {gap: 2.05}],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [['credits', null, {pause: 9, credits: true}]] },
  ];

  const SAY = {
    zh: [
      [/AMD Yes/gi, 'A M D，Yes'], [/AMD64/g, 'A M D 六十四'], [/AMD/g, 'A M D'], [/XP/g, 'X P'],
      [/1800\+/g, '一千八百加'], [/2500\+/g, '两千五百加'], [/2400\+/g, '两千四百加'],
      [/3200\+/g, '三千二百加'], [/3800\+/g, '三千八百加'], [/AM2/g, 'A M 二'],
      [/AM4/g, 'A M 四'], [/AM5/g, 'A M 五'], [/K6/g, 'K 六'], [/x86/g, 'X 八六'], [/x64/g, 'X 六十四'], [/X3 720/g, 'X 三，七二零'], [/X2/g, 'X 二'],
      [/X4 845/g, 'X 四，八四五'], [/FX-60/g, 'F X 六十'], [/FX-8350/g, 'F X 八三五零'], [/FX-8150/g, 'F X 八一五零'],
      [/E6600/g, 'E 六六零零'], [/FX-9590/g,'F X 九五九零'], [/1800X/g, '一八零零 X'], [/FX/g, 'F X'],
      [/CPU-Z/g,'C P U Z'], [/CPU/g,'C P U'], [/BIOS/g,'拜哦斯'],
      [/5800X3D/g,'五八零零 X 三 D'], [/7800X3D/g,'七八零零 X 三 D'], [/9800X3D/g,'九八零零 X 三 D'],
      [/3950X/g,'三九五零 X'], [/3900X/g,'三九零零 X'], [/5900X/g,'五九零零 X'], [/2700X/g,'二七零零 X'],
      [/i7-6900K/g,'I 七，六九零零 K'], [/8700K/g,'八七零零 K'], [/10900K/g,'一零九零零 K'],
      [/12900K/g,'一二九零零 K'], [/9900K/g,'九九零零 K'], [/285K/g,'二八五 K'],
      [/B350/g,'B 三五零'], [/X570/g,'X 五七零'], [/DDR5/g,'D D R 五'], [/1080p/g,'一零八零 P'],
      [/8\.429 GHz/g,'八点四二九吉赫兹'], [/i9/g,'I 九'], [/i7/g, 'I 七'], [/i5/g, 'I 五'], [/(\d) GHz/g, '$1 吉赫兹'],
      [/几行自我/g, '几航自我'], [/第一行/g, '第一航'], [/一行白字/g, '一航白字'],
      [/1723/g, '一千七百二十三'], [/1031/g, '一千零三十一'], [/1833/g, '一千八百三十三'], [/1980 元/g, '一千九百八十元'],
      [/1670/g, '一千六百七十'], [/1280/g, '一千二百八十'],
      [/((?:19|20)\d\d) 年/g, (_, year) => [...year].map(n => '零一二三四五六七八九'[n]).join('') + '年'],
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
