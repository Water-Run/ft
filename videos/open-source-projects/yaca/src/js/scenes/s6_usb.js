// 06 放进 U 盘：U 盘是主体，从一台机器拔到另一台；密钥的三种存法用真窗口看；插到 2008 上；最后翻到手册里写着的兼容范围
scene('usb', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const u2 = T('u2'), u3 = T('u3'), u4 = T('u4'), u5 = T('u5'), u6 = T('u6'), u7 = T('u7'), u8 = T('u8'), u9 = T('u9'), u9b = T('u9b');
  // U 盘：左边盘身、右边插头，盘身里放得下两个图标；从头到尾都是这一根
  const key = put(root, 'usb flip', 0, 0, '<div class="plug"><i></i><i></i></div><div class="bodyk"></div>'), bk = key.querySelector('.bodyk');
  tl.fromTo(key, { x: 2060, y: 300, scale: 1 }, { x: 460, duration: 0.7, ease: 'power3.out', immediateRender: true }, c0 + 0.2); sfx('whoosh', c0 + 0.2, { g: 0.5 });
  const exe = deskIcon(root, 500, 40, 'yaca', 'yaca.exe', 140), dir = deskIcon(root, 790, 40, 'dir', '__yaca__', 140);
  popIn(exe, u2 - 0.05); popIn(dir, T('u2', '数据') - 0.1); sfx('tick', u2, { g: 0.5 }); sfx('tick', T('u2', '数据'), { g: 0.5 });
  const drop = T('u2', '放进'); [exe, dir].forEach((e, i) => { tl.to(e, { y: 326, duration: 0.45, ease: 'power3.in' }, drop + i * 0.1); sfx('thud', drop + 0.42 + i * 0.1, { g: 0.5 }); });
  const inside = ['配置', '对话', '日志'].map((n, i) => { const e = put(root, 'tag lite', 1120, 300, n); css(e, { left: 1130 + 'px', top: 330 + i * 96 + 'px' }); popIn(e, T('u2b') + 0.15 + i * 0.16, { s: 0.7 }); sfx('tick', T('u2b') + 0.15 + i * 0.16, { g: 0.4 }); fadeOut(e, u3 - 0.35); return e; });

  // 换机器：盘符变了，路径跟着变
  const home = put(root, 'pc', 424, 260, '<b>家里</b>'), site = put(root, 'pc', 1374, 260, '<b>现场</b>');
  [home, site].forEach((e, i) => popIn(e, u3 - 0.1 + i * 0.12, { y: 30, s: 1 }));
  const all = [exe, dir]; all.forEach((e, i) => tl.to(e, { autoAlpha: 0, duration: 0.2 }, u3 - 0.35));
  const f = T('u3', '现场');
  tl.to(key, { x: 56, y: 420, scale: 0.34, duration: 0.55, ease: 'power3.inOut' }, u3 - 0.3);
  // 拔下来，绕过第一台，插到第二台上
  tl.to(key, { x: 20, duration: 0.15, ease: 'power2.in' }, f - 0.55); tl.to(key, { y: 780, duration: 0.25, ease: 'power2.inOut' }, f - 0.4); tl.to(key, { x: 970, duration: 0.5, ease: 'power3.inOut' }, f - 0.2); tl.to(key, { y: 420, duration: 0.25, ease: 'power2.inOut' }, f + 0.25); tl.to(key, { x: 1006, duration: 0.12, ease: 'power2.in' }, f + 0.5); sfx('whoosh', f - 0.35, { g: 0.5 }); sfx('thud', f + 0.6, { g: 0.6 });
  const eD = h('div', 'drv', home, 'E:'), fD = h('div', 'drv', site, 'F:'); popIn(eD, T('u3', 'E'), { s: 0.7 }); tl.to(eD, { autoAlpha: 0.55, duration: 0.3 }, f); popIn(fD, Math.max(T('u3', 'F') - 0.05, f + 0.62), { s: 0.7 });
  const t3b = T('u3b') + 0.45; [[home, 'E:\\日志'], [site, 'F:\\日志']].forEach(([e, p], i) => { const q = h('div', 'where', e, `工作目录 ${p}`); popIn(q, i ? t3b : T('u3', 'E') + 0.35, { y: 12, s: 1 }); if (i) sfx('chime', t3b, { g: 0.5 }); });
  // 同一段对话：在家里开着，到了现场又打开
  [[home, T('u3', 'E') + 0.6], [site, T('u3b', '对话') - 0.05]].forEach(([e, t]) => { const q = h('div', 'mini', e, '<i></i><span>备份为什么失败了</span>'); popIn(q, t, { s: 0.85 }); sfx('pop', t, { g: 0.5 }); });
  [home, site, key].forEach((e) => fadeOut(e, u4 - 0.35));

  // 密钥怎么存：真窗口里三种选法
  const k = footage(root, 'keys', 80, 150, { size: [880, 329] }); winOpen(k.el, u4 - 0.1);
  const pw = T('u4', '密码') - 0.1, pl = T('u5', '明文') - 0.05; k.play([[pw, 0], [pw + 0.05, 421], [pw + 0.6, 1100], [pl, 1200], [pl + 0.05, 1326], [pl + 0.4, 1560]]);
  const p = pointer(root, 1500, 820, u4 + 0.1); p.go(pw - 0.02, 80 + 380 * 2, 150 + 96 * 2, 0.6).click(pw); p.go(pl - 0.02, 80 + 380 * 2 + 12, 150 + 96 * 2 + 8, 0.5).click(pl); p.off(u5 + 2.2);
  k.ring(148, 76, 274, 32, pw + 0.5, pl - 0.1); k.ring(148, 76, 274, 32, pl + 0.4, u6 - 0.4);
  k.ring(148, 112, 690, 30, T('u5b') - 0.05, u6 - 0.4); winClose(k.el, u6 - 0.35);

  // 插上，双击，2008 上的 DeepSeek 连接
  const box = put(root, 'pc big', 960, 210, '<b>2008</b>'); popIn(box, u6 - 0.25, { x: 40 });
  const stick = put(root, 'usb flip', 0, 0, '<div class="plug"><i></i><i></i></div><div class="bodyk"></div>');
  tl.fromTo(stick, { x: -900, y: 360, scale: 0.7, autoAlpha: 1 }, { x: 196, duration: 0.45, ease: 'power3.in', immediateRender: true }, u6 - 0.2); sfx('thud', u6 + 0.25);
  const e2 = deskIcon(root, 1210, 420, 'yaca', 'yaca.exe', 170), dbl = T('u6', '双击') + 0.05; popIn(e2, u6 + 0.35); const p2 = pointer(root, 1700, 860, u6 + 0.3); p2.go(dbl, 1340, 530, 0.4).dbl(dbl + 0.05).off(dbl + 1);
  [box, stick, e2].forEach((e) => fadeOut(e, dbl + 0.75));
  const pv = footage(root, 'providers', 48, 18), pf = footage(root, 'profile', 80, 262, { size: [880, 329] }); winOpen(pv.el, dbl + 0.65); winOpen(pf.el, u7 + 0.35);
  const v0 = T('u7', 'V') - 0.1, v1 = T('u7b') - 0.15, v2 = T('u7b', '立刻') - 0.05; pf.ring(150, 48, 688, 30, v0, v1); pf.ring(766, 149, 80, 22, v2, u8 - 0.45); pv.shade(v0, v1).shade(v2, u8 - 0.45);
  tag(root, 760, 440, 'V4.1 Flash 1214<br><span class="t-note">2026 年 12 月 14 日更新，调用名仍是 deepseek-flash</span>', T('u7', 'V'), u8 - 0.45);
  tag(root, 760, 620, '<span class="mono">api.deepseek.com</span><br><span class="t-note">从这台 2008 连过去，156 毫秒</span>', T('u7b') + 0.45, u8 - 0.45);
  [pv.el, pf.el].forEach((e) => winClose(e, u8 - 0.35));

  // 手册自己写着的兼容范围
  const g = footage(root, 'guide', 48, 18, { size: [912, 466] }); g.play([[0, 11000]]); winOpen(g.el, u8 - 0.1);
  const g1 = T('u8', '兼容') - 0.1, g2 = u9 + 0.7;
  g.ring(262, 146, 372, 21, u8 + 0.5, g2 - 0.2); g.ring(262, 170, 188, 21, g2, u9b - 0.2);
  // 手册里的原话放大
  magnify(root, 'guide', [912, 466], [260, 146, 374, 22], 4, 212, 560, g1, g2 - 0.2, 11000); magnify(root, 'guide', [912, 466], [260, 170, 190, 22], 6, 390, 560, g2, u9b - 0.2, 11000);
  winClose(g.el, u9b - 0.2);
  // 还空着的那一格
  const sys = [['2000', 0], ['XP', 0], ['Vista', 0], ['2008', 1], ['Win7', 0]];
  sys.forEach(([n, ok], i) => { const e = put(root, 'cell' + (ok ? ' on' : ''), 120 + i * 344, 300, `<b>${n}</b>`), t = u9b - 0.05 + i * 0.09; popIn(e, t, { y: 24, s: 1 }); if (!ok) sfx('tick', t, { g: 0.4 }); fadeOut(e, s.end - 0.4); });
  const s2 = put(root, 'usb flip', 0, 0, '<div class="plug"><i></i><i></i></div><div class="bodyk"></div>');
  tl.fromTo(s2, { x: 215, y: 1330, rotation: -90, scale: 0.3, autoAlpha: 1 }, { y: 938, duration: 0.55, ease: 'power3.out', immediateRender: true }, T('u9b', '插') - 0.25); sfx('thud', T('u9b', '插') + 0.25, { g: 0.6 }); fadeOut(s2, s.end - 0.4);
});
