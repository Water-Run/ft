// 本片的引擎配置：要预载的字体、箭头可用的颜色、常驻元素（章节卡）、换场方式。
document.documentElement.classList.add(LANG);            // 样式表可按语言微调：.en #caption span { … }
window.PALETTE = { ink: '#071226', accent: '#b53c0b', dim: '#4a5a78' };   // 箭头等部件的颜色名
// 章节卡上的年份（事实见 research/FACTS.md 各章）
const YEARS = { ally: '1991', swap: '1994 – 1997', blue: '1998 – 1999', aqua: '1999 – 2002', wall: '2003 – 2005', intel: '2005 – 2006', coda: '2020' };
window.ENGINE = {
  fonts: [
    ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['900 20px "Sans SC"', '字A'],
    ['500 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['500 20px "Mono"', 'A0'],
  ],
  sceneFade: false,         // 不做整屏淡入淡出：每章开始后 sceneCut 秒硬切，那一刻由章节卡盖住画面；三维世界在同一个时刻换场
  sceneCut: 0.45,
  chrome() {
    const hud = document.getElementById('hud');
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const card = h('div', 'chapter', hud, `<div class="no">${s.chap[0]}</div><div class="ti">${s.chap[1]}</div>` + (YEARS[s.id] ? `<div class="yr">${YEARS[s.id]}</div>` : ''));
      const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.45;
      wipe(card, t0, { dir: 'l', d: 0.4 }); wipeOut(card, t1, { dir: 'r', d: 0.4 });
      sfx('whoosh', t0 - 0.05); sfx('thud', t0 + 0.32, { g: 0.6 });
    }
    // 片尾没有章节卡：换场那一刻用一块同色的幕布盖住（先盖住上一章的三维画面，再揭开露出名单）
    const last = L.scenes[L.scenes.length - 1];
    if (last && !last.chap) {
      const cur = h('div', 'curtain', hud);
      tl.fromTo(cur, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power1.out', immediateRender: true }, last.start - 0.4);
      tl.to(cur, { autoAlpha: 0, duration: 0.5, ease: 'power1.in' }, last.start + 0.45);
      sfx('whoosh', last.start - 0.4, { g: 0.5 });
    }
  },
};
