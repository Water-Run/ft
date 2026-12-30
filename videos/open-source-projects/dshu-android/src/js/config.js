// 本片引擎配置：字体预载、调色板、章节卡与硬切衔接（每场独立时段显示，切换由章节卡或不间断摄影棚底色完成）。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#0f172a', accent: '#2563eb', dim: '#475569', green: '#15803d', red: '#dc2626', cyan: '#0891b2', amber: '#a16207', paper: '#eef2f8' };

window.ENGINE = {
  fonts: [
    ['400 24px "Sans SC"', '字Aa0'], ['500 24px "Sans SC"', '字Aa0'], ['700 24px "Sans SC"', '字Aa0'], ['900 24px "Sans SC"', '字Aa0'],
    ['500 24px "Inter"', 'Aa0'], ['700 24px "Inter"', 'Aa0'], ['800 24px "Inter"', 'Aa0'],
    ['500 24px "Mono"', 'Aa0'], ['700 24px "Mono"', 'Aa0'],
  ],
  sceneFade: false,
  sceneCut: 0.45,
  chrome() {
    const hud = document.getElementById('hud');
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const c0 = s.start + s.lead - 0.35;
      const card = h('div', 'abs chapter', hud);
      px(card, 0, 0, 1920, 1080);
      css(card, { background: 'linear-gradient(125deg, #0b1220 0%, #10203a 58%, #11313d 100%)', overflow: 'hidden' });
      const glow = h('div', 'abs', card);
      px(glow, 980, -160, 1100, 900);
      css(glow, { background: 'radial-gradient(circle, rgba(37,99,235,0.30) 0%, rgba(8,145,178,0.12) 42%, rgba(11,18,32,0) 72%)', borderRadius: '50%' });
      const wm = h('div', 'abs', card);
      px(wm, 1370, 610, 560, 390);
      wm.innerHTML = `<svg viewBox="-1 -0.5 25 17" width="560" height="382" style="display:block"><path d="${window.WHALE_D || ''}" fill="rgba(255,255,255,0.05)"/></svg>`;

      const brand = h('div', 'abs', card, 'DSHU FOR ANDROID');
      px(brand, 160, 210, 620, 44);
      css(brand, { font: '700 26px "Inter"', letterSpacing: '0.12em', color: '#93c5fd' });

      const num = h('div', 'abs', card, s.chap[0]);
      px(num, 152, 278, 240, 170);
      css(num, { font: '800 140px "Inter"', color: '#5eead4', lineHeight: '1.1' });

      const title = h('div', 'abs', card, s.chap[1]);
      px(title, 156, 472, 1200, 100);
      css(title, { font: '800 76px "Sans SC"', color: '#ffffff', lineHeight: '1.25' });

      const rule = h('div', 'abs', card);
      px(rule, 160, 604, 560, 6);
      css(rule, { background: 'linear-gradient(90deg, #2563eb, #2dd4bf)', borderRadius: '3px', transformOrigin: '0 50%' });

      const tags = s.chap[0] === '01' ? 'PRoot 免 Root · Fedora 45' : s.chap[0] === '02' ? '文件 · 开发 · 终端' : s.chap[0] === '03' ? '手机竖屏 · 手机横屏 · 平板大屏' : '后台保活 · 环境提示词';
      const tg = h('div', 'abs', card, tags);
      px(tg, 160, 646, 900, 46);
      css(tg, { font: '500 30px "Sans SC"', color: '#cbd5e1' });

      const tIn = s.start - 0.34, tOut = c0 - 0.42;
      wipe(card, tIn, { dir: 'l', d: 0.32 });
      fromTo(rule, tIn + 0.3, { scaleX: 0.05 }, { scaleX: 1, duration: Math.max(0.4, tOut - tIn - 0.35), ease: 'none', immediateRender: true });
      wipeOut(card, tOut, { dir: 'r', d: 0.4 });
      sfx('whoosh', tIn, { g: 0.55 });
      sfx('thud', tIn + 0.26, { g: 0.6 });
      sfx('pop', tIn + 0.42, { g: 0.5 });
    }
  },
  after() {
    const list = L.scenes;
    for (let i = 0; i < list.length; i++) {
      const s = list[i], root = document.getElementById('sc-' + s.id);
      const isLast = i === list.length - 1;
      const onAt = s.start - (i === 0 ? 1 : 0.001);
      F((t) => {
        const vis = t >= onAt && (isLast ? true : t < s.end - 0.001);
        const want = vis ? '' : 'none';
        if (root.style.display !== want) root.style.display = want;
      });
    }
    css(document.getElementById('caption'), { zIndex: 40 });
  },
};
