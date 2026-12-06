// 本片的引擎配置：预载的字体、箭头可用的颜色、常驻元素（章节卡、龙猫、没有章节卡的场景的盖板）。
document.documentElement.classList.add(LANG);            // 样式表可按语言微调：.en #caption span { … }
window.PALETTE = { ink: '#222222', accent: '#ff9040', dim: '#808080', teal: '#004c65', code: '#006600' };
window.ENGINE = {
  fonts: [
    ['400 20px "Sans SC"', '字A'], ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['800 20px "Sans SC"', '字A'],
    ['600 20px "Serif SC"', '字A'], ['700 20px "Serif SC"', '字A'],
    ['400 20px "Mono"', 'A0'], ['500 20px "Mono"', 'A0'], ['800 20px "Mono"', 'A0'],
  ],
  sceneFade: false,         // 不做整屏淡入淡出。场景之间硬切，那一刻由常驻层里的整屏纸盖住
  sceneCut: 0.45,
  chrome() {
    const hud = document.getElementById('hud');
    const open = L.scenes.find((x) => x.id === 'open'), end = L.scenes.find((x) => x.id === 'end');

    // 右上角的龙猫（官网标志）。开场与结尾的片名纸上有一只大的，这两场不放
    const minnie = P.minnie(hud, 1716, 56, 96);
    vanish(minnie, 0);
    show(minnie, open.end + 0.5, { y: 0, d: 0.4 });
    hide(minnie, end.start + 0.05, { y: 0, d: 0.3 });

    L.scenes.forEach((s, i) => {
      const nx = L.scenes[i + 1];
      if (s.chap) {
        // 章节卡：整屏的纸；标题从卡片中央落到左上角，成为这一章的页眉
        const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.45;
        const card = h('div', 'chapter', hud);
        wipe(card, t0, { dir: 'l', d: 0.35 });
        wipeOut(card, t1, { dir: 'r', d: 0.45 });
        const ch = h('div', 'chrome', hud, '<span class="num">' + esc(s.chap[0]) + '</span><span class="ttl">' + esc(s.chap[1]) + '</span>');
        fromTo(ch, t0, { autoAlpha: 0, x: 60, y: 300, scale: 3.125 }, { autoAlpha: 1, x: 60, y: 300, scale: 3.125, duration: 0.3, ease: 'none' });
        to(ch, t1, { x: 0, y: 0, scale: 1, duration: 0.6, ease: 'power3.inOut' });
        if (nx) vanish(ch, nx.start + 0.3);
        sfx('whoosh', t0 - 0.05, { g: 0.7 }); sfx('thud', t0 + 0.3, { g: 0.6 });
      } else if (s !== open) {
        // 没有章节卡的场景（结尾、片尾）：一张整屏的纸盖住硬切的那一刻，随后收走
        const cover = h('div', 'cover', hud);
        wipe(cover, s.start + 0.05, { dir: 'l', d: 0.35 });
        wipeOut(cover, s.start + 0.7, { dir: 'r', d: 0.45 });
        sfx('whoosh', s.start, { g: 0.7 });
      }
    });
  },
};
