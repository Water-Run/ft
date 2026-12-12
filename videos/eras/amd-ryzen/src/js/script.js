// 中文稿，句号用于校对、旁白和视觉定位。静默段不合成。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.55, tail: 0.65,
      cues: [
        ['o1', '2017 年 3 月 2 日，东京。', {gap: 0.35, paragraph: true}],
        ['o2', '白天下过雨，入夜，雨停了。', {gap: 0.72}],
        ['o3', '八点刚过，秋叶原几家电脑店门口排起了队。', {gap: 0.35, paragraph: true}],
        ['o4', '十点，店里开始收钱。', {gap: 0.35}],
        ['o5', '印着 Ryzen 的盒子，要等到零点才交到顾客手上。', {gap: 0.84}],
        ['o6', '从旧金山的演示台，到东京的柜台，走了半年。', {gap: 0.35, paragraph: true}],
        ['o7', 'AMD 给这颗处理器起的中文名里，又有一个龙字。', {gap: 0.84}],
        ['o8', '锐龙。', {gap: 0.72}],
        ['o9', '那一夜，三家店来了大约三百人。', {gap: 0.35, paragraph: true}],
        ['o10', '有些人付完钱，手里只拎着一盒处理器。', {gap: 0.84}],
        ['o11', '店里配它的主板，先卖完了。', {gap: 0.72}],
        ['ot', null, {pause: 3.4}],
      ],
    },
    {
      id: 'arrival', chap: ['01', '这回，记者自己搭机器'], lead: 4.05, tail: 0.65,
      cues: [
        ['a1', '锐龙上市，记者瑞安·施劳特又做了一回试验。', {gap: 0.35, paragraph: true}],
        ['a2', '上回在旧金山，两台电脑并排画图，', {gap: 0.35}],
        ['a3', '机器是 AMD 配好的。', {gap: 0.35}],
        ['a4', '这回，轮到他自己来配。', {gap: 0.72}],
        ['a5', '他挑了两颗八核，主频调得一样，换个软件画图。', {gap: 0.35, paragraph: true}],
        ['a6', '只开一条线程，酷睿快。', {gap: 0.35, paragraph: true}],
        ['a7', '开足十六条线程，锐龙先画完。', {gap: 0.72}],
        ['a8', '多线程的成绩只差了百分之一点五。', {gap: 0.35, paragraph: true}],
        ['a9', '两颗处理器的价钱却差了五百多美元。', {gap: 0.72}],
      ],
    },
    {
      id: 'more', chap: ['02', '五百美元能买到什么'], lead: 4.05, tail: 0.65,
      cues: [
        ['b1', '在游戏里，第一代锐龙还常常落在酷睿后面。', {gap: 0.35, paragraph: true}],
        ['b2', '可只要手里的活儿分得开，', {gap: 0.14}],
        ['b3', '花五百美元买八个核心，已经很有吸引力了。', {gap: 0.72}],
        ['b4', '那年年初，主流台式机上的酷睿 i7，', {gap: 0.14, paragraph: true}],
        ['b5', '最多四个核心。到了秋天，英特尔把它加到了六个。', {gap: 0.72}],
        ['b6', '第二年，AMD 提高了频率，也缩短了读内存的时间。', {gap: 0.35, paragraph: true}],
        ['b7', '这一代，名字里给 Zen 添了个加号。', {gap: 0.72}],
        ['b8', '到了 2019 年，再看那张 499 美元的价签，', {gap: 0.14, paragraph: true}],
        ['b9', '上面已经换成了十二核的锐龙 9。', {gap: 0.35}],
        ['b10', '同年十一月，十六核的锐龙也上市了。', {gap: 0.35}],
        ['b11', '核心数翻了一倍，底下用的还是初代的 AM4 插座。', {gap: 0.72}],
        ['b12', '那几年，国内玩家夸起 AMD，', {gap: 0.14, paragraph: true}],
        ['b13', '有句很短的话，AMD Yes。', {gap: 0.72}],
        ['b14', '后来，AMD 写报告，回顾 2019 年在中国的生意，', {gap: 0.14, paragraph: true}],
        ['b15', '把这句流行语也收了进去。', {gap: 0.72}],
      ],
    },
    {
      id: 'pieces', chap: ['03', '顶盖下的三片硅'], lead: 4.05, tail: 0.65,
      cues: [
        ['c1', '揭开那颗十二核锐龙的金属顶盖，', {gap: 0.14, paragraph: true}],
        ['c2', '里面有三片硅，两小，一大。', {gap: 0.72}],
        ['c3', '上面两片小的，设计相同，每片都有八个核心。', {gap: 0.35, paragraph: true}],
        ['c4', '在这颗锐龙上，各开六个，合起来十二个。', {gap: 0.72}],
        ['c5', '核心做计算。跟内存打交道，跟外面的设备传数据，', {gap: 0.14, paragraph: true}],
        ['c6', '这些差事交给了下面那一片。', {gap: 0.72}],
        ['c7', '两片小的，用上了 7 纳米工艺。', {gap: 0.35, paragraph: true}],
        ['c8', '下面那片大的，用的是 12 纳米。', {gap: 0.35}],
        ['c9', '这样，连用哪一代工艺，也能分开选。', {gap: 0.72}],
        ['c10', '十二个核心都用来画一张图，分起工来容易。', {gap: 0.35, paragraph: true}],
        ['c11', '拿来玩游戏，倒未必比八个强。', {gap: 0.72}],
      ],
    },
    {
      id: 'play', chap: ['04', '隔着十六兆'], lead: 4.05, tail: 0.65,
      cues: [
        ['d1', '2019 年，硬件网站 TechSpot 选了三十六款游戏，', {gap: 0.14, paragraph: true}],
        ['d2', '拿这颗十二核锐龙跟八核的酷睿 i9 比。', {gap: 0.35}],
        ['d3', '用同款显卡，分辨率设成 1080p，', {gap: 0.14}],
        ['d4', '平均下来，锐龙慢了百分之六。', {gap: 0.72}],
        ['d5', '要让游戏跑得更快，还有个办法。', {gap: 0.35, paragraph: true}],
        ['d6', '再看那两片计算芯片。每片上的核心分成两组。', {gap: 0.35, paragraph: true}],
        ['d7', '每组就近合用 16 兆三级缓存。', {gap: 0.35}],
        ['d8', '同一片硅上，明明还有 16 兆，', {gap: 0.14}],
        ['d9', '可那是隔壁一组的地方。', {gap: 0.72}],
        ['d10', '到 2020 年的 Zen 3，AMD 把这道界线撤掉了。', {gap: 0.35, paragraph: true, tts:'到二零二零年的 Zen 三，A M D 把这道界线撤掉了。'}],
        ['d11', '同一片上的核心，最多八个，', {gap: 0.14}],
        ['d12', '都能直接用上这整块 32 兆缓存。', {gap: 0.72}],
        ['d13', '一片硅上，缓存还是那么多。', {gap: 0.35, paragraph: true}],
        ['d14', '一个核心伸手够得着的地方，却大了一倍。', {gap: 0.72}],
        ['d15', '2020 年十一月，同一家网站拿新一代锐龙和酷睿，', {gap: 0.14, paragraph: true}],
        ['d16', '另选了十一款游戏来测。', {gap: 0.35}],
        ['d17', '这一回，两边的平均帧率已经很接近。', {gap: 0.72}],
        ['d18', '又过了两年，AMD 给一颗八核锐龙，', {gap: 0.14, paragraph: true}],
        ['d19', '单独多做了一层缓存。', {gap: 0.72}],
      ],
    },
    {
      id: 'cache', chap: ['05', '五年前的主板'], lead: 4.05, tail: 0.65,
      cues: [
        ['e1', '这颗锐龙叫 5800X3D。', {gap: 0.35, paragraph: true}],
        ['e2', '要看出它跟普通的 5800X 有什么不同，得从侧面看。', {gap: 0.72}],
        ['e3', '原来有 32 兆三级缓存。', {gap: 0.35, paragraph: true}],
        ['e4', 'AMD 另做了 64 兆，叠在计算芯片上面。', {gap: 0.35}],
        ['e5', '两层合起来，96 兆。', {gap: 0.72}],
        ['e6', '游戏里反复要用的数据，能在这里多留一些，', {gap: 0.14, paragraph: true}],
        ['e7', '就有机会少等几趟内存。', {gap: 0.72}],
        ['e8', '在 TechSpot 的测试里，跟普通版相比，', {gap: 0.14, paragraph: true, tts:'在 TechSpot 的测试里，跟普通版相比。'}],
        ['e9', '这颗频率更低的锐龙，渲染慢了百分之七。', {gap: 0.35}],
        ['e10', '换成《看门狗：军团》，用同样的内存，', {gap: 0.14}],
        ['e11', '平均帧率却高出了百分之三十三。', {gap: 0.72}],
        ['e12', '同一拨人还做了个试验，找来几块老主板。', {gap: 0.72, paragraph: true}],
        ['e13', '其中有一块微星的 B350。', {gap: 0.35, paragraph: true}],
        ['e14', '第一代锐龙上市那年，一百美元左右就买得到。', {gap: 0.35}],
        ['e15', '评测人把它留了五年。', {gap: 0.72}],
        ['e16', '他找来一颗初代锐龙 5，先让老主板开机。', {gap: 0.35, paragraph: true, tts:'他找来一颗初代锐龙五。先让老主板开机。'}],
        ['e17', '更新了主板里管开机的程序，', {gap: 0.14}],
        ['e18', '再取下初代锐龙，换上 5800X3D。', {gap: 0.72}],
        ['e19', '机器又开起来了。', {gap: 0.35, paragraph: true}],
        ['e20', '跑单线程渲染，成绩和新得多的主板相当。', {gap: 0.35}],
        ['e21', '当然，前提是厂家还肯给这块老主板做更新。', {gap: 0.72}],
        ['e22', '锐龙开卖那晚，有人买不到主板，', {gap: 0.14, paragraph: true}],
        ['e23', '只带回家一颗处理器。', {gap: 0.35}],
        ['e24', '五年后，再去一趟电脑城，', {gap: 0.14}],
        ['e25', '倒真有可能只买这一件。', {gap: 0.72}],
      ],
    },
    {
      id: 'am5', chap: ['06', '把上下两层调个位置'], lead: 4.05, tail: 0.65,
      cues: [
        ['f1', '不过，老主板的日子也快到头了。', {gap: 0.35, paragraph: true}],
        ['f2', '2022 年，锐龙 7000 系列上市，换上 Zen 4。', {gap: 0.35}],
        ['f3', '主板插座换成 AM5，内存也换成了 DDR5。', {gap: 0.72}],
        ['f4', '第二年的 7800X3D，仍是八核，96 兆三级缓存。', {gap: 0.35, paragraph: true}],
        ['f5', '再过一年，到了 Zen 5 这一代，', {gap: 0.14}],
        ['f6', 'AMD 把上下两层调了个位置。', {gap: 0.72}],
        ['f7', '从前，多出来的那层缓存，', {gap: 0.14, paragraph: true}],
        ['f8', '夹在发热的计算芯片和散热器之间。', {gap: 0.35}],
        ['f9', '到了 9800X3D，缓存垫到下面去了。', {gap: 0.35}],
        ['f10', '最需要散热的核心，离散热器近了。', {gap: 0.72}],
        ['f11', 'TechSpot 拿新锐龙和英特尔的酷睿 Ultra 9，', {gap: 0.14, paragraph: true}],
        ['f12', '一连跑了十四款游戏。', {gap: 0.35}],
        ['f13', '这一轮，锐龙的平均帧率高出了百分之三十三。', {gap: 0.72}],
      ],
    },
    {
      id: 'street', chap: null, lead: 0.7, tail: 0.65,
      cues: [
        ['z1', '2024 年 11 月 15 日，东京秋叶原。', {gap: 0.72, paragraph: true}],
        ['z2', '二十五年前，第一代速龙刚到这条街，', {gap: 0.14, paragraph: true}],
        ['z3', '有家店半夜拉起卷帘门。', {gap: 0.35}],
        ['z4', '外头排着三个人，里头只有店员在倒数。', {gap: 0.72}],
        ['z5', '这一回，锐龙 7 9800X3D 定在上午十一点开卖。', {gap: 0.72, paragraph: true}],
        ['z6', '记者走访了几家店。', {gap: 0.35, paragraph: true}],
        ['z7', '店门还没开，买处理器的号，已经发完了。', {gap: 2.05}],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [['credits', null, {pause: 9, credits: true}]] },
  ];

  const SAY = {
    zh: [
      [/主频调得/g,'主频调得'], [/499 美元/g,'四百九十九美元'], [/锐龙 9/g,'锐龙九'], [/锐龙 5/g,'锐龙五'], [/锐龙 7000/g,'锐龙七千'], [/锐龙 7 /g,'锐龙七，'], [/Zen 4/g,'Zen 四'], [/Zen 5/g,'Zen 五'], [/16 兆/g,'十六兆'], [/32 兆/g,'三十二兆'], [/64 兆/g,'六十四兆'], [/96 兆/g,'九十六兆'],
      [/Zen\+/g, 'Zen Plus'], [/5800X(?!3D)/g,'五八零零 X'], [/AMD Yes/gi, 'A M D，Yes'], [/AMD64/g, 'A M D 六十四'], [/AMD/g, 'A M D'], [/XP/g, 'X P'],
      [/1800\+/g, '一千八百加'], [/2500\+/g, '两千五百加'], [/2400\+/g, '两千四百加'],
      [/3200\+/g, '三千二百加'], [/3800\+/g, '三千八百加'], [/AM2/g, 'A M 二'],
      [/AM4/g, 'A M 四'], [/AM5/g, 'A M 五'], [/K6/g, 'K 六'], [/x86/g, 'X 八六'], [/x64/g, 'X 六十四'], [/X3 720/g, 'X 三，七二零'], [/X2/g, 'X 二'],
      [/X4 845/g, 'X 四，八四五'], [/FX-60/g, 'F X 六十'], [/FX-8350/g, 'F X 八三五零'], [/FX-8150/g, 'F X 八一五零'],
      [/E6600/g, 'E 六六零零'], [/FX-9590/g,'F X 九五九零'], [/1800X/g, '一八零零 X'], [/FX/g, 'F X'],
      [/CPU-Z/g,'C P U Z'], [/CPU/g,'C P U'], [/BIOS/g,'拜哦斯'],
      [/5800X3D/g,'五八零零 X 三 D'], [/7800X3D/g,'七八零零 X 三 D'], [/9800X3D/g,'九八零零 X 三 D'],
      [/3950X/g,'三九五零 X'], [/3900X/g,'三九零零 X'], [/5900X/g,'五九零零 X'], [/2700X/g,'二七零零 X'],
      [/Zen 2/g, 'Zen 二'], [/Zen 3/g,'Zen 三'], [/i7-6900K/g,'I 七，六九零零 K'], [/8700K/g,'八七零零 K'], [/10900K/g,'一零九零零 K'],
      [/12900K/g,'一二九零零 K'], [/9900K/g,'九九零零 K'], [/285K/g,'二八五 K'],
      [/B350/g,'B 三五零'], [/X570/g,'X 五七零'], [/DDR5/g,'D D R 五'], [/1080p/g,'一零八零 P'],
      [/8\.429 GHz/g,'八点四二九吉赫兹'], [/i9/g,'I 九'], [/i7/g, 'I 七'], [/i5/g, 'I 五'], [/(\d) GHz/g, '$1 吉赫兹'],
      [/几行自我/g, '几航自我'], [/第一行/g, '第一航'], [/一行白字/g, '一航白字'], [/往上一行/g,'往上一航'], [/6\.03/g,'六点零三'], [/5\.90/g,'五点九零'],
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
