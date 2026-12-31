// 开场：一墙的标志 → 技术栈与系统要求 → 老旧的 Windows → 给老设备打通 SSH 有多绕
scene('open', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const t = (id, w, d) => T(id, w, d);
  logoWall(root, -1, t('c003') + 0.35, [0.3, 3.4], [t('c002') + 0.3, t('c002', '开源') - 0.1]); sfx('whoosh', 0.4, { g: 0.4 });
  // 技术栈：写成一张 Lua 表。只列查过仓库语言统计的六家
  const a = t('c003'), rows = [['Gemini CLI', 'TypeScript'], ['Qwen Code', 'TypeScript'], ['Cline', 'TypeScript'], ['MiMo Code', 'TypeScript'], ['OpenCode', 'Rust + TypeScript'], ['Codex', 'Rust']];
  luaPage(root, a - 0.05, t('c004') + 0.3, { tab: 'stack.lua', size: 50, top: 150, lines: [[a, 'local stack = {'], ...rows.map(([n, v], i) => [a + 0.18 + i * 0.16, `  ["${n}"]${' '.repeat(11 - n.length)}= "${v}",`]), [a + 1.2, '}'], [a + 1.35, '-- GitHub 仓库语言统计，2026 年 12 月']] });
  // 系统要求：两家文档原页
  const b = t('c004'), c = t('c004', '1809') + 0.9, cl = still(root, 'media/web/claude.png', b, c, [[b, [1180, 800, 1.1]], [b + 0.3, [1180, 800, 1.55], 1.3]], { name: 'Claude Code 文档' });
  mark(root, cl, t('c004', '1809') - 0.6, c, [844, 768, 1520, 832]);
  const cx = still(root, 'media/web/codex.png', c, t('c005') + 0.4, [[c, [1276, 640, 1.05]], [c + 0.1, [1276, 700, 1.2], 1.2]], { name: 'Codex 文档' }); mark(root, cx, c + 0.5, t('c005') + 0.1, [500, 740, 2040, 852]);
  // 老旧的 Windows：地铁通道里的一块蓝屏；国内各版本占比
  const d = t('c005'), e = t('c006'), sz = still(root, 'media/photo/suzhou.jpg', d, e + 0.4, [[d, [1920, 980, 0.52]], [d + 0.2, [2560, 1080, 0.98], 1.9]], { name: '苏州地铁' }); plaque(root, 60, 896, '苏州地铁，2026 年 6 月　图：4084470 0.smil，CC BY 4.0', d + 0.3, e, { cls: 'src' });
  const f = t('c007'), sc = still(root, 'media/web/statcounter.png', e, f + 0.4, [[e, [1280, 520, 0.76]], [e + 0.2, [1280, 420, 1.12], 1.4]], { name: 'StatCounter' });
  mark(root, sc, t('c006', 'Win7') - 0.1, f, [905, 305, 1262, 466]); mark(root, sc, t('c006', 'XP') - 0.5, f, [1294, 305, 1654, 466]); plaque(root, 60, 896, 'StatCounter：中国，桌面 Windows 各版本占比，2026 年 11 月', e + 0.4, f, { cls: 'src' });
  // 被遗忘的角落：这台机器在桌上，屏幕亮着
  shot(-2, { blank: true, cut: 0 });
  shot(f - 0.1, { plate: 'desk_side', reel: 'desk-console', from: 'wide', play: [[f, 0]], cam: [[f - 0.1, { k: 1.14, x: 860, y: 500 }, 1.9]], cut: 0.01, pointer: false });
  // SSH：Windows 自带的 OpenSSH 也从 1809 起
  const g = t('c008', '居然') - 0.2, k = t('c010'), ss = still(root, 'media/web/ssh.png', g, k + 0.3, [[g, [1280, 640, 1.0]], [g + 0.2, [1270, 640, 1.38], 1.4], [t('c009') - 0.5, [1270, 1000, 1.38], 1.2]], { name: '微软 OpenSSH 文档' });
  mark(root, ss, t('c008', 'SSH') - 0.4, t('c009') - 0.6, [596, 762, 1964, 838]); mark(root, ss, t('c009') + 0.5, k, [632, 1018, 1914, 1124]);
  // 一手拍屏、一手敲命令
  const m = t('c011'), ver = msOf('desk-console', 'cmd1'), dt = msOf('desk-console', 'cmd2');
  shot(k - 0.05, { plate: 'desk', reel: 'desk-console', from: 'wide', cut: 0.01, pointer: false, play: [[k, 0], [m, ver], [m + 2.2, ver + 2200]], cam: [[m - 0.4, { z: 1.7, x: 640, y: 320 }, 1.8]] });
  const p = t('c012') - 0.2, q = t('c013') - 0.1, snap = t('c012', '拍屏') + 0.25;
  shot(p, { plate: 'phone', reel: 'desk-console', from: { k: 1.3, x: 1150, y: 540 }, cut: 0.4, pointer: false, play: [[p, ver + 2200], [q, dt]], cam: [[p, { k: 1.42, x: 1230, y: 560 }, 1.8]], phone: [200, 84, 330], snap }); sfx('tick', snap, { g: 1 });
  const y = t('c013', '还是') - 1.0; shot(q, { plate: 'desk', reel: 'desk-console', from: { z: 1, x: 683, y: 420 }, cut: 0.35, pointer: false, play: [[q, dt], [y, dt], [y + 1.9, dt + 1900], [s.end + 1, dt + 2300]], cam: [[y - 0.6, { z: 2, x: 560, y: 320 }, 1.2]] }); ring(root, y + 1.75, s.end - 0.1, [208, 248, 318, 266]); for (let i = 0; i < 7; i++) sfx('key', y + i * 0.13, { g: 0.4 });
});
