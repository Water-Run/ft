// r4 引擎配置：字体、章节卡与场景显隐。棚面明暗由各场景用 ST.look 登记，字幕颜色由 caption.js 跟随。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#0f1115', accent: '#2563eb', dim: '#61666b' };
window.ENGINE = {
  fonts: [
    ['400 24px "Sans SC"', '字Aa0'], ['500 24px "Sans SC"', '字Aa0'], ['600 24px "Sans SC"', '字Aa0'], ['700 24px "Sans SC"', '字Aa0'],
    ['500 24px "Inter"', 'Aa0'], ['600 24px "Inter"', 'Aa0'], ['700 24px "Inter"', 'Aa0'], ['500 24px "Mono"', 'Aa0'], ['600 24px "Mono"', 'Aa0'],
  ],
  sceneFade: false,
  chrome() {
    const S = Object.fromEntries(L.scenes.map((s) => [s.id, s]));
    chapter(S.fedora, 0, 'light'); chapter(S.panels, 90, 'light'); chapter(S.ui, 180, 'dark'); chapter(S.more_bg, 270, 'light');
  },
  after() {
    const N = L.scenes.length;
    L.scenes.forEach((s, i) => { const root = document.getElementById('sc-' + s.id), a = i ? s.start - 0.6 : -1, b = i === N - 1 ? Infinity : s.end + 0.6; F((t) => { root.style.display = t >= a && t < b ? '' : 'none'; }); });
  },
};
