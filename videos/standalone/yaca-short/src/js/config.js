// 本片的引擎配置（MiniMax M4 实现，2027-01-02）。
window.PALETTE = { ink: '#ffffff', accent: '#f0a63a', dim: '#9aa0c0' };
window.ENGINE = {
  fonts: [['500 30px "Sans SC"', '字A'], ['700 30px "Sans SC"', '字A'], ['800 30px "Sans SC"', '字A'], ['800 172px "Inter"', '7.2'], ['500 34px "Mono"', 'A0']],
  sceneFade: false,          // 竖屏上不做整屏淡入淡出；节拍之间由内容自己换
  sceneCut: 0.3,
  chrome() {},
};

// 短视频的节拍：一屏一个意思。beat() 建一个整屏容器，在 id 这句开头换进来，下一句开头前换出去。
// build(box) 里用绝对坐标摆这一屏的内容；容器里的坐标是相对整屏的。
// 换屏用一块深色板扫过去：前半从左盖上来（盖住旧屏），后半向右收走（露出新屏）。位移与透明度都直接由时刻算出，
// 同一时刻只有一种状态。
window.beat = (world, s, id, nextId, build, lead) => {
  const box = h('div', 'abs', world); px(box, 0, 0, 1080, 1920);
  build(box);
  const t0 = Math.min(T(id) - 0.06, lead == null ? Infinity : lead);
  const t1 = nextId ? T(nextId) - 0.06 : Infinity;
  const panel = h('div', 'abs', world); px(panel, 0, 0, 0, 1920);
  panel.style.background = 'var(--deep)';
  const edge = h('div', 'abs', panel); px(edge, 0, 0, 14, 1920);
  edge.style.background = 'var(--amber)';
  F((t) => {
    // 这一屏：扫屏盖满之后才出现；下一屏扫过来之前退场
    const cover = Math.max(0, Math.min(1, (t - (t0 - 0.13)) / 0.13));
    const reveal = Math.max(0, Math.min(1, (t - t0) / 0.15));
    const gone = nextId ? Math.max(0, Math.min(1, (t - t1) / 0.08)) : 0;
    box.style.opacity = (t >= t0 ? 1 - gone : 0).toFixed(3);
    box.style.transform = 'translateX(' + (24 * (1 - reveal)).toFixed(1) + 'px)';
    // 扫屏板：前半从左盖上来，后半向右收走
    const on = cover > 0 && reveal < 1;
    panel.style.opacity = on ? '1' : '0';
    if (on) {
      const left = -1080 + 1080 * cover, width = 1080 * cover - 1080 * reveal;
      panel.style.left = left.toFixed(0) + 'px';
      panel.style.width = Math.max(0, width).toFixed(0) + 'px';
      edge.style.left = (reveal > 0 ? Math.max(0, width - 14) : -14).toFixed(0) + 'px';
    }
  });
  return box;
};

// 真实录像的图集（src/media/sheet-*.jpg，由 2008 上的实录抽出）：按时刻取帧，画面只由时刻决定。
// name 图集名；cols 列数；frames 总帧数；t0 从哪一刻开始播；fps 每秒放几帧。
window.reel = (parent, x, y, w, hgt, name, cols, frames, t0, fps, skip) => {
  const el = h('div', 'abs', parent); px(el, x, y, w, hgt);
  el.style.backgroundImage = 'url(/media/sheet-' + name + '.jpg)';
  el.style.backgroundSize = (cols * w) + 'px ' + (Math.ceil(frames / cols) * hgt) + 'px';
  el.style.backgroundRepeat = 'no-repeat';
  const first = skip || 0;                       // 录屏开头几帧窗口还没开，从后面起播
  F((t) => {
    const k = Math.max(first, Math.min(frames - 1, first + Math.floor(Math.max(0, t - t0) * fps)));
    el.style.backgroundPosition = (-(k % cols) * w) + 'px ' + (-Math.floor(k / cols) * hgt) + 'px';
  });
  return el;
};

// 片尾一屏：yaca 的标志、名字与一句话简介，加上名单。开场最后一句与片尾场景共用这一屏，所以两处看起来是同一屏。
window.signoff = (world, t0) => {
  const badge = h('div', 'abs', world); px(badge, 290, 110, 500, 500);
  badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
  const mark = MARK.element(badge, 30, 30, 440, 0xffffff);
  F((t) => { mark.show(MARK.pose('about', Math.max(0, t - t0) * 1000)); });
  const name = h('div', 'abs t-hero on-navy', world, 'yaca'); px(name, 64, 640);
  name.style.textAlign = 'center';
  const sub = h('div', 'abs t-lead on-navy', world, 'Yet Another Coding Agent'); px(sub, 64, 840);
  sub.style.textAlign = 'center';
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const col = h('div', 'abs credits', world); px(col, 64, 980);
  const row = (k, v) => h('div', 'credit-row', col, `<span class="t-note">${esc(k)}</span><br><span class="t-body">${esc(v)}</span>`);
  const rows = [row(tr('策划', 'Planning'), C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row(tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row(tr('开源视频', 'Open-source video'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));
  return { badge, name, sub, rows };
};

// 一条随时间变长的琥珀色线：长句里用它带着节奏，也保证这一屏不会停住不动。
window.sweep = (b, y, t0, t1, w = 952) => {
  const line = h('div', 'abs', b); px(line, 64, y, 0, 8);
  line.style.background = 'var(--amber)';
  F((t) => { line.style.width = (w * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))).toFixed(1) + 'px'; });
  return line;
};
