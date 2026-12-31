// 结尾：仓库与许可 → 标志与全名
scene('outro', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const a = s.start - 0.05, b = T('c205') - 0.15, page = sheet(root, a, s.end + 1); shot(a + 0.4, { blank: true });
  const line = (txt, top, size, col, t0, t1, mono) => { const e = css(h('div', 'name' + (mono ? ' mono' : ''), page, txt), { top: top + 'px', fontSize: size + 'px', lineHeight: size * 1.35 + 'px', color: col, fontWeight: mono ? 700 : 500 }); F((t) => { const k = io(clamp((t - t0) / 0.4)) * (1 - clamp((t - t1) / 0.25)); e.style.opacity = k.toFixed(3); }); return e; };
  { const u = line('github.com/Water-Run/yaca', 300, 92, '#19319a', a + 0.3, b, true), g0 = a + 0.3, n = 25, left = (1920 - n * 92 * 0.6) / 2; F((t) => { const k = Math.min(n, Math.floor((t - g0) / 0.07) + 1); u.style.clipPath = k >= n ? 'none' : `inset(0 ${(1920 - left - k * 92 * 0.6).toFixed(1)}px 0 0)`; }); for (let i = 0; i < 8; i++) sfx('key', g0 + i * 0.21, { g: 0.4 }); }
  line('GPL-3.0', 480, 120, '#161922', T('c204', 'G P') - 0.1, b);
  const m = h('div', '', page); css(m, { position: 'absolute', inset: 0 }); F((t) => { m.style.opacity = io(clamp((t - b) / 0.35)).toFixed(3); }); logo(m, 750, 96, 420, [[b, 'welcome']]); sfx('chime', b + 0.1, { g: 0.6 });
  line('yaca', 546, 140, '#161922', T('c205', '呀') - 0.1, 1e9); const words = ['Yet', 'Another', 'Coding', 'Agent'], full = line(words.map((w) => `<span>${w}</span>`).join(' '), 722, 88, '#161922', b, 1e9); words.forEach((w, i) => { const e = full.children[i], t0 = T('c205', w) - 0.08; F((t) => { e.style.opacity = io(clamp((t - t0) / 0.25)).toFixed(3); }); }); // 读到哪个词，哪个词出来
});
