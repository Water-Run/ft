// Lua：内置 5.5 解释器 → 老系统剩下的 PowerShell 1.0 与 CMD → 直接写 Lua → 模型写段脚本在本机数数
scene('lua', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const Z = { z: 1.6, x: 683, y: 370 }, L_ = (n, x = 0) => msOf('lua', n, 0, x);
  const a = s.start - 0.05, b = T('c042') - 0.15, c = T('c043') - 0.15, d = T('c045') - 0.15, e = T('c047') - 0.15, f = T('c051') - 0.15, end = s.end;
  const p = sheet(root, a, b + 0.3, { d: 0.01 }); logo(p, 704, 214, 512, [[a - 3, 'about']]);
  shot(a, { blank: true });
  shot(b, { reel: 'lua', from: { z: 2, x: 600, y: 300 }, cut: 0.01, pointer: false, play: [[b, L_('yes') + 4000]], cam: [[T('c042', '五点五') + 0.5, { z: 2, x: 730, y: 350 }, 1.0]] });
  ring(root, T('c042', 'Lua') - 0.1, c, [228, 197, 410, 223], { sfx: 'tick' });
  // 系统自带的脚本环境
  const ps = msOf('desk-console', 'cmd3');
  shot(c, { reel: 'desk-console', from: { z: 2, x: 600, y: 320 }, pointer: false, play: [[c, ps + 1500], [c + 0.9, ps + 5600], [d, ps + 6200]] });
  ring(root, T('c043', '一点零') - 0.2, d, [203, 312, 450, 362], { text: 'Windows PowerShell 1.0', at: 'b' }); plaque(root, 860, 700, 'Windows XP：通常没有 PowerShell', T('c044', '通常') - 0.1, d, { cls: 'big' });
  // CMD：数一个数都费劲
  const go = msOf('cmd', 'cmd4'), er = msOf('cmd', 'cmd5');
  shot(d, { reel: 'cmd', from: Z, pointer: false, play: [[d, go - 400], [d + 1.2, go + 500], [T('c046') + 0.3, er - 200], [e, er + 2200]], cam: [[d + 0.3, { z: 2, x: 690, y: 420 }, 1.2]] });
  ring(root, d + 2.0, T('c046') + 0.2, [234, 383, 560, 562]); ring(root, T('c046') + 0.4, e, [234, 580, 372, 598]);
  // 换成 Lua
  const w0 = e, w1 = T('c048') - 0.1, w2 = T('c049') - 0.1, w3 = T('c050') - 0.1, line = (n, m = n) => [298, 427 + 15.4 * (n - 1), 756, 443 + 15.4 * (m - 1)];
  shot(e, { reel: 'lua', from: { z: 2, x: 640, y: 380 }, pointer: false, play: [[e, L_('code')], [w1, L_('code') + 4800], [w1 + 0.1, L_('yes') + 3000]], cam: [[w2 - 0.2, { z: 2, x: 760, y: 380 }, 0.8]] });
  for (let i = 0; i < 9; i++) sfx('key', w0 + 0.3 + i * 0.22, { g: 0.35 });
  ring(root, T('c048', 'SQL') - 0.15, T('c048', 'CSV') - 0.1, line(6, 7)); ring(root, T('c048', 'CSV') - 0.05, w2, line(8));
  [['win.reg', '注册表', w2 + 0.1], ['win.services', '服务', T('c049', '服务') - 0.05], ['win.events', '事件日志', T('c049', '事件') - 0.05]].forEach(([fn, nm, t0], i) => plaque(root, 1040, 658 + i * 102, `<span class="mono">${fn}</span>　${nm}`, t0, w3 + 0.2, { cls: 'big' }));
  ring(root, w2 + 0.1, T('c049', '服务') - 0.05, [790, 356, 1118, 388]); ring(root, T('c049', '服务'), T('c049', '事件') - 0.1, [790, 389, 892, 405]); ring(root, T('c049', '事件') - 0.05, w3 + 0.2, [790, 408, 908, 424]);
  plaque(root, 60, 40, '27 个扩展库随程序内置', w3, f, {});
  // 模型写 Lua，在本机跑完，只拿结果
  const g = T('c052') - 0.15, k = T('c053') - 0.15, M = (n, i = 0, x = 0) => msOf('month', n, i, x);
  shot(f, { reel: 'month', from: Z, play: [[f, M('typed') - 1100], [g, M('typed') + 1400]] });
  ring(root, f + 1.5, g, [240, 545, 1126, 588]);
  shot(g, { reel: 'month', from: Z, pointer: false, play: [[g, M('approval') - 300], [g + 1.2, M('approval') + 900], [k, 25200]], cam: [[g + 0.1, { z: 2, x: 683, y: 420 }, 1.0]] });
  shot(k, { reel: 'month', from: { z: 2, x: 683, y: 420 }, cut: 0.01, pointer: false, play: [[k, 25400], [k + 0.9, 32500], [end + 0.3, 33200]] }); ring(root, k + 1.0, end + 0.2, [240, 273, 452, 300], { text: '共 12 次', at: 'r' });
});
