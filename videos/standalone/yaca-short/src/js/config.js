// 本片的引擎配置（MiniMax M4 实现，2027-01-02）。
window.PALETTE = { ink: '#ffffff', accent: '#f0a63a', dim: '#9aa0c0' };
window.ENGINE = {
  fonts: [['500 30px "Sans SC"', '字A'], ['700 30px "Sans SC"', '字A'], ['800 30px "Sans SC"', '字A'], ['800 172px "Inter"', '7.2'], ['500 34px "Mono"', 'A0']],
  sceneFade: false,          // 竖屏上不做整屏淡入淡出；节拍之间由内容自己换
  sceneCut: 0.3,
  chrome() {},
};

// 短视频的节拍：一屏一个意思。beat() 建一个整屏容器，在 id 这句开头滑进来，下一句开头前滑出去。
// build(box) 里用绝对坐标摆这一屏的内容；容器里的坐标是相对整屏的。
// 进出场的位移与透明度直接由时刻算出来（不用时间线补间），保证同一时刻画面只有一种状态。
window.beat = (world, s, id, nextId, build, lead) => {
  const box = h('div', 'abs', world); px(box, 0, 0, 1080, 1920);
  build(box);
  const t0 = Math.min(T(id) - 0.06, lead == null ? Infinity : lead), t1 = nextId ? T(nextId) - 0.14 : Infinity;
  F((t) => {
    const a = Math.max(0, Math.min(1, (t - t0) / 0.28)), e = 1 - Math.pow(1 - a, 3);
    const o = nextId ? Math.max(0, Math.min(1, (t - t1) / 0.12)) : 0;
    box.style.opacity = (e * (1 - o)).toFixed(3);
    box.style.transform = 'translateX(' + (48 * (1 - e) - 36 * o).toFixed(1) + 'px)';
  });
  return box;
};

// 真实录像的图集（src/media/sheet-*.jpg，由 2008 上的实录抽出）：按时刻取帧，画面只由时刻决定。
// name 图集名；cols 列数；frames 总帧数；t0 从哪一刻开始播；fps 每秒放几帧。
window.reel = (parent, x, y, w, hgt, name, cols, frames, t0, fps) => {
  const el = h('div', 'abs', parent); px(el, x, y, w, hgt);
  el.style.backgroundImage = 'url(/media/sheet-' + name + '.jpg)';
  el.style.backgroundSize = (cols * w) + 'px ' + (Math.ceil(frames / cols) * hgt) + 'px';
  el.style.backgroundRepeat = 'no-repeat';
  F((t) => {
    const k = Math.max(0, Math.min(frames - 1, Math.floor((t - t0) * fps)));
    el.style.backgroundPosition = (-(k % cols) * w) + 'px ' + (-Math.floor(k / cols) * hgt) + 'px';
  });
  return el;
};

// 一条随时间变长的琥珀色线：长句里用它带着节奏，也保证这一屏不会停住不动。
window.sweep = (b, y, t0, t1, w = 952) => {
  const line = h('div', 'abs', b); px(line, 64, y, 0, 8);
  line.style.background = 'var(--amber)';
  F((t) => { line.style.width = (w * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))).toFixed(1) + 'px'; });
  return line;
};
