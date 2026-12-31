// 华硕 K0X → 它有多慢 → 在上面配环境 → C 与 Lua 的分工 → 自绘与标志 → 指令集、启动时间与内存
scene('stack', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const Z = { z: 1.6, x: 683, y: 370 }, B = { z: 2, x: 683, y: 370 }, SRC = '录像：Windows Server 2008，同一个 yaca.exe';
  const a = s.start - 0.05, b = T('c160', '不用') - 0.1, c = T('c162') - 0.1, d = T('c170') - 0.1, e = T('c171') - 0.1, f = T('c173') - 0.15, g = T('c174') - 0.1, k = T('c176', '启动') - 0.55;
  // 平板的底片屏幕保持熄灭：这一段没有在平板上录像，不拿别的机器的录像贴进去
  shot(a, { plate: 'tablet', from: 'wide', cut: 0.01, cam: [[a, { k: 1.12, x: 960, y: 520 }, 1.8]] });
  const ph = still(root, 'media/photo/k0x.jpg', b, c + 0.3, [[b, [700, 480, 1.4]], [b, [690, 470, 1.55], 1.8]], { name: '平板照片' }); plaque(root, 60, 896, 'VivoTab Smart ME400C（K0X）　图：Jim.henderson，CC0', b + 0.2, c, { cls: 'src' });
  plaque(root, 60, 40, 'ASUS K0X', T('c160', '华硕') - 0.1, b, { cls: 'big' }); plaque(root, 60, 40, 'Windows 8 平板，2012 年', T('c161') - 0.05, c, { cls: 'big' });
  const row = (id, w, end) => [T(id, w) - 0.1, end];
  luaPage(root, c, e + 0.3, { gap: [T('c166') - 0.1, d], tab: 'k0x.lua', size: 60, top: 130, lines: [[c + 0.05, 'local k0x = {'], [c + 0.1, '  os   = "Windows 8",       -- 2012 年'], [c + 0.2, '  cpu  = "Atom Z2760",      -- 顺序执行', { hot: [T('c163') - 0.1, T('c164') - 0.1] }], [T('c164') - 0.1, '  ram  = "2 GB LPDDR2",', { hot: row('c164', undefined, T('c165') - 0.1) }], [T('c165') - 0.1, '  disk = "64 GB eMMC",', { hot: row('c165', undefined, T('c166') - 0.1) }], [d, '  max  = "Windows 10 1607", -- 门槛是 1809', { hot: [d, e + 1] }], [d + 0.1, '}']] });
  // 性能：平板与两枚说明牌；GPU 是按 GFLOPS 成比例的两根条
  { const p0 = T('c166') - 0.1, p1 = T('c168') - 0.1; plaque(root, 60, 40, 'Atom Z2760，2012 年', p0 + 0.6, p1, { cls: 'big' }); plaque(root, 60, 150, '单核的对手：千禧年的奔腾 III', T('c167', '千') - 0.1, p1, { cls: 'big' });
    const q = sheet(root, p1, d + 0.3), bar = (y, v, col, t0, name, num) => { const r = h('div', '', q), n = css(h('div', 'mono', q, name), { position: 'absolute', left: '80px', top: y - 88 + 'px', fontSize: '48px', lineHeight: '68px', fontWeight: 700, color: '#161922', whiteSpace: 'nowrap' }), m2 = css(h('div', 'mono', q, num), { position: 'absolute', left: '80px', top: y + 128 + 'px', fontSize: '42px', lineHeight: '58px', color: '#4e5363', whiteSpace: 'nowrap' }); css(r, { position: 'absolute', left: '80px', top: y + 'px', width: 1760 * v / 12.8 + 'px', height: '114px', background: col, transformOrigin: '0 0' }); r.dataset.name = '算力条'; F((t) => { r.style.transform = `scaleX(${io(clamp((t - t0) / 1.8)).toFixed(4)})`; n.style.opacity = m2.style.opacity = clamp((t - t0) / 0.3).toFixed(3); }); };
    bar(210, 8.5, '#19319a', T('c168') + 0.1, '这台平板　PowerVR SGX545', '8.5 GFLOPS'); bar(600, 12.8, '#4e5363', T('c168', 'S') - 0.2, 'iPhone 4s　PowerVR SGX543 双核', '12.8 GFLOPS'); plaque(root, 1340, 330, '三分之二', T('c169', '三分') - 0.1, d, { cls: 'big' }); }
  shot(c, { blank: true });
  shot(T('c166') - 0.1, { plate: 'tablet_side', from: 'wide', cut: 0.01, cam: [[T('c166') - 0.1, { k: 1.1, x: 930, y: 540 }, 1.8]] });
  shot(e, { plate: 'tablet_side', from: 'wide', cut: 0.01, cam: [[e, { k: 1.16, x: 900, y: 560 }, 1.8]] });
  plaque(root, 60, 40, 'Coding Agent：Windows 10 1809 以上', T('c171', 'Coding') - 0.1, f, { cls: 'big' }); plaque(root, 60, 160, '这台平板：最高 1607', T('c171', '无缘') - 0.1, f, { cls: 'big' });
  const p = sheet(root, f, g + 0.2); logo(p, 704, 214, 512, [[f, 'welcome']]); sfx('chime', f + 0.2, { g: 0.6 });
  shot(g, { plate: 'tablet_side', from: { k: 1.16, x: 900, y: 560 }, cut: 0.01, cam: [[g, 'wide', 1.9], [T('c175', '连不上') + 0.3, { k: 2.3, x: 1690, y: 660 }, 1.6]] }); plaque(root, 60, 40, 'Windows 8，2012 年', T('c175') - 0.05, T('c175', '连不上') + 0.4, { cls: 'big' });
  // 过程用 2008 的录像示意，画面上写明
  const O = (n, x = 0) => msOf('desk-open', n, 0, x), H = (n, x = 0) => msOf('https', n, 0, x), m = T('c177') - 0.1, n = T('c178') - 0.1, q = T('c181') - 0.15, dbl = T('c176', '启动') + 0.1;
  shot(k, { reel: 'desk-open', from: { z: 1.26, x: 683, y: 384 }, play: [[k, O('open') - 900], [dbl, O('open')], [m, O('open') + (m - dbl) * 1000]] }); sfx('tick', dbl - 0.14, { g: 0.8 }); sfx('tick', dbl, { g: 0.8 });
  shot(m, { reel: 'https', from: { z: 2, x: 640, y: 330 }, pointer: false, play: [[m, H('code') + 1600], [m + 1.6, H('confirm') + 200], [n, H('confirm') + 4200]] }); ring(root, m + 3.2, n, [790, 354, 830, 376]);
  shot(n, { reel: 'month', from: Z, pointer: false, play: [[n, 6500], [T('c179'), 24500], [q, 33900]] }); plaque(root, 60, 896, SRC, k + 0.2, q, { cls: 'src' });
  // C 与 Lua
  const u = T('c184') - 0.15; const sh = sheet(root, q, T('c182') + 0.1); logo(sh, 704, 214, 512, [[q - 2, 'about']]);
  luaPage(root, T('c182') - 0.1, u + 0.3, { tab: 'layers.lua', size: 46, top: 120, lines: [[T('c182') - 0.05, 'C = {        -- 贴着系统'], ...['窗口', '网络', '进程'].map((x) => [T('c182', x) - 0.1, `  "${x}",`, { hot: [T('c182', x) - 0.1, T('c183') - 0.1] }]), [T('c182', '进程') + 0.4, '}'], [T('c183') - 0.05, 'Lua = {      -- 往上'], ...['界面逻辑', '对话', 'Agent 循环'].map((x) => [T('c183', x.slice(0, 2)) - 0.1, `  "${x}",`, { hot: [T('c183', x.slice(0, 2)) - 0.1, u + 1] }]), [T('c183', 'Agent') + 0.6, '}']] });
  // 系统控件与自绘
  const v = T('c186') - 0.15, w = T('c188') - 0.15, MO = msOf('modes', 'open');
  shot(u, { reel: 'modes', from: Z, cut: 0.01, pointer: false, play: [[u, MO + 200], [v, MO + 1800]] });
  ring(root, T('c184', '窗口') - 0.1, T('c185') - 0.15, [203, 70, 1163, 92], { cls: 'b' }); ring(root, T('c184', '菜单') - 0.1, T('c185') - 0.15, [212, 95, 666, 115], { cls: 'b' }); ring(root, T('c184', '编辑') - 0.1, T('c185') - 0.15, [238, 540, 1128, 594], { cls: 'b', text: '系统控件', at: 't' });
  ring(root, T('c185', '按钮') - 0.1, v, [1030, 594, 1131, 627]); ring(root, T('c185', '标签') - 0.1, v, [244, 119, 376, 152]); ring(root, T('c185', '图标') - 0.1, v, [1112, 122, 1144, 152], { text: 'GDI 自绘', at: 'b' });
  shot(v, { reel: 'modes', from: Z, pointer: false, play: [[v, MO + 1800], [w, MO + 1800 + 1200]], cam: [[v + 0.1, { z: 4, x: 683, y: 291 }, 1.2]] }); { const z = T('c187', '标签') - 0.2; ring(root, T('c187') - 0.1, z, [648, 256, 718, 326], { text: '只刷新这一块', at: 'r' }); shot(z, { reel: 'tour', from: Z, pointer: false, cut: 0.2, play: [[z, msOf('tour', 'tab about') - 500], [w, msOf('tour', 'tab about') - 500 + (w - z) * 1000]] }); }
  // 指令集与位数
  const x = T('c190') - 0.15; const pp = still(root, 'media/photo/ppro.jpg', w, x + 0.3, [[w, [700, 450, 1.38]], [w, [820, 480, 1.7], 1.9]], { name: 'Pentium Pro' });
  plaque(root, 60, 40, '指令集下限：i686', T('c188', 'i') - 0.1, x, { cls: 'big' }); plaque(root, 620, 40, 'Pentium Pro，1995 年', T('c188', '1995') - 0.1, x, { cls: 'big' }); plaque(root, 60, 160, '32 位程序', T('c189') - 0.05, x, { cls: 'big' }); plaque(root, 380, 160, '32 位、64 位 Windows 通用', T('c189', '64') - 0.6, x, { cls: 'big' }); plaque(root, 60, 896, '图：Capitalistcakes，CC0', w + 0.2, x, { cls: 'src' });
  const hit = T('c190', '再次') + 0.35, end = s.end; shot(x, { reel: 'desk-open', from: Z, cut: 0.01, play: [[x, O('open') - 600], [hit, O('open')], [end + 0.2, O('open') + (end + 0.2 - hit) * 1000]] }); sfx('tick', hit - 0.14, { g: 0.8 }); sfx('tick', hit, { g: 0.8 });
  plaque(root, 60, 40, '再次打开到可输入：不到 0.2 秒', T('c190', '零点二') - 0.2, end, { cls: 'big' }); plaque(root, 60, 160, '空闲内存：约 15 MB', T('c191') - 0.05, end, { cls: 'big' });
});
