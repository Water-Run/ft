// 本片的引擎配置：预载的字体、箭头可用的颜色、常驻元素（吉祥物讲师）。
document.documentElement.classList.add(LANG);            // 样式表可按语言微调：.en #caption span { … }
window.PALETTE = { ink: '#222222', accent: '#ff9040', dim: '#808080', teal: '#004c65', code: '#006600' };
window.ENGINE = {
  fonts: [
    ['400 20px "Sans SC"', '字A'], ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['800 20px "Sans SC"', '字A'],
    ['600 20px "Serif SC"', '字A'], ['700 20px "Serif SC"', '字A'],
    ['400 20px "Mono"', 'A0'], ['500 20px "Mono"', 'A0'], ['800 20px "Mono"', 'A0'],
  ],
  sceneFade: false,         // 不做整屏淡入淡出：两场交界处是同一段空黑板（见 parts.js 的 P.classroom），硬切看不出来
  sceneCut: 0,
  chrome() {
    // 吉祥物讲师：全场只有一只，放在常驻层（屏幕坐标）。各场景用 window.M 指挥它；开场场景叫它进场。
    window.M = MASCOT.make(document.getElementById('hud'), { s: 0.9 });
    window.M.at(0, { x: 620, y: 955, s: 0.9, alpha: 1, d: 0.01 });   // 开场第一帧：站在两行代码下面（见 scenes/s0_open.js）
  },
};
