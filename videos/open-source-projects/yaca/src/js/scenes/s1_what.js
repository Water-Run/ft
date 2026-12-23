// 01 Yet Another Coding Agent：名字的来历 → 一个 exe 里装着什么 → 双击、配模型 → 自带的 HTTPS → 老机器的时间
scene('what', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const w2 = T('w2'), w2b = T('w2b'), w3 = T('w3'), w4 = T('w4'), w5 = T('w5'), w6 = T('w6');
  // 四个词的首字母落成 yaca
  const rows = [['Y', 'y', 'et'], ['A', 'a', 'nother'], ['C', 'c', 'oding'], ['A', 'a', 'gent']], xs = [0, 139, 262, 382], fly = Tend('w1') + 1.05;
  const cue = ['Yet', 'Another', 'Coding', 'Agent'];
  rows.forEach(([up, lo, rest], i) => {
    const t = Math.max(c0 + 0.1, T('w1', cue[i])) - 0.02, t0 = c0 + 0.15 + i * 0.16, y = 90 + i * 196;
    const a = put(root, 'd-0 accent', 200, y, up), b = put(root, 'd-0', 200 + a.offsetWidth, y, rest), c = put(root, 'd-0 accent', 200, y, lo);
    wipe(a, t0, { d: 0.25 }); wipe(b, Math.max(t, t0 + 0.25), { d: 0.35 }); sfx('tick', t0, { g: 0.5 });
    fadeOut(b, fly, 0.25);
    tl.to(a, { x: 960 + xs[i], y: 360 - y, duration: 0.6, ease: 'power3.inOut' }, fly + 0.05); fadeOut(a, fly + 0.35, 0.2);
    tl.fromTo(c, { autoAlpha: 0, x: 0, y: 0 }, { x: 960 + xs[i], y: 360 - y, duration: 0.6, ease: 'power3.inOut', immediateRender: true }, fly + 0.05); tl.to(c, { autoAlpha: 1, duration: 0.2 }, fly + 0.35);
    tl.to(c, { autoAlpha: 0, duration: 0.22 }, w2 + 0.1);
  });
  // 同一种起名法：三行，年份对齐
  const kin = [['yacc', 'Yet Another Compiler-Compiler', '1975'], ['YAML', 'Yet Another Markup Language', '2001'], ['yaca', 'Yet Another Coding Agent', '2026']];
  kin.forEach(([n, full, y], i) => {
    const yy = 170 + i * 190, t = w2 + 0.2 + i * 0.35, a = put(root, 'd-1' + (i === 2 ? ' accent' : ''), 120, yy, n), b = put(root, 'd-3', 560, yy + 46, full), c = put(root, 'd-3 dim', 1650, yy + 46, y);
    [a, b, c].forEach((e, k) => { wipe(e, t + k * 0.08, { d: 0.35 }); fadeOut(e, w3 - 0.35); if (i < 2) tl.to(e, { autoAlpha: 0.45, duration: 0.35 }, w2b + 0.5); }); sfx('tick', t, { g: 0.6 });
  });
  // 一个 exe：零件排好，一起收进去
  const parts = [['Lua 解释器', 0, 0, 380], ['窗口和控件', 1, 0, 380], ['TLS', 2, 0, 380], ['根证书', 3, 0, 380], ['SQLite', 0, 1, 380], ['提示音', 1, 1, 380], ['图文手册', 2, 1, 380], ['解压、查看', 3, 1, 380]];
  const shut = T('w3', '包含') + 1.8;
  parts.forEach(([n, c, r], i) => {
    const e = put(root, 'part', 120 + c * 425, 250 + r * 220, n), t = w3 + 0.05 + i * 0.13; popIn(e, t, { s: 0.85 }); sfx('tick', t, { g: 0.4 });
    tl.to(e, { x: 960 - (120 + c * 425 + 200), y: 430 - (250 + r * 220 + 90), scale: 0.12, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, shut + (i % 4) * 0.03);
  });
  const exe = deskIcon(root, 818, 300, 'yaca', 'yaca.exe', 200); popIn(exe, shut + 0.4, { s: 0.5 }); sfx('thud', shut + 0.45);
  const mb = put(root, 'd-2', 1180, 344, '6.8 MB'); wipe(mb, shut + 0.35, { d: 0.35 });
  // 双击打开，选 DeepSeek，回到对话
  const p = pointer(root, 1500, 860, w4 - 0.5); p.go(w4 + 0.15, 980, 420, 0.6).dbl(w4 + 0.25);
  classAt(exe, 'on', w4 + 0.25, w4 + 1); [exe, mb].forEach((e) => fadeOut(e, w4 + 0.6));
  const pv = footage(root, 'providers', 48, 18), pf = footage(root, 'profile', 80, 262, { size: [880, 329] }), wl = footage(root, 'task', 48, 18, { size: [912, 466] });
  winOpen(pv.el, w4 + 0.55); const t2 = T('w4', '模型'); p.go(t2 + 0.1, 330, 372, 0.6).click(t2 + 0.2);
  tl.fromTo(pf.el, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: 'power3.out', immediateRender: true }, t2 + 0.35);
  const t3 = T('w4', '开箱') + 0.35; winOpen(wl.el, t3); wl.play([[t3, 0], [w5 - 0.4, 1794]]); [pv.el, pf.el].forEach((e) => fadeOut(e, t3 + 0.3, 0.05)); p.off(t2 + 1.2); winClose(wl.el, w5 - 0.4);

  // HTTPS：同一台机器两条路
  const Y = [400, 640], names = ['系统自带的 HTTPS', 'yaca 带的 TLS 和根证书'], col = ['var(--soft)', 'var(--white)'];
  const pcx = put(root, 'node', 120, 290, '<b>2008</b><br>这台机器'), srv = put(root, 'node', 1500, 290, '<b>lua.org</b><br>网站');
  [pcx, srv].forEach((e, i) => { popIn(e, w5 - 0.1 + i * 0.1); fadeOut(e, w6 - 0.4); });
  [0, 1].forEach((i) => {
    const y = Y[i], t = i ? w5 + 0.9 : T('w5b') - 0.75, nm = put(root, 't-body', 480, y - 78, names[i]), full = 1000, ln = h('div', 'line', root); px(ln, 460, y, i ? full : 520, i ? 12 : 8); ln.style.background = col[i];
    popIn(nm, i ? w5 + 0.2 : t - 0.15, { y: 14, s: 1 }); tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: i ? 0.9 : 0.6, ease: 'power2.inOut', immediateRender: true }, t);
    const end = put(root, 'd-3' + (i ? ' accent' : ' tag lite'), i ? 480 : 1000, i ? y + 30 : y - 76, i ? '握手通过，返回 200' : '0x80072F8F<br><span class="t-note">握手失败</span>'); if (!i) popIn(end.querySelector('span'), t + 0.9, { y: 10, s: 1 }); popIn(end, t + (i ? 0.9 : 0.6), { s: 1.15 }); sfx(i ? 'chime' : 'error', t + (i ? 0.9 : 0.6), { g: 0.5 });
    if (i) { const tc = T('w5b', '影响') - 0.05; F((v) => { ln.style.background = v >= tc ? 'var(--accent)' : col[1]; }); }
    [nm, ln, end].forEach((e) => fadeOut(e, w6 - 0.4));
  });
  const nt = put(root, 'tag', 480, 790, '根证书<br><span class="t-note">用来核对“对面真是那个网站”的名单</span>'); popIn(nt, T('w5', '根证书'), { y: 14, s: 1 }); fadeOut(nt, w6 - 0.4);

  // 时间：一把从 2000 到 2027 的尺，证书只在最右边那一小段有效
  const X = (yr) => 140 + (yr - 2000) / 27 * 1640, ay = 640, ax = h('div', 'line', root); px(ax, X(2000), ay, X(2027) - X(2000), 6);
  tl.fromTo(ax, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut', immediateRender: true }, w6 - 0.05); fadeOut(ax, s.end - 0.4);
  for (let y = 2000; y <= 2025; y += 5) { const e = put(root, 't-note', X(y) - 38, ay + 26, y); popIn(e, w6 + 0.1 + (y - 2000) * 0.02, { y: 10, s: 1 }); fadeOut(e, s.end - 0.4); }
  const c6 = T('w6c'), cert = put(root, 'cert', X(2026.6), ay - 110); css(cert, { width: X(2027) - X(2026.6) + 'px', height: '110px' }); const ct = put(root, 't-body', X(2026.6) - 330, ay - 96, '证书有效的一段'); wipe(cert, c6 - 0.1, { dir: 'b', d: 0.3 }); popIn(ct, c6 + 0.1, { y: 14, s: 1 });
  const pin = put(root, 'pin', 0, ay - 300, '<div class="lab"></div><div class="stem"></div>'), lab = pin.querySelector('.lab');
  // 2000 年 1 月 1 日起第 d 天是哪一天（公历推算，不碰系统时间）
  const civil = (d) => { let y = 2000; for (;;) { const n = y % 4 === 0 ? 366 : 365; if (d < n) break; d -= n; y++; } const M = [31, y % 4 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let m = 0; while (d >= M[m]) d -= M[m++]; return [y, m + 1, d + 1]; };
  const fall = T('w6b', '回到') - 0.1, back = T('w6d') + 0.35, now = 2026.97;
  popIn(pin, w6 + 0.2, { s: 1, y: -20 }); sfx('thud', fall + 0.5); sfx('chime', back + 0.6, { g: 0.5 });
  F((t) => {
    const k = t < back ? 1 - ease.io3(clamp((t - fall) / 0.6)) : ease.io3(clamp((t - back) / 0.7)), yr = lerp(2000, now, k), x = X(yr);
    const [yy, mm, dd] = k >= 1 ? [2026, 12, 22] : civil(Math.round((yr - 2000) * 365.25)), v = `${yy} 年 ${mm} 月 ${dd} 日`; if (lab.textContent !== v) lab.textContent = v;
    pin.style.left = x.toFixed(1) + 'px'; lab.style.transform = `translateX(${(-100 * k).toFixed(3)}%) translateX(${(8 * k).toFixed(2)}px)`;
  });
  // 主板电池：电量往下掉，掉光那一刻日期跟着掉回去
  const bat = put(root, 'bat', 140, 110, '<div class="lv"></div>'), blv = bat.querySelector('.lv'), bn = put(root, 't-note', 420, 142, '主板上的纽扣电池，关机时靠它走时'), tb = T('w6b') - 0.05;
  popIn(bat, tb); popIn(bn, tb + 0.1, { y: 10, s: 1 }); tl.fromTo(blv, { scaleX: 1 }, { scaleX: 0.02, duration: Math.max(0.6, fall - tb - 0.35), ease: 'none', immediateRender: true }, tb + 0.3); [bat, bn].forEach((e) => fadeOut(e, c6 + 0.6));
  // 差出来的那一大段
  const gapL = h('div', 'line', root); px(gapL, X(2000) + 8, ay - 34, X(2026.6) - X(2000) - 16, 6); gapL.style.background = 'var(--accent)';
  tl.fromTo(gapL, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'power2.inOut', immediateRender: true }, c6 + 1.5); fadeOut(gapL, back - 0.05); const gl = put(root, 't-body accent', 900, ay - 100, '差 26 年'); popIn(gl, c6 + 1.6, { y: 10, s: 1 }); fadeOut(gl, back - 0.05);
  const bad = put(root, 't-body accent', X(2000) + 36, ay - 96, '还没到生效的日子'); popIn(bad, c6 + 0.5, { y: 14, s: 1 }); fadeOut(bad, back - 0.1);
  [cert, ct, pin].forEach((e) => fadeOut(e, s.end - 0.4));
});
