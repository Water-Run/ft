// 本片的引擎配置：yaca 自己的深蓝为主色，白与琥珀为强调；竖屏 1080×1920。
window.PALETTE = { ink: '#ffffff', accent: '#e8a33d', dim: '#8b8fa3' };
window.ENGINE = {
  fonts: [['500 30px "Sans SC"', '字A'], ['800 30px "Sans SC"', '字A'], ['600 40px "Inter"', 'Aa0'], ['800 132px "Inter"', '7.2'], ['500 36px "Mono"', 'A0']],
  sceneFade: false,          // 竖屏上不做整屏淡入淡出；场间由内容自己接
  sceneCut: 0.4,
  chrome() {
    // 常驻层：底部进度条，让短片有位置感
    const hud = document.getElementById('hud');
    const bar = h('div', 'abs', hud); px(bar, 64, 1866, 952, 6);
    bar.style.background = 'rgba(255,255,255,.18)';
    const fill = h('div', 'abs', hud); px(fill, 64, 1866, 0, 6);
    fill.style.background = 'var(--amber)';
    F((t) => { fill.style.width = (952 * Math.min(1, t / L.total)).toFixed(1) + 'px'; });
  },
};
