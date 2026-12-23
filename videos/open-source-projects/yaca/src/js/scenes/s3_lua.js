// 03 不和 CMD 搏斗：先在 2008 的 CMD 里真做一遍「数每天失败几次」，十二行报错；再在 yaca 的 Lua 页里做同一件事
scene('lua', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const l4 = T('l4'), l4b = T('l4b'), l5 = T('l5'), l6 = T('l6'), l7 = T('l7'), l8 = T('l8');
  const cmd = footage(root, 'cmd', 48, 18);
  winOpen(cmd.el, c0 + 0.1);
  cmd.play([[c0 + 0.6, 500], [c0 + 2.3, 2400], [l4 - 0.1, 2900], [l4 + 0.1, 2918], [l4 + 0.9, 3600], [l4 + 1.6, 4900], [l4 + 2.4, 5367], [l4 + 2.9, 7900]]);
  // 三代命令行：贴在回显右边的空处
  const g7 = tag(root, 1120, 400, 'Windows 7<br><span class="t-note">PowerShell 2.0，2009 年</span>', T('l2'), l4 - 0.3, { dx: 30 });
  const gx = tag(root, 1120, 560, 'Windows XP<br><span class="t-note">通常只剩 CMD</span>', T('l2b'), l4 - 0.2, { dx: 30 });
  popIn(g7.querySelector('.t-note'), T('l2', '停') - 0.05, { y: 10, s: 1 }); popIn(gx.querySelector('.t-note'), T('l2b', '没') - 0.4, { y: 10, s: 1 });
  const gc = tag(root, 1120, 720, 'CMD<br><span class="t-note">1987 年随 OS/2 发布</span>', T('l3') + 0.1, l4 - 0.1, { dx: 30 });
  popIn(gc.querySelector('.t-note'), T('l3', '四十') - 0.05, { y: 10, s: 1 }); cmd.ring(28, 178, 220, 17, T('l1', '命令') - 0.1, T('l2') - 0.15);
  cmd.ring(28, 377, 62, 14, T('l3', 'C') - 0.05, l4 - 0.15);
  cmd.ring(28, 190, 520, 168, l4 + 2.65, l4b - 0.05);

  // Lua 页：先看到解释器自己的版本，再下移到脚本
  const lua = footage(root, 'lua', 48, 18, { size: [912, 640], crop: [0, 0, 912, 464] });
  winOpen(lua.el, l4b); winClose(cmd.el, l4b + 0.35);
  lua.ring(26, 129, 178, 23, T('l4b', '完整'), l5 - 0.25);
  lua.pan(l5 - 0.2, 176, 0.8);
  lua.play([[l5, 0], [l5 + 0.2, 405], [Tend('l5') - 0.1, 4600], [l8, 4633], [l8 + 1.6, 4640], [l8 + 2.05, 4900], [l8 + 3.25, 5397], [l8 + 3.7, 7900]]);

  // 库：同一页换一段脚本，SQLite、CSV、注册表、服务、事件日志
  const lib = footage(root, 'libs', 48, 18, { size: [912, 640], crop: [0, 176, 912, 464] });
  winOpen(lib.el, l6 - 0.12); lib.play([[l6, 200], [l6 + 1.2, 1217], [l6 + 1.8, 1500], [l6 + 2.1, 1790], [l6 + 2.1, 2200]]);   // 1794–2168 毫秒里滚动条还没画完，跳过
  // 念到哪个库就圈哪几行：SQLite 建库建表，CSV 读进来，最后求和
  const csv = T('l6', 'CSV') - 0.05, sum = T('l6', 'JSON') + 0.35;
  lib.ring(96, 438, 430, 28, T('l6', 'SQL'), csv); lib.ring(96, 469, 430, 40, csv + 0.1, sum); lib.ring(96, 513, 430, 14, sum + 0.1, l7 - 0.08);
  lib.ring(96, 375, 430, 60, l7, l8 - 0.25); lib.ring(560, 286, 314, 67, T('l7', '事件') - 0.1, l8 - 0.25);
  lib.ring(560, 356, 314, 17, sum + 0.1, l7 - 0.08);
  winClose(lib.el, l8 - 0.2);

  // 运行：系统的确认框是真的
  const box = footage(root, 'lua_box', 480, 330, { size: [480, 226] }), p = pointer(root, 1240, 760, l8 + 0.5);
  p.go(l8 + 1.4, 48 + 391 * 2, 18 + (336 - 176) * 2, 0.8).click(l8 + 1.5);
  winOpen(box.el, l8 + 1.65); p.go(l8 + 3.05, 480 + 328 * 2, 330 + 196 * 2, 0.7).click(l8 + 3.15).off(l8 + 3.7); winClose(box.el, l8 + 3.3);
  lua.ring(560, 286, 136, 152, l8 + 3.8, s.end - 0.5);
  // 输出里的八天，长成八根柱子；数在 2008 上已经数完了
  const cnt = put(root, 'cnt', 1470, 250, '<div class="d-3">12 次</div><div class="t-note">分布在 8 天里</div>'), b0 = T('l8b') + 0.25; popIn(cnt, T('l8b') - 0.2, { s: 1, y: 30 }); fadeOut(cnt, s.end - 0.45);
  [1, 2, 1, 3, 1, 1, 2, 1].forEach((n, i) => { const b = h('div', 'cb', cnt); css(b, { left: 28 + i * 40 + 'px', height: n * 72 + 'px' }); b.dataset.name = '柱'; tl.fromTo(b, { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: 'power3.out', immediateRender: true }, b0 + i * 0.24); sfx('tick', b0 + i * 0.24, { g: 0.35 }); });
  winClose(lua.el, s.end - 0.4);
});
