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
        ['o1', '2011 年 8 月 31 日，美国得克萨斯州，奥斯汀。', {gap: 0.35, paragraph: true}],
        ['o2', '一群人围着一台电脑，等着截一张图。', {gap: 0.72}],
        ['o3', '处理器是 AMD 还没上市的新产品。', {gap: 0.35, paragraph: true}],
        ['o4', '为了给它降温，测试台上连液氦都用上了。', {gap: 0.72}],
        ['o5', '屏幕上的数字，最后到了 8.429 GHz。', {gap: 0.84, paragraph: true}],
        ['o6', '当时的处理器频率世界纪录。', {gap: 0.72}],
        ['o7', '后来记者问领队，在这个速度上，能维持多久？', {gap: 0.84, paragraph: true}],
        ['o8', '他答，几秒钟。', {gap: 0.72}],
        ['o9', '几秒钟，够截一张图，存下一个验证文件。', {gap: 0.72, paragraph: true}],
        ['o10', '六个星期后，AMD 正式发布了这代处理器。', {gap: 0.84, paragraph: true}],
        ['o11', '那两个久违的字母，又印回了包装盒上。', {gap: 0.35}],
        ['o12', 'FX。', {gap: 0.72}],
        ['ot', null, {pause: 3.4}],
      ],
    },
    {
      id: 'box', chap: ['01', '八个核心，四个模块'], lead: 2.85, tail: 0.65,
      cues: [
        ['a1', '它有个代号，叫推土机。', {gap: 0.35, paragraph: true}],
        ['a2', '十月二十四日，北京中关村，鼎好三层。', {gap: 0.35}],
        ['a3', '记者在同一个柜台记下两款 FX 的报价。', {gap: 0.35}],
        ['a4', '白纸盒里装着六核，铁盒里装着八核。', {gap: 0.72}],
        ['a5', '在那天的价目表上，闪龙、速龙、羿龙都还在。', {gap: 0.35, paragraph: true}],
        ['a6', '一颗老款四核速龙，悄悄降了十块钱。', {gap: 0.72}],
        ['a7', '五年前，把 FX 印在旗舰速龙上的时候，', {gap: 0.14, paragraph: true}],
        ['a8', 'AMD 还在跟英特尔争一千美元的买主。', {gap: 0.35}],
        ['a9', '五年后，轮到这八个核心，', {gap: 0.14}],
        ['a10', '去争英特尔酷睿占着的那个位置。', {gap: 0.72}],
        ['a11', '拿这一代的旗舰 FX-8150 来说，', {gap: 0.14, paragraph: true}],
        ['a12', '日常用的基础频率，是 3.6 GHz。', {gap: 0.35}],
        ['a13', '跟那张截图里的数字差了一大截。', {gap: 0.72}],
        ['a14', '芯片里的八个核心，两两相邻，分成四组。', {gap: 0.35, paragraph: true}],
        ['a15', 'AMD 管一组叫一个模块。', {gap: 0.72}],
        ['a16', '把其中一组放大。', {gap: 0.35, paragraph: true}],
        ['a17', '做整数运算，左右各有一套部件。', {gap: 0.35}],
        ['a18', '可往前看，指令从哪儿来，该拆成哪些操作，', {gap: 0.14}],
        ['a19', '这些准备工作，两边共用一套部件来做。', {gap: 0.35}],
        ['a20', '遇到浮点运算，比方说要处理一串小数，', {gap: 0.14}],
        ['a21', '两边也要共用一套运算部件。', {gap: 0.72}],
        ['a22', '省下这些地方，同样大的一片硅，', {gap: 0.14, paragraph: true}],
        ['a23', '就有机会同时开工，做更多的事。', {gap: 0.35}],
        ['a24', 'AMD 还打算把时钟推得更快，', {gap: 0.14}],
        ['a25', '让每一路单独跑起来，也能超过羿龙。', {gap: 0.72}],
      ],
    },
    {
      id: 'render', chap: ['02', '再画一幅图'], lead: 2.65, tail: 0.65,
      cues: [
        ['b1', '2005 年的秋叶原，AMD 在一家咖啡馆里，', {gap: 0.14, paragraph: true}],
        ['b2', '演示过双核速龙怎样画完一幅立体画面。', {gap: 0.35}],
        ['b3', '那天两颗核心分头做，速度差不多翻了一倍。', {gap: 0.72}],
        ['b4', '六年后，推土机的成绩单上也有一道渲染题。', {gap: 0.35, paragraph: true}],
        ['b5', '这次用的软件叫 Cinebench。', {gap: 0.72}],
        ['b6', '只开一条线程，让一路计算从头做到尾。', {gap: 0.35, paragraph: true}],
        ['b7', '新出的八核 FX，反而没跑过上一代六核羿龙。', {gap: 0.72}],
        ['b8', '推土机把处理一条指令的过程分得更细，', {gap: 0.14, paragraph: true}],
        ['b9', '时钟有了往上提的余地。', {gap: 0.35}],
        ['b10', '可一条线程能调动的部分运算资源少了，', {gap: 0.14}],
        ['b11', '取用缓存里的数据，有时还得多等几个周期。', {gap: 0.35}],
        ['b12', '频率提上去，没能把损失的工夫全补回来。', {gap: 0.72}],
        ['b13', '现在把整幅图分开，让所有核心都参加。', {gap: 0.35, paragraph: true}],
        ['b14', '推土机总算超过了羿龙。', {gap: 0.35}],
        ['b15', '在德国一家硬件媒体的测试里，', {gap: 0.14}],
        ['b16', '两者只差了零点一三分。', {gap: 0.72}],
        ['b17', '前面还站着英特尔的酷睿 i7。', {gap: 0.35, paragraph: true}],
        ['b18', '它有四个核心，每个核心能同时跑两条线程。', {gap: 0.35}],
        ['b19', '合起来，同样是八条。', {gap: 0.35}],
        ['b20', '这场八对八，酷睿先画完了。', {gap: 0.35}],
        ['b21', '另一家网站量了整台电脑的用电。', {gap: 0.35}],
        ['b22', '满载时，推土机这台电脑多用了 86 瓦。', {gap: 0.72}],
        ['b23', '画图还算容易分工。', {gap: 0.35, paragraph: true}],
        ['b24', '换成当时的游戏，很少有能把八条线程都用足的。', {gap: 0.35}],
        ['b25', '前一步还没算出结果，后一步就得等。', {gap: 0.35}],
        ['b26', '空着的核心再多，也接不过这份活儿。', {gap: 0.72}],
      ],
    },
    {
      id: 'clock', chap: ['03', '五千兆赫'], lead: 2.75, tail: 0.65,
      cues: [
        ['c1', '2012 年十月，AMD 公布了一项重组计划，', {gap: 0.14, paragraph: true}],
        ['c2', '要裁减员工，合并办公地点。', {gap: 0.72}],
        ['c3', '也是那个十月，推土机的改进版上市。', {gap: 0.35, paragraph: true}],
        ['c4', '代号打桩机。', {gap: 0.35}],
        ['c5', '打头的 FX-8350，开价两百美元。', {gap: 0.35}],
        ['c6', '同样一笔钱，在英特尔那儿，能买到一颗酷睿 i5。', {gap: 0.72}],
        ['c7', '在当年一轮测试里，应用软件这一组，', {gap: 0.14, paragraph: true}],
        ['c8', '打桩机快了百分之十三。', {gap: 0.35}],
        ['c9', '换成游戏这一组，慢了百分之三。', {gap: 0.35}],
        ['c10', '两百美元花得值不值，得看买回去做什么。', {gap: 0.72}],
        ['c11', '在两百美元这一档，打桩机还有得争。', {gap: 0.35, paragraph: true}],
        ['c12', '至于高端，AMD 又一次寄望于更高的主频。', {gap: 0.72}],
        ['c13', '2013 年六月，洛杉矶。', {gap: 0.35, paragraph: true}],
        ['c14', 'AMD 发布 FX-9590，最高能加速到 5 GHz。', {gap: 0.72}],
        ['c15', '这回，五千兆赫写进了正式产品的规格。', {gap: 0.35, paragraph: true}],
        ['c16', '往下再读，基础频率是 4.7 GHz。', {gap: 0.35}],
        ['c17', '还有一个数，是给做散热的人看的。', {gap: 0.72}],
        ['c18', '热设计功耗，220 瓦。', {gap: 0.72, paragraph: true}],
        ['c19', '最初，这颗处理器先交给整机厂商。', {gap: 0.35, paragraph: true}],
        ['c20', '当年一场超频试验，只消让电脑撑过几秒钟。', {gap: 0.35}],
        ['c21', '一台卖到家里的电脑，散热的账得天天算。', {gap: 0.72}],
      ],
    },
    {
      id: 'absence', chap: ['04', '等不到的新旗舰'], lead: 2.8, tail: 0.65,
      cues: [
        ['d1', '推土机、打桩机。接下来的两代设计，', {gap: 0.14, paragraph: true}],
        ['d2', '一代叫压路机，一代叫挖掘机。', {gap: 0.35}],
        ['d3', '中国玩家给这几年起了个诨名，农机年代。', {gap: 0.72}],
        ['d4', '2014 年，压路机用在了 AMD 的 A 系列上。', {gap: 0.35, paragraph: true}],
        ['d5', '处理器里还集成了图形核心，', {gap: 0.14}],
        ['d6', '有了它，电脑不必另装一张显卡也能输出画面。', {gap: 0.72}],
        ['d7', '同一年，英特尔的高端桌面酷睿 i7，已经做到了八核。', {gap: 0.35, paragraph: true}],
        ['d8', '等着把打桩机换成下一代 FX 的人，', {gap: 0.14}],
        ['d9', '没有等到一颗用上压路机的新旗舰。', {gap: 0.72}],
        ['d10', '那年十月，苏姿丰出任 AMD 的首席执行官。', {gap: 0.35, paragraph: true}],
        ['d11', '公司手里，还有另一份设计图。', {gap: 0.72}],
        ['d12', '早在两年前，一批工程师就已经在纸上画它了。', {gap: 0.35, paragraph: true}],
        ['d13', '他们给这颗新核心起的名字，叫 Zen。', {gap: 0.72}],
        ['d14', '2015 年五月，AMD 公开了一个目标。', {gap: 0.35, paragraph: true}],
        ['d15', '跟挖掘机相比，时钟每走一个周期，', {gap: 0.14}],
        ['d16', '新核心能完成的指令数，要多出四成。', {gap: 0.72}],
        ['d17', '工程师迈克·克拉克后来回忆，', {gap: 0.14, paragraph: true}],
        ['d18', '光是说服团队定下四成的目标，就费了不少口舌。', {gap: 0.35}],
        ['d19', '从画第一张图起，他们还得同时盯着功耗。', {gap: 0.72}],
      ],
    },
    {
      id: 'excavator', chap: ['05', '最后一台农机'], lead: 2.75, tail: 0.65,
      cues: [
        ['e1', '2016 年二月，挖掘机终于来到了台式机上。', {gap: 0.72, paragraph: true}],
        ['e2', 'AMD 把这代新核心，放到了一颗速龙上。', {gap: 0.35, paragraph: true}],
        ['e3', '速龙 X4 845，建议零售价，69 美元 99 美分。', {gap: 0.72}],
        ['e4', '十年前，速龙是 AMD 那颗千美元旗舰的名字。', {gap: 0.35, paragraph: true}],
        ['e5', '如今，最新的桌面设计先用在了一颗入门处理器上。', {gap: 0.72}],
        ['e6', '到了这年春末，英特尔把桌面酷睿 i7 推到十核。', {gap: 0.35, paragraph: true}],
        ['e7', '顶上那一颗，标价 1723 美元。', {gap: 0.35}],
        ['e8', '要在同一档找一颗新出的 AMD，已经找不到了。', {gap: 0.72}],
        ['e9', '高端 FX 等过了压路机，又等过了挖掘机。', {gap: 0.35, paragraph: true}],
        ['e10', '这两代，都没接它的班。', {gap: 0.72}],
      ],
    },
    {
      id: 'evening', chap: null, lead: 0.75, tail: 0.65,
      cues: [
        ['z1', '2016 年八月，旧金山，圣瑞吉酒店。', {gap: 0.72, paragraph: true}],
        ['z2', 'AMD 摆了两台电脑。', {gap: 0.35, paragraph: true}],
        ['z3', '左边是 Zen 的工程样片，右边是英特尔的处理器。', {gap: 0.35}],
        ['z4', '都是八核，十六条线程。', {gap: 0.35}],
        ['z5', '两边的时钟，都调到 3 GHz。', {gap: 0.72}],
        ['z6', '屏幕上打开了三维软件 Blender。', {gap: 0.35, paragraph: true}],
        ['z7', '要画的是一颗芯片。', {gap: 0.35}],
        ['z8', '左边的机器里装着 Zen，画面上要画的，也是 Zen。', {gap: 0.72}],
        ['z9', '在场的硬件记者瑞安·施劳特记得，', {gap: 0.14, paragraph: true}],
        ['z10', '左边先画完，快了一两秒。', {gap: 0.72}],
        ['z11', '这毕竟是 AMD 自己选的题，自己搭的机器。', {gap: 0.35, paragraph: true}],
        ['z12', '施劳特在报道里列出了几个还得核实的地方。', {gap: 0.35}],
        ['z13', '可那篇文章的头一段，他写的是散场以后的事。', {gap: 0.72}],
        ['z14', '走出酒店，他沿着旧金山的街道往回走。', {gap: 0.35, paragraph: true}],
        ['z15', '走着走着，发现自己在笑。', {gap: 0.72}],
        ['z16', '十二月，AMD 公布了这批新处理器的商品名。', {gap: 0.35, paragraph: true}],
        ['z17', 'Ryzen。', {gap: 2.05}],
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
