// 视觉方向：系列的三套「台面、灯光与字色」。策划者在审片页上选一套，三集共用（系列说明的「画风一致」）。
// 一套方向同时管住三维舞台（底色、台面、主光、轮廓光、影子）和压在画面上的文字（CSS 变量），每一帧里它们是一体的。
// 用法：config.js 里写 W3.opts.look = 'a'（缺省 a）；场景不用关心，W3.stage() 按它布置。
// 看样张：node tools/lookframe.js a|b|c（道具检视台的 frame 模式）。
(function () {
  const W3 = (window.W3 = window.W3 || {});
  // 台面从中心向外融进底色的快慢：x 是「离中心多少个半径」，返回 0（台面本色）到 1（底色）
  const fall = (k) => (x) => 1 - Math.exp(-x * x * k);
  // 每套方向里：id 是标识（a/b/c），key 是主光强度（舞台按它布光）——两个名字不要混用
  W3.looks = {
    // 暖灰纸面：亮底、墨字，影子柔和。金属与彩虹在亮底上偏淡，靠形状和影子立住
    a: {
      id: 'a', label: '标本台', note: '暖灰纸面，柔和的影子；像博物馆的标本柜',
      paper: '#e7e3da', ink: '#1b1d21', dim: '#55595f', accent: '#c2410c', accentHi: '#ff8a3d',
      card: '#1b1d21', cardInk: '#e7e3da', cardDim: '#a9a59c', cardAccent: '#ff8a3d',                       // 章节卡
      creditsBg: '#1b1d21', creditsInk: '#e7e3da', creditsDim: '#a9a59c',                                 // 片尾名单的底与字
      exposure: 1, env: 0.85, key: 2.6, keyColor: '#fff4e6', keyPos: [-5, 9, 6], rim: 0, rimColor: '#dfeaff', shadow: 0.3, drop: 0.5,
      table: { kind: 'paper', center: '#f1eee6', radius: 11, grain: 2.4, fall: fall(1.1) },
    },
    // 深色台面：暗底、亮字，一束顶光加一道冷色轮廓光。金属、玻璃与衍射彩虹最亮，照片的白边也跳得出来
    b: {
      id: 'b', label: '暗场', note: '深色台面，一束顶光加一道冷色轮廓光；金属、玻璃与彩虹最亮',
      paper: '#141518', ink: '#eceae4', dim: '#a3a098', accent: '#ff7a2e', accentHi: '#ffb27a',
      card: '#b3400c', cardInk: '#fbf3ea', cardDim: '#f6cdb3', cardAccent: '#2a0d02',
      creditsBg: '#0c0d0f', creditsInk: '#eceae4', creditsDim: '#a3a098',
      exposure: 1, env: 0.5, key: 3.1, keyColor: '#fff1e0', keyPos: [-4, 10, 5], rim: 1.8, rimColor: '#cfe0ff', shadow: 0.55, drop: 0.9,
      table: { kind: 'slate', center: '#2d2f35', radius: 6.5, grain: 1.8, fall: fall(1.1) },
    },
    // 蓝图：深蓝底面印着厘米方格，量尺寸、摆位置都看得见。适合讲「多大、放在哪、怎么对准」
    c: {
      id: 'c', label: '蓝图', note: '深蓝底面印着厘米方格；像一张摊开的工程图，尺寸与位置一目了然',
      paper: '#13233b', ink: '#e9eef6', dim: '#9db0cb', accent: '#ff8a3d', accentHi: '#ffb27a',
      card: '#1d3760', cardInk: '#eef3fa', cardDim: '#b6c6de', cardAccent: '#ffb27a',
      creditsBg: '#0d1829', creditsInk: '#e9eef6', creditsDim: '#9db0cb',
      exposure: 1, env: 0.7, key: 2.5, keyColor: '#f4f7ff', keyPos: [-5, 9, 6], rim: 0.9, rimColor: '#bcd4ff', shadow: 0.42, drop: 0.8,
      table: { kind: 'grid', center: '#1a3050', radius: 11, grain: 1.6, fall: fall(0.9), line: '#86a9dc', minor: 0.2, major: 1 },
    },
  };
  W3.look = () => W3.looks[(W3.opts && W3.opts.look) || 'a'] || W3.looks.a;
  // 换上某个方向：三维舞台的缺省参数与版式的 CSS 变量一起改。页面加载时由 world3d.js 调用一次；换方向的样张在场景开头再调一次。
  W3.applyLook = function (name) {
    const L = W3.looks[name] ? name : 'a', K = W3.looks[L];
    W3.opts = Object.assign(W3.opts || {}, { look: L, bg: K.paper, ink: K.ink, dim: K.dim, accent: K.accent, exposure: K.exposure, shadow: K.shadow });
    window.PALETTE = { ink: K.ink, accent: K.accent, dim: K.dim };
    const s = document.documentElement.style;
    for (const k of ['paper', 'ink', 'dim', 'accent', 'accent-hi', 'card', 'card-ink', 'card-dim', 'card-accent', 'credits-bg', 'credits-ink', 'credits-dim']) s.setProperty('--' + k, K[k.replace(/-([a-z])/g, (m, c) => c.toUpperCase())]);
    if (W3.renderer) W3.renderer.toneMappingExposure = K.exposure;
    return K;
  };
})();
