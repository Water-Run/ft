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
window.beat = (world, s, id, nextId, build, lead, soft) => {
  const box = h('div', 'abs', world); px(box, 0, 0, 1080, 1920);
  build(box);
  const t0 = Math.min(T(id) - 0.06, lead == null ? Infinity : lead);
  const t1 = nextId ? T(nextId) - 0.06 : Infinity;
  // 底部进度线：这一屏从开头到结尾走满
  const prog = h('div', 'abs', world); px(prog, 64, 1612, 0, 8);
  prog.style.background = 'var(--amber)';
  const track = h('div', 'abs', world); px(track, 64, 1612, 952, 8);
  track.style.background = 'rgba(255,255,255,.14)';
  F((t) => { const e = nextId ? T(nextId) : s.end; prog.style.width = (952 * Math.max(0, Math.min(1, (t - t0) / Math.max(0.1, e - t0)))).toFixed(1) + 'px'; });
  if (soft) {
    // 柔和换屏：不扫屏，只做淡入淡出（这一段信息密，扫屏会闪）
    F((t) => {
      const a = Math.max(0, Math.min(1, (t - t0) / 0.22));
      const o = nextId ? Math.max(0, Math.min(1, (t - t1) / 0.12)) : 0;
      box.style.opacity = (t >= t0 ? a * (1 - o) : 0).toFixed(3);
      box.style.transform = 'translateY(' + (14 * (1 - a)).toFixed(1) + 'px)';
    });
    return box;
  }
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
      // 盖上来：右沿从 0 扫到 1080；收走：左沿从 0 扫到 1080
      const left = reveal > 0 ? 1080 * reveal : 0;
      const width = reveal > 0 ? 1080 * (1 - reveal) : 1080 * cover;
      panel.style.left = left.toFixed(0) + 'px';
      panel.style.width = Math.max(0, width).toFixed(0) + 'px';
      edge.style.left = (reveal > 0 ? -14 : Math.max(0, width - 14)).toFixed(0) + 'px';   // 琥珀边在前沿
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
  const col = h('div', 'abs credits', world); px(col, 64, 920);
  const row = (k, v) => h('div', 'credit-row', col, `<span class="t-note">${esc(k)}</span><br><span class="t-body">${esc(v)}</span>`);
  const rows = [row(tr('策划', 'Planning'), C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row(tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row(tr('开源视频', 'Open-source video'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));
  return { badge, name, sub, rows };
};

// 3D 拆解的平板：屏幕（Windows 8 开始屏，带 Win8 标志）、主板（Atom Z2760）、电池三层。
// 立体只用在实物上；层与层的间距由时刻算出（t0 起 0.7 秒内从合上到拆开），整机带一点缓慢转动。
window.tablet = (parent, x, y, w, hgt, t0) => {
  const stage = h('div', 'abs', parent); px(stage, x, y, w, hgt);
  stage.style.perspective = '1500px';
  const W = w * 0.74, H = hgt * 0.56;
  const rig = h('div', 'abs', stage); px(rig, (w - W) / 2, (hgt - H) / 2, W, H);
  rig.style.transformStyle = 'preserve-3d';
  const layer = (bg) => { const l = h('div', 'abs', rig); px(l, 0, 0, W, H); l.style.background = bg; return l; };
  // 屏幕：深色边框 + Windows 8 开始屏
  const screen = layer('#0c0d10');
  const panel = h('div', 'abs', screen); px(panel, W * 0.05, H * 0.07, W * 0.9, H * 0.86);
  panel.style.background = '#1a1a4e';
  const tw = W * 0.9 / 6, th = H * 0.86 / 5;
  [['#2aa7e0', 0, 0, 3, 2], ['#7b4fc9', 3, 0, 2, 2], ['#e8443a', 0, 2, 2, 2], ['#2aa7e0', 2, 2, 3, 1], ['#7ac143', 5, 2, 1, 2], ['#f0a63a', 2, 3, 3, 2], ['#2aa7e0', 0, 4, 2, 1], ['#7b4fc9', 5, 4, 1, 1]].forEach(([c, cx, cy, cw, ch]) => {
    const t = h('div', 'abs', panel); px(t, cx * tw + 3, cy * th + 3, cw * tw - 6, ch * th - 6);
    t.style.background = c;
  });
  const logo = h('img', 'abs', screen); px(logo, W * 0.08, H * 0.8, W * 0.16, W * 0.16 * 0.4);
  logo.src = '/img/brand/win8.svg'; logo.style.objectFit = 'contain';
  // 主板：Atom Z2760、内存、存储
  const board = layer('#1d5c3a');
  const chip = (cx, cy, cw, ch, label, sub) => {
    const c = h('div', 'abs', board); px(c, cx * W, cy * H, cw * W, ch * H);
    c.style.background = '#17181c';
    const l = h('div', 'abs', c, label); px(l, 4, ch * H * 0.12, cw * W - 8, ch * H * 0.44);
    l.style.font = '700 ' + Math.max(26, H * 0.07).toFixed(0) + 'px "Inter"'; l.style.color = '#e8e8ea'; l.style.textAlign = 'center';
    const s = h('div', 'abs', c, sub); px(s, 4, ch * H * 0.56, cw * W - 8, ch * H * 0.36);
    s.style.font = '500 ' + Math.max(26, H * 0.062).toFixed(0) + 'px "Inter"'; s.style.color = '#b4b9c8'; s.style.textAlign = 'center';
  };
  chip(0.24, 0.18, 0.46, 0.3, 'Atom', 'Z2760');
  chip(0.72, 0.16, 0.24, 0.3, 'LPDDR2', '2 GB');
  chip(0.22, 0.58, 0.34, 0.3, 'eMMC', '64 GB');
  // 电池
  const batt = layer('#262a31');
  const bt = h('div', 'abs', batt, 'Li-Po'); px(bt, W * 0.3, H * 0.42, W * 0.4, H * 0.16);
  bt.style.font = '600 ' + (H * 0.08).toFixed(0) + 'px "Inter"'; bt.style.color = '#8b93a3'; bt.style.textAlign = 'center';
  // 拆开与转动：都只由时刻决定
  F((t) => {
    const k = Math.max(0, Math.min(1, (t - t0) / 0.7)), e = 1 - Math.pow(1 - k, 3);
    // 三层沿深度拆开，同时在侧向错开，像拆开的零件摆成一排
    screen.style.transform = 'translate3d(' + (150 * e).toFixed(1) + 'px,0,' + (170 * e).toFixed(1) + 'px)';
    board.style.transform = 'translate3d(0,0,' + (-20 * e).toFixed(1) + 'px)';
    batt.style.transform = 'translate3d(' + (-150 * e).toFixed(1) + 'px,0,' + (-210 * e).toFixed(1) + 'px)';
    rig.style.transform = 'rotateX(' + (13 - 3 * e).toFixed(2) + 'deg) rotateY(' + (-36 + 12 * e).toFixed(2) + 'deg)';
  });
  return { stage, rig, screen, board, batt };
};

// 一条随时间变长的琥珀色线：长句里用它带着节奏，也保证这一屏不会停住不动。
window.sweep = (b, y, t0, t1, w = 952) => {
  const line = h('div', 'abs', b); px(line, 64, y, 0, 8);
  line.style.background = 'var(--amber)';
  F((t) => { line.style.width = (w * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))).toFixed(1) + 'px'; });
  return line;
};
