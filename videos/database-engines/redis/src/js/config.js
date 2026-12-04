// 本片的引擎配置：要预载的字体、箭头可用的颜色、常驻元素（章节卡）、换场方式。
// 换场：硬切，切换的那一刻由整屏章节卡盖住（sceneFade: false，没有 after()）；章节卡停留时整张极慢推近一次（不超过 2%）。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#ffffff', accent: '#ff4438', dim: '#5c707a', red: '#ff4438', sky: '#80dbff', violet: '#c795e3', yellow: '#dcff1e', white: '#ffffff', mute: '#8a99a0' };
window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['800 20px "Sans SC"', '字A'], ['500 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['500 20px "Mono"', 'A0'], ['600 20px "Mono"', 'A0']],
  sceneFade: false,
  sceneCut: 0.45,
  chrome() {
    const hud = document.getElementById('hud');
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const card = h('div', 'chapter', hud);
      const inner = h('div', 'in', card, `<div class="no">${s.chap[0]}</div><div class="ti">${s.chap[1]}</div><div class="q">${s.chap[2] || ''}</div>`);
      const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.5;
      wipe(card, t0, { dir: 'l', d: 0.42 });
      const q = inner.querySelector('.q'), no = inner.querySelector('.no');
      slide(no, t0 + 0.18, { x: -60, d: 0.5, ease: 'power3.out' });
      const hold = t1 - t0;
      show(q, t0 + Math.min(0.8, hold * 0.16), { y: 24, d: 0.3 });
      // 全片章目：本章标红（观众知道自己在第几章）
      const toc = h('div', 'toc', inner);
      for (const x of L.scenes) if (x.chap) h('span', x === s ? 'on' : '', toc, x.chap[0] + ' ' + x.chap[1]);
      show(toc, t0 + hold * 0.36, { y: 40, d: 0.3 });
      tl.fromTo(q, { backgroundColor: 'rgba(255,68,56,0)', color: C.dusk10 }, { backgroundColor: 'rgba(255,68,56,1)', color: C.midnight, duration: 0.2, immediateRender: false }, t0 + hold * 0.66);
      fromTo(inner, t0, { scale: 1 }, { scale: 1.02, duration: t1 - t0, ease: 'none' });
      wipeOut(card, t1, { dir: 'r', d: 0.42 });
      sfx('whoosh', t0, { g: 0.55 }); sfx('thud', t0 + 0.3, { g: 0.5 });
    }
  },
};
