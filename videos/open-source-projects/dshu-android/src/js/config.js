// 本片引擎配置：字体预载、双色摄影棚色调切换、建筑感深黑章节卡与硬切显隐编排。
document.documentElement.classList.add(LANG);
window.PALETTE = {
  ink: '#0f1115', inkDark: '#f5f7fb', accent: '#2563eb', accentDark: '#6ea2ff',
  dim: '#61666b', green: '#15803d', greenDark: '#4ade80',
  red: '#dc2626', redDark: '#f87171', cyan: '#0891b2', amber: '#a16207', amberDark: '#facc15',
  paper: '#0b0e16', paperLight: '#e6ecf4',
};

window.ENGINE = {
  fonts: [
    ['400 24px "Sans SC"', '字Aa0'], ['500 24px "Sans SC"', '字Aa0'], ['700 24px "Sans SC"', '字Aa0'], ['900 24px "Sans SC"', '字Aa0'],
    ['500 24px "Inter"', 'Aa0'], ['600 24px "Inter"', 'Aa0'], ['700 24px "Inter"', 'Aa0'], ['800 24px "Inter"', 'Aa0'], ['900 24px "Inter"', 'Aa0'],
    ['500 24px "Mono"', 'Aa0'], ['700 24px "Mono"', 'Aa0'],
  ],
  sceneFade: false,
  sceneCut: 0.45,
  chrome() {
    const hud = document.getElementById('hud');
    const SUBS = {
      '01': '免 Root · Termux PRoot · 标准 Fedora 45 用户态',
      '02': '文件 · 开发 · 终端 · 共用主目录',
      '03': '手机竖屏 · 手机横屏紧凑 · 平板大屏工作台',
      '04': '后台保活 · 环境提示词 · 键盘中文 · 备份与内置授权',
    };
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const c0 = s.start + s.lead - 0.35;
      const card = h('div', 'abs chapter', hud);
      px(card, 0, 0, 1920, 1080);
      css(card, {
        background: 'radial-gradient(1200px 800px at 78% 32%, #152238 0%, #0d1320 48%, #080b12 100%)',
        overflow: 'hidden',
      });

      // 细微建筑基准线与右侧官方鲸鱼水印
      const hline = h('div', 'abs', card);
      px(hline, 140, 206, 1640, 1);
      css(hline, { background: 'rgba(255,255,255,0.09)' });

      const wm = h('div', 'abs', card);
      px(wm, 1260, 520, 620, 424);
      wm.innerHTML = `<svg viewBox="-1 -0.5 25 17" width="620" height="424" style="display:block"><path d="${window.WHALE_D || ''}" fill="rgba(255,255,255,0.045)"/></svg>`;

      const iconWrap = h('div', 'abs', card);
      px(iconWrap, 140, 134, 46, 46);
      const ic = document.createElement('img');
      ic.alt = ''; ic.src = 'media/icon.svg';
      css(ic, { width: '46px', height: '46px', borderRadius: '11px', display: 'block' });
      iconWrap.appendChild(ic);

      const brand = h('div', 'abs', card, 'DSHU FOR ANDROID');
      px(brand, 204, 140, 560, 36);
      css(brand, { font: '700 26px "Inter"', letterSpacing: '0.14em', color: '#94a3b8', lineHeight: '36px' });

      const num = h('div', 'abs', card, s.chap[0]);
      px(num, 136, 260, 320, 192);
      css(num, { font: '900 168px "Inter"', color: '#6ea2ff', lineHeight: '1.05', letterSpacing: '-4px' });

      const title = h('div', 'abs', card, s.chap[1]);
      px(title, 140, 476, 1280, 112);
      css(title, { font: '800 84px "Sans SC"', color: '#f8fafc', lineHeight: '1.2', letterSpacing: '-1px' });

      const rule = h('div', 'abs', card);
      px(rule, 140, 616, 620, 5);
      css(rule, { background: 'linear-gradient(90deg, #2563eb 0%, #6ea2ff 70%, rgba(110,162,255,0) 100%)', borderRadius: '3px', transformOrigin: '0 50%' });

      const sub = h('div', 'abs', card, SUBS[s.chap[0]] || '');
      px(sub, 140, 656, 1100, 46);
      css(sub, { font: '500 32px "Sans SC", "Inter"', color: '#cbd5e1', lineHeight: '46px' });

      const tIn = s.start - 0.34, tOut = c0 - 0.40;
      wipe(card, tIn, { dir: 'l', d: 0.30 });
      fromTo(rule, tIn + 0.28, { scaleX: 0.04 }, { scaleX: 1, duration: Math.max(0.45, tOut - tIn - 0.32), ease: 'none', immediateRender: true });
      wipeOut(card, tOut, { dir: 'r', d: 0.38 });
      sfx('whoosh', tIn, { g: 0.50 });
      sfx('thud', tIn + 0.24, { g: 0.55 });
    }
  },
  after() {
    const stage = document.getElementById('stage');
    const list = L.scenes;
    const LIGHT_SCENES = new Set(['cost', 'ui', 'more_data']);
    const tL9 = T('l9') - 0.25;
    const tZ3 = T('z3') - 0.32;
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
    // 确定性摄影棚明暗切换（同步背景渐变、设备投影与字幕玻璃底）
    F((t) => {
      let cur = list[0];
      for (const s of list) if (t >= s.start - 0.001) cur = s;
      let isLight = LIGHT_SCENES.has(cur.id);
      if (cur.id === 'layouts') isLight = t < tL9;
      else if (cur.id === 'outro') isLight = t < tZ3;
      // 章节卡遮盖期间维持暗棚字幕对比
      if (cur.chap && t < cur.start + cur.lead - 0.55) isLight = false;
      stage.classList.toggle('tone-light', isLight);
      stage.classList.toggle('tone-dark', !isLight);
    });
    css(document.getElementById('caption'), { zIndex: 40 });
  },
};
