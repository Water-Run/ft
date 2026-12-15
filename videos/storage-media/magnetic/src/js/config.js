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
    h('div', 'badge', hud, '<span class="series">' + SERIES + '</span><span class="ep">' + EP + '</span>');
    const mark = h('div', 'chapmark', hud);
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const card = h('div', 'chapter', hud, '<div class="kick">' + SERIES + ' · ' + EP + '</div><div class="no">' + s.chap[0] + '</div><div class="ti">' + s.chap[1] + '</div>');
      const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.45;
      wipe(card, t0, { dir: 'l', d: 0.4 }); wipeOut(card, t1, { dir: 'r', d: 0.4 });
      sfx('whoosh', t0 - 0.05); sfx('thud', t0 + 0.32, { g: 0.6 });
      keyed(mark).at(s.start + s.lead - 0.3, { html: '<span class="no">' + s.chap[0] + '</span>' + s.chap[1] });
    }
    // 片尾：一块墨色从左刷进来盖住上一章，再刷走露出片尾
    const last = L.scenes[L.scenes.length - 1];
    if (last && last.id === 'credits') {
      const cover = h('div', 'chapter', hud);
      wipe(cover, last.start + 0.05, { dir: 'l', d: 0.4 }); wipeOut(cover, last.start + 0.9, { dir: 'r', d: 0.5 });
      sfx('whoosh', last.start);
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
