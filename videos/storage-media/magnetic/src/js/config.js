// 本片的引擎配置：字体、颜色、三维舞台的默认参数、常驻元素（系列角标、章节卡、进度条）。
// 三集共用这一套版式（系列说明的「视觉」）；各集在这里换上自己的集号，并按讲解对象补充。
document.documentElement.classList.add(LANG);
window.W3 = Object.assign(window.W3 || {}, { opts: { look: 'a', ss: 1 } });   // 视觉方向 a 标本台 / b 暗场 / c 蓝图（js/looks.js）；台面、灯光与字色都随它
const EP = '01';                         // 本集在系列里的集号
const SERIES = '存储介质';
window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['800 20px "Sans SC"', '字A'], ['900 20px "Serif SC"', '字A'], ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'], ['500 20px "Mono"', 'A0']],
  sceneFade: false,                      // 不做整屏淡入淡出：场景之间硬切，那一刻由章节卡盖住画面
  sceneCut: 0.45,
  chrome() {
    const hud = document.getElementById('hud');
    const badge = h('div', 'badge', hud, '<span class="series">' + SERIES + '</span><span class="ep">' + EP + '</span>');
    const mark = h('div', 'chapmark', hud);
    for (const s of L.scenes) {
      if (!s.chap) continue;
      // 标题在冒号后换行：150px 的字号下十二三个字一行放不下，浏览器自己折行会把最后一个字甩到第二行
      // 两行先后进场：先问题、后答案的方向。底下是一条五格的带子，写过的格箭头朝右，这一章的那一格在标题读到一半时写下
      const [l1, l2] = s.chap[1].split('：'), nCh = +s.chap[0], chs = L.scenes.filter((x) => x.chap);
      const ti = '<span class="l1">' + l1 + '：</span><br><span class="l2">' + l2 + '</span>';
      const arw = (d) => '<svg viewBox="0 0 120 40"><path d="' + (d > 0 ? 'M8 20H92M80 6L108 20L80 34' : 'M112 20H28M40 6L12 20L40 34') + '"/></svg>';
      const cells = chs.map((x, i) => '<i class="' + (i + 1 < nCh ? 'done' : '') + '">' + arw(i + 1 < nCh ? 1 : -1) + (i + 1 === nCh ? '<b>' + arw(1) + '</b>' : '') + '</i>').join('');
      const card = h('div', 'chapter', hud, '<div class="kick">' + SERIES + ' · ' + EP + '</div><div class="no">' + s.chap[0] + '</div><div class="ti">' + ti + '</div><div class="bits">' + cells + '</div>');
      const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.45;
      wipe(card, t0, { dir: 'l', d: 0.4 }); wipeOut(card, t1, { dir: 'r', d: 0.4 });
      wipe(card.querySelector('.l2'), t0 + 0.6, { dir: 'l', d: 0.4 });
      const tb = t0 + (t1 - t0) * 0.56; wipe(card.querySelector('.bits b'), tb, { dir: 'l', d: 0.45 }); sfx('tick', tb + 0.1, { g: 0.6 });
      // 卡片左上角的「存储介质 · 01」与常驻角标同位：卡片盖着时把角标藏起来，卡片退净再亮出
      tl.set(badge, { autoAlpha: 0 }, t0); tl.set(badge, { autoAlpha: 1 }, t1 + 0.4);
      sfx('whoosh', t0 - 0.05); sfx('thud', t0 + 0.32, { g: 0.6 });
      keyed(mark).at(s.start + s.lead - 0.3, { html: '<span class="no">' + s.chap[0] + '</span>' + s.chap[1] });
    }
    // 片尾：一块墨色从左刷进来盖住上一章，再刷走露出片尾
    const last = L.scenes[L.scenes.length - 1];
    if (last && last.id === 'credits') {
      const cover = h('div', 'chapter', hud);
      wipe(cover, last.start + 0.05, { dir: 'l', d: 0.4 }); wipeOut(cover, last.start + 0.9, { dir: 'r', d: 0.5 });
      sfx('whoosh', last.start);
      // 片尾没有章节：章节标记在墨色盖满时收起（此前它一直停在上一章的「05 今天：磁还在哪里」）
      tl.set(mark, { autoAlpha: 0 }, last.start + 0.45);
      // 角标跟着墨色一起收起：亮色字压在浅底上对比度不够，压在墨色上又看不见；墨色走净再以亮色亮出
      tl.set(badge, { autoAlpha: 0 }, last.start + 0.05); tl.set(badge, { autoAlpha: 1 }, last.start + 1.4);
    }
    const bar = h('div', 'progress', hud), fill = h('div', 'fill', bar);
    F((t) => { fill.style.width = (clamp(t / L.total) * 1920).toFixed(1) + 'px'; });
  },
  // 场景根节点的显隐与三维世界一致：上一场留到下一场开头 sceneCut 秒（那一刻章节卡已盖满画面），再硬切过去。
  after() {
    const cut = ENGINE.sceneCut;
    L.scenes.forEach((s, i) => {
      const root = document.getElementById('sc-' + s.id), nx = L.scenes[i + 1];
      const a = i === 0 ? -1 : s.start + cut, b = nx ? nx.start + cut : Infinity;
      F((t) => { root.style.display = (t >= a && t < b) ? '' : 'none'; });
    });
    W3.finish(cut);
  },
};
