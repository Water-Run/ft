// 05 简洁，不是简陋：先摆出六扇小窗（全貌），讲到哪扇就把哪扇放到最大，讲完收回原位；最后六扇一起收进 6.8 MB 的 exe
scene('full', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const K = [['s4', 'markdown', 'Markdown', [912, 466]], ['s5', 'viewer', '代码和日志', [912, 466]], ['s6', 'zip_gbk', '压缩包', [912, 466]], ['s7', 'git', 'Git 仓库', [912, 466]], ['s8', 'btw_main', '随问', [912, 466]], ['s9', 'guide', '手册', [912, 466]]];
  const z0 = 0.32, W = 1824, H = 928, slot = (i) => [60 + (i % 3) * 608, 86 + Math.floor(i / 3) * 412], s3 = T('s3'), s12 = T('s12'), end12 = Tend('s12') + 0.9;
  // s1–s2：只有一扇空窗口，干净；接着六扇小窗在它周围展开
  const plain = footage(root, 'task', 48, 18, { size: [912, 466] }); winOpen(plain.el, c0 + 0.1); plain.play([[c0, 0], [s3, 1794]]);
  // 首页就一个输入框；工具收在菜单里
  plain.ring(27, 333, 858, 96, T('s1') + 0.25, T('s2') + 0.15); plain.ring(294, 27, 50, 20, T('s2') + 0.3, s3 - 0.4);
  tl.to(plain.el, { scale: 0.3, autoAlpha: 0, duration: 0.4, ease: 'power3.in' }, s3 - 0.35);
  const V = K.map(([cue, name, label, size], i) => {
    const f = footage(root, name, 48, 18, { size }), [x, y] = slot(i), nm = put(root, 't-body', x, y + H * z0 + 12, label);
    f.el.style.transformOrigin = '0 0'; const home = { x: x - 48, y: y - 18, scale: z0 };
    tl.fromTo(f.el, { ...home, autoAlpha: 0 }, { ...home, autoAlpha: 1, duration: 0.3, ease: 'none', immediateRender: true }, s3 + 0.05 + i * 0.16); sfx('pop', s3 + 0.05 + i * 0.16, { g: 0.35 }); popIn(nm, s3 + 0.15 + i * 0.16, { y: 10, s: 1 });
    f.home = home; f.nm = nm; f.big = false; return f;
  });
  const full = [];
  // 放大到 t0，收回于 t1；放大期间按整数倍显示，不做平滑
  const grow = (i, t0, t1) => {
    const f = V[i]; full.push([f, t0 + 0.42, t1]);
    tl.set(f.el, { zIndex: 5 }, t0); tl.fromTo(f.el, { ...f.home }, { x: 0, y: 0, scale: 1, duration: 0.42, ease: 'power3.inOut', immediateRender: false }, t0); sfx('whoosh', t0, { g: 0.4 });
    tl.fromTo(f.el, { x: 0, y: 0, scale: 1 }, { ...f.home, duration: 0.36, ease: 'power3.inOut', immediateRender: false }, t1); tl.set(f.el, { zIndex: 1 }, t1 + 0.36);
  };
  V.forEach((f) => { let last = null; F((t) => { const on = full.some(([g, a, b]) => g === f && t >= a && t < b); if (on !== last) { f.el.querySelector('canvas').style.imageRendering = on ? 'pixelated' : 'auto'; last = on; } }); });
  const S = (id) => T(id) - 0.1;
  // Markdown：表格、清单、代码一路卷下去
  grow(0, S('s4'), S('s5') - 0.3); V[0].play([[s3 + 0.9, 0], [S('s4') + 0.6, 900], [S('s5') - 0.5, 2300]]);
  // 查看器
  grow(1, S('s5'), S('s6') - 0.3); V[1].play([[s3 + 0.9, 0], [S('s5') + 0.7, 1100], [S('s6') - 0.5, 2900]]);
  // 解压：GBK 的先解出来；再开一个 Big5 的，名字乱着，换一次编码
  const s6b = T('s6b'); grow(2, S('s6'), S('s7') - 0.3); V[2].play([[T('s6', '解'), 0], [T('s6', '解') + 0.9, 690], [T('s6', 'ZIP') + 0.4, 1880], [T('s6', 'ZIP') + 1.8, 3300]]);
  const b5 = footage(root, 'zip_big5', 48, 18, { size: [912, 466] }); b5.el.style.zIndex = 6; winOpen(b5.el, s6b - 0.1); fadeOut(b5.el, S('s7') - 0.36, 0.06);
  const fix = T('s6b', '换个') + 0.1; b5.play([[fix, 0], [fix + 0.05, 620], [S('s7') - 0.5, 1500]]);
  b5.ring(96, 138, 300, 110, s6b + 0.5, fix + 0.9); const p = pointer(root, 1300, 700, s6b + 0.9); p.go(fix - 0.05, 48 + 816 * 2, 18 + 114 * 2, 0.6).click(fix).off(fix + 0.8); p.el.style.zIndex = 41;
  ['ZIP', 'RAR', 'CAB'].forEach((n, i) => { const e = tag(root, 1040 + i * 270, 400, n, T('s6', n === 'ZIP' ? 'ZIP' : n[0] + ' ') || T('s6', 'ZIP') + 0.5 * i, s6b - 0.25, { cls: 'fmt' }); e.style.zIndex = 8; });
  // Git
  grow(3, S('s7'), S('s8') - 0.3); V[3].play([[s3 + 1.8, 0], [s3 + 1.85, 500], [S('s7') + 0.6, 500], [S('s8') - 0.5, 3000]]);
  // 随问：主窗口还在出字，旁边的小窗已经答上了
  const s8 = S('s8'), s9 = S('s9'); grow(4, s8, s9 - 0.3); V[4].play([[s8 + 0.4, 0], [T('s8', '斜杠'), 1514], [s9 - 0.6, 6400]]); V[4].shade(Tend('s8b') + 0.5, s9 - 0.65);
  const side = footage(root, 'btw_side', 660, 300, { size: [678, 552], crop: [0, 0, 600, 314] }); side.el.style.zIndex = 7; winOpen(side.el, T('s8', '斜杠') + 0.55); side.play([[T('s8', '斜杠') + 0.7, 312], [s9 - 1.2, 3600]]); side.ring(38, 134, 268, 20, Tend('s8b') + 0.5, s9 - 0.65); winClose(side.el, s9 - 0.55);
  // 手册：翻过几章，停在带插图的页上
  grow(5, s9, s12 - 0.2); const g0 = T('s10'), g1 = T('s10b'), g2 = T('s11');
  V[5].play([[T('s9') + 0.95, 515], [T('s9') + 1.4, 1400], [g0, 1500], [T('s10', '图文'), 1960], [Tend('s10') + 0.1, 2100], [g1 + 0.4, 4100], [g1 + 1.2, 4600], [g2, 6900], [T('s11', '排障') - 0.12, 8300], [T('s11', '排障') - 0.02, 10700], [s12, 11200]]);
  V[5].ring(10, 408, 222, 24, T('s11', '排障') + 0.05, s12 - 0.3);

  // 六扇小窗收进 exe
  const exe = deskIcon(root, 818, 300, 'yaca', 'yaca.exe', 200), mb = put(root, 'd-2', 1180, 344, '6.8 MB'), fold = T('s12', '六点八') - 0.45;
  V.forEach((f, i) => { tl.to(f.el, { x: 912, y: 382, scale: 0.02, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, fold + i * 0.04); fadeOut(f.nm, fold); }); sfx('whoosh', fold, { g: 0.6 }); sfx('thud', fold + 0.6);
  popIn(exe, fold + 0.45, { s: 0.6 }); wipe(mb, fold + 0.55, { d: 0.35 });
  const s13 = T('s13'), s14 = T('s14'), s14b = T('s14b'), s16 = T('s16');
  fadeOut(mb, s13 - 0.2);
  // 没引入的：子代理是空的虚线框；接着换成它真正要干的活
  tl.to(exe, { x: -640, duration: 0.6, ease: 'power3.inOut' }, s13 - 0.15);
  const subs = [0, 1, 2].map((i) => { const e = put(root, 'ghost', 1040, 150 + i * 220, '子代理'), t = T('s13', '没') + i * 0.55; popIn(e, t, { s: 0.85 }); sfx('tick', t, { g: 0.4 }); tl.to(e, { autoAlpha: 0, x: 120, duration: 0.35, ease: 'power2.in' }, s14 - 0.25 + i * 0.06); return e; });
  const ov = overlay(root); subs.forEach((e, i) => { const q = path(ov, `M480 400 C760 400 760 ${240 + i * 220} 1030 ${240 + i * 220}`, 'dim', { w: 5, arrow: false }); q.setAttribute('stroke-dasharray', '14 14'); tl.fromTo(q, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: true }, T('s13', '没') + 0.1); fadeOut(q, s14 - 0.2); });
  const sn = put(root, 't-note', 1040, 830, '子代理：派出去分头干活的帮手'); popIn(sn, s13 + 0.05, { y: 14, s: 1 }); fadeOut(sn, s14 - 0.2);
  const dev = put(root, 'node', 1400, 180, '<b>老设备</b><br><span>只开着 SSH</span>'), ln = h('div', 'line', root); px(ln, 520, 402, 860, 12); popIn(dev, s14 + 0.9, { x: 30 }); popIn(dev.querySelector('span'), T('s14b', '老') - 0.05, { y: 10, s: 1 });
  tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut', immediateRender: true }, T('s14b', '打通') - 0.1); sfx('chime', T('s14b', '打通') + 0.55, { g: 0.5 });
  const sh = put(root, 't-body', 760, 320, 'SSH 已连上'), sd = put(root, 't-note', 520, 830, 'SSH：加密的远程登录'); popIn(sh, T('s14b', '打通') + 0.55, { y: 14, s: 1 }); popIn(sd, T('s14b', 'SSH'), { y: 14, s: 1 });
  // 连上以后：命令过去、结果回来，一条线上一个人就够
  const pk = h('div', 'pk', root); pk.dataset.name = '往来'; const p0 = T('s14b', '打通') + 0.9; tl.fromTo(pk, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true }, p0); F((t) => { const k = Math.abs((((t - p0) / 1.6) % 2 + 2) % 2 - 1); pk.style.left = lerp(1350, 530, k).toFixed(1) + 'px'; }); fadeOut(pk, s16 - 0.2);
  [exe, dev, ln, sh, sd].forEach((e) => fadeOut(e, s16 - 0.2));
  const on = Tend('s14b') - 0.2; F((t) => { const k = clamp((t - on) / 0.3); dev.style.background = `rgb(${[16, 32, 46].map((v, i) => Math.round(lerp(v, 255, k)) + (i < 2 ? ',' : '')).join('')})`; dev.style.color = k > 0.5 ? 'var(--ink)' : ''; });
  // 没有沙盒：真窗口里的放行按钮
  const ap = footage(root, 'approval', 120, 70, { size: [1090, 788], crop: [250, 384, 840, 404] }); ap.play([[0, 0]]); winOpen(ap.el, s16 - 0.05);
  ap.ring(268, 538, 262, 41, T('s16', '放行') - 0.1, T('s16', '自己') - 0.1); ap.ring(830, 595, 222, 31, T('s16', '自己'), s.end - 0.5);
  winClose(ap.el, s.end - 0.4);
});
