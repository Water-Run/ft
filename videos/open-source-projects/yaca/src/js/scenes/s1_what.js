// 介绍 yaca：标志与名字 → 版本下限 → 一个 exe → 自带 TLS → C + Lua → 一圈功能 → 有意不做的
scene('what', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const a = s.start - 0.2, b = T('c015') - 0.1, c = T('c016') - 0.15, d = T('c018') - 0.2;
  shot(a, { blank: true, cut: 0.4 });
  // 新对话页的标志，走程序里的欢迎动作
  const p = sheet(root, a, b + 0.35); logo(p, 750, 96, 420, [[a + 0.3, 'welcome']]); const nm = css(h('div', 'name', p, 'yaca'), { top: '546px', fontSize: '140px', lineHeight: '160px' }); F((t) => { nm.style.opacity = io(clamp((t - T('c014', '卡') + 0.35) / 0.3)).toFixed(3); }); const full = css(h('div', 'name', p, 'Yet Another Coding Agent'), { top: '722px', fontSize: '76px', lineHeight: '100px', color: '#4e5363' });
  const y = T('c014', 'Yet') - 0.1; F((t) => { const k = io(clamp((t - y) / 0.5)); full.style.clipPath = `inset(-20% ${(50 - 50 * k).toFixed(2)}% -30% ${(50 - 50 * k).toFixed(2)}%)`; }); sfx('chime', a + 0.5, { g: 0.6 });
  luaPage(root, b, c + 0.3, { tab: 'names.lua', size: 46, top: 300, lines: [[b + 0.1, 'yacc = "Yet Another Compiler-Compiler"  -- 1975'], [b + 0.9, 'YAML = "Yet Another Markup Language"    -- 2001'], [b + 1.7, 'yaca = "Yet Another Coding Agent"       -- 2026', { hot: [b + 2.2, c + 1] }]] });
  const nt = [['5.0', 'Windows 2000'], ['5.1', 'Windows XP'], ['6.0', 'Windows Vista, Server 2008'], ['6.1', 'Windows 7'], ['6.2', 'Windows 8']], low = T('c017', 'Windows') - 0.2;
  luaPage(root, c, d + 0.3, { tab: 'windows.lua', size: 52, top: 190, lines: [[c + 0.05, 'local nt = {'], ...nt.map(([v, n], i) => [c + 0.2 + i * 0.15, `  [${v}] = "${n}",`, i ? {} : { hot: [low, d + 1] }]), [c + 1.0, '}'], [low, 'yaca.min = nt[5.0]  -- 设计下限']] });
  // 一个 exe：资源管理器与它的属性
  const e = T('c019') - 0.2, SZ = msOf('desk-size', 'item y'), SIZE_ROW = [946, 258, 1008, 278];
  shot(d, { reel: 'desk-size', from: 'one', cut: 0.01, play: [[d, msOf('desk-size', 'listed')], [d + 0.9, SZ + 200], [e, SZ + 2000]], cam: [[d + 0.2, { z: 2, x: 720, y: 330 }, 1.4]] });
  ring(root, T('c018', '七点二') - 0.1, e, SIZE_ROW, { text: '7,180,800 字节，合 7.2 MB', at: 'b' });
  // 双击打开
  const f = T('c020') - 0.1, op = msOf('desk-open', 'open'), dbl = T('c019', '双击') + 0.15;
  shot(e, { reel: 'desk-open', from: { z: 1.26, x: 683, y: 384 }, play: [[e, op - 500], [dbl, op], [f, op + (f - dbl) * 1000]], cam: [[dbl + 0.6, 'win', 1.6]] }); sfx('tick', dbl - 0.14, { g: 0.8 }); sfx('tick', dbl, { g: 0.8 });
  // 自带的 TLS：同一台机器、同一个网址
  const g = T('c021') - 0.1, k = T('c022') - 0.2, m = T('c023') - 0.2, H = (n, i = 0, x = 0) => msOf('https', n, i, x);
  shot(f, { reel: 'https', from: 'win', play: [[f, H('code')], [f + 3.2, H('code') + 2500], [g, H('code') + 2700]], cam: [[f + 0.3, { z: 2, x: 640, y: 300 }, 1.4]] });
  ring(root, T('c020', 'TLS') - 0.1, g, [298, 442, 756, 458]);
  shot(g + 0.4, { blank: true }); const sy = T('c021', '系统') - 0.2; luaPage(root, g, k + 0.1, { tab: 'tls.lua', size: 48, top: 190, lines: [[g + 0.1, 'local schannel = {  -- 系统组件最高支持到'], [sy, '  ["Windows XP"]    = "TLS 1.0",', { hot: [sy, k] }], [sy + 0.35, '  ["Windows Vista"] = "TLS 1.0",', { hot: [sy + 0.35, k] }], [sy + 0.6, '}'], [sy + 1.1, 'yaca.tls = "Mbed TLS 3.6.7"  -- 程序自带'], [sy + 1.4, 'yaca.ca  = "Mozilla CA"']] });
  plaque(root, 60, 880, '微软文档：Schannel 协议支持', g + 0.2, k, { cls: 'src' });
  shot(k, { reel: 'https', from: { z: 2, x: 640, y: 300 }, play: [[k, H('click run', 0, -100)], [k + 0.8, H('click run') + 1500], [m, H('click run') + 5200]] });
  // 标志与 C + Lua
  const n = T('c026') - 0.2, q = sheet(root, m, n + 0.2); logo(q, 230, 214, 512, [[m, 'about']]);
  const cl = css(h('div', '', q, 'C + Lua'), { position: 'absolute', left: '900px', top: '330px', fontSize: '150px', lineHeight: '180px', color: '#161922', fontFamily: 'Mono', fontWeight: 700, whiteSpace: 'nowrap' }), li = css(h('div', 'mono', q, 'LuaInstaller → yaca.exe'), { position: 'absolute', left: '906px', top: '560px', fontSize: '52px', lineHeight: '76px', color: '#19319a', fontWeight: 700, whiteSpace: 'nowrap' });
  const u = T('c024', 'C') - 0.1, v = T('c025', 'Lua') - 0.1; F((t) => { for (const [x, w] of [[cl, u], [li, v]]) { const r = io(clamp((t - w) / 0.35)); x.style.opacity = r.toFixed(3); x.style.transform = `translateX(${((1 - r) * 40).toFixed(2)}px)`; } }); sfx('key', u, { g: 0.8 }); sfx('key', v, { g: 0.8 });
  // 简洁：打开就是这一扇窗
  const w = T('c029') - 0.1; shot(n, { reel: 'modes', from: 'win', cut: 0.01, pointer: false, play: [[n, msOf('modes', 'open')], [w, msOf('modes', 'open') + 2000]], cam: [[T('c027') - 0.35, 'wide', 1.9]] });
  { const v0 = T('c028') - 0.1, U = (n) => msOf('tour', n); shot(v0, { reel: 'tour', from: { z: 2, x: 640, y: 300 }, pointer: false, play: [[v0, U('menus') + 300], [w, U('menu6') + 500]] }); for (let i = 0; i < 6; i++) sfx('tick', v0 + 0.3 + i * (w - v0 - 0.4) / 6, { g: 0.35 }); }
  // 一圈功能，每样只看一眼
  const x1 = T('c029', '带行号') - 0.2, x2 = T('c030') - 0.1, x3 = T('c030', '不用') - 0.1, x4 = T('c031') - 0.1, x5 = T('c032') - 0.1, x6 = T('c033') - 0.1, x7 = T('c035') - 0.1, x8 = T('c036') - 0.1, Z = { z: 1.6, x: 683, y: 370 };
  shot(w, { reel: 'markdown', from: Z, play: [[w, 1500], [x1, 1500 + (x1 - w) * 1600]] });
  shot(x1, { reel: 'viewer', from: Z, play: [[x1, 1500], [x2, 1500 + (x2 - x1) * 1500]] });
  shot(x2, { reel: 'zipa', from: Z, play: [[x2, msOf('zipa', 'go encoding')], [x3, msOf('zipa', 'choose encoding') + 1500]] });
  shot(x3, { reel: 'git', from: Z, play: [[x3, msOf('git', 'row2')], [x4, msOf('git', 'row2') + (x4 - x3) * 1000]] });
  shot(x4, { reel: 'btw', from: Z, play: [[x4, msOf('btw', 'side')], [x5, msOf('btw', 'answered') + 600]] });
  shot(x5, { reel: 'settings', from: Z, play: [[x5, msOf('settings', 'sounds_title')], [x6, msOf('settings', 'sounds_title') + 1700]] }); ['chime', 'tick', 'pop', 'blip'].forEach((z, i) => { const v = x5 + 0.7 + i * 0.55; sfx(z, v, { g: 0.6 }); ring(root, v - 0.05, i < 3 ? v + 0.45 : x6 - 0.1, [[230, 290, 512, 467], [548, 290, 816, 467], [852, 290, 1130, 467], [230, 487, 1130, 567]][i], { sfx: false }); });
  shot(x6, { reel: 'guide', from: Z, play: [[x6, msOf('guide', 'f1') - 300], [x7, msOf('guide', 'f1') + (x7 - x6) * 1300]] }); sfx('key', T('c033', 'F1'), { g: 1 });
  shot(x7, { reel: 'desk-size', from: { z: 2, x: 720, y: 330 }, play: [[x7, SZ + 2000]] }); ring(root, x7 + 0.5, x8, SIZE_ROW);
  [w, x1, x2, x3].forEach((z) => sfx('tick', z + 0.05, { g: 0.5 })); sfx('tick', x2 + 0.9, { g: 0.6 }); sfx('pop', x4 + 0.15, { g: 0.5 });
  // 通用智能体；运维为主
  const y1 = T('c038') - 0.1, y2 = T('c040') - 0.2, end = s.end;
  shot(x8, { reel: 'btw', from: Z, play: [[x8, msOf('btw', 'side closed') + 200], [y1, msOf('btw', 'done')]], pointer: false });
  shot(y1, { plate: 'desk_side', reel: 'task', from: 'wide', pointer: false, play: [[y1, 6000], [y2, 12000]], cam: [[y1, { k: 1.2, x: 800, y: 480 }, 1.9]] });
  luaPage(root, y1 + 0.5, y2 + 0.1, { cls: 'win', box: [300, 640, 1320, 270], size: 42, top: 60, lines: [[y1 + 0.7, 'old_pc.sshd = "running"  -- 交给 yaca', { d: 1.6, hot: [T('c038', '打'), T('c039') - 0.15] }], [T('c039') - 0.1, 'ssh("old_pc")            -- 现代机器上的 Agent', { d: 0.7, hot: [T('c039') + 0.8, y2 + 1] }]] });
  shot(y2, { blank: true });
  luaPage(root, y2, end + 0.2, { tab: 'yaca.lua', size: 52, top: 290, lines: [[y2 + 0.1, '-- 有意不做'], [T('c040', '子代理') - 0.1, 'subagents = nil', { hot: [T('c040', '子代理') + 0.2, T('c040', '沙盒') - 0.2] }], [T('c040', '沙盒') - 0.2, 'sandbox   = nil', { hot: [T('c040', '沙盒') - 0.1, end + 1] }]] });
});
