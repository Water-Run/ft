// 02 在 2008 上干活：主体是 2008 上录下来的那扇窗口。版本号 → 拖目录 → 提问 → 读日志 → 答复 → 三万行 → 四种权限模式
scene('task', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  // t1：ver 的回显，真机的版本号
  const ver = footage(root, 'vers', 48, 18, { size: [912, 464] });
  winOpen(ver.el, c0 + 0.1); ver.play([[c0 + 0.5, 0], [c0 + 1.4, 1400]]);
  ver.ring(32, 207, 236, 21, T('t1', 'Windows'), T('t1b') + 1.1); ver.ring(200, 207, 26, 21, T('t1b') + 1.2, T('t2') - 0.5);
  tag(root, 640, 420, '内核版本 6.0<br><span class="t-note">和 Windows Vista 相同</span>', T('t1b') + 0.45, T('t2') - 0.45);
  winClose(ver.el, T('t2') - 0.35);

  // t2–t3：桌面上的目录拖到 yaca.exe 上
  const log = deskIcon(root, 330, 330, 'txt', 'backup.log', 150), dir = deskIcon(root, 330, 330, 'dir', 'YacaSample', 150), exe = deskIcon(root, 1330, 330, 'yaca', 'yaca.exe', 150);
  const src = put(root, 'd-3 mono', 640, 330, 'orders.zip'), nope = put(root, 'd-3 accent', 1060, 326, '没有备份成功'); wipe(src, T('t2', '备份') - 0.1, { d: 0.35 }); popIn(nope, T('t2', '失败') - 0.05, { s: 1.1 }); sfx('error', T('t2', '失败'), { g: 0.4 });
  popIn(log, T('t2', '只') - 0.05); [src, nope].forEach((e) => fadeOut(e, T('t3') - 0.35));
  const t3 = T('t3', '拖');
  tl.to(log, { scale: 0.35, y: 20, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, T('t3') - 0.15); popIn(dir, T('t3') - 0.05); popIn(exe, T('t3') + 0.15);
  const p = pointer(root, 960, 820, T('t3')); p.go(t3 - 0.05, 470, 430, 0.7);
  const drag = 1000, tg = t3 + 0.1;
  tl.fromTo(dir, { x: 0 }, { x: drag, duration: 1.1, ease: 'power2.inOut', immediateRender: false }, tg); p.go(tg + 1.1, 470 + drag, 430, 1.1);
  tl.to(dir.querySelector('.nm'), { autoAlpha: 0, duration: 0.15 }, tg); tl.to(dir.querySelector('.pic'), { scale: 0.6, duration: 0.3 }, tg);
  classAt(exe, 'on', tg + 0.8, T('t3b') + 0.6); p.off(tg + 1.4);
  tl.to(dir, { scale: 0.3, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, tg + 1.15);
  fadeOut(exe, T('t3b') + 0.05);

  // t3b–t6b：窗口打开，标题下面就是刚才拖进来的目录
  const w = footage(root, 'task', 48, 18, { size: [912, 466] }), t4 = T('t4'), tr = T('t5', '读'), rep = Tend('t6b') + 0.35;
  winOpen(w.el, T('t3b') - 0.05);
  w.ring(20, 113, 102, 23, T('t3b', '目录'), t4 - 0.1);
  w.play([[T('t3b'), 0], [t4 + 0.15, 1794], [t4 + 1.95, 3300], [t4 + 2.45, 3447], [t4 + 2.5, 3869], [tr, 4524], [tr + 0.25, 5000], [rep, 5390], [rep + 3.4, 9111], [rep + 3.9, 10600]]);
  const q = pointer(root, 1500, 560, t4 + 1.5); q.go(t4 + 2.3, 1706, 840, 0.7).click(t4 + 2.4).off(t4 + 3.0);
  w.ring(98, 190, 122, 20, tr + 0.75, T('t6') - 0.3);
  // 第二行、第三行放大三倍，念到哪行放哪行
  w.ring(98, 250, 462, 20, T('t6') - 0.05, T('t6b') - 0.15);
  [[250, T('t6', '访') - 0.05, T('t6b') - 0.15], [269, T('t6b') + 0.25, rep - 0.1]].forEach(([y, a, b]) => magnify(root, 'task', [912, 466], [98, y, 470, 20], 3, 204, 628, a, b, 5200));
  w.ring(98, 269, 462, 20, T('t6b') + 0.1, rep - 0.1);

  // t7–t7b：三行，换成三万行
  w.ring(58, 173, 188, 20, T('t7', '三') - 0.1, T('t7b') - 0.2);
  const big = footage(root, 'big', 48, 18), t7 = T('t7b');
  winOpen(big.el, t7 - 0.15); big.play([[t7 + 0.1, 0], [T('t8') - 0.5, 2600]]);
  tag(root, 1180, 640, '30,000 行<br><span class="t-note">1.4 MB 的服务器日志</span>', t7 + 0.5, T('t8') - 0.45);
  winClose(w.el, t7 + 0.1); winClose(big.el, T('t8') - 0.35);

  // t8–t12：输入框下面的四个字母，切一次，下面五项跟着变
  const bar = footage(root, 'modes', 74, 130, { crop: [14, 326, 886, 116] }), t8 = T('t8');
  winOpen(bar.el, t8 - 0.05);
  const M = [['t9', 'Std', 160], ['t10', 'Readonly', 0], ['t11', 'Yolo', 0], ['t12', 'User', 0]], keys = [[0, 0]];
  [['t10', 'Readonly', 450], ['t11', 'Yolo', 1340], ['t12', 'User', 2210]].forEach(([c, w0, ms]) => { const t = T(c) - 0.02; keys.push([t, ms < 460 ? 0 : keys[keys.length - 1][1]], [t + 0.02, ms + 250]); });
  bar.play(keys);
  bar.ring(74, 389, 184, 29, T('t8', '四') - 0.1, T('t9') + 1.2);
  const names = ['读取', '写入', '命令和 Lua', '工作目录之外', '删除'];
  const rule = { t9: ['ok', 'ai', 'ai', 'ai', 'ask'], t10: ['ok', 'no', 'no', 'no', 'no'], t11: ['ok', 'ok', 'ok', 'ok', 'ok'], t12: ['me', 'me', 'me', 'me', 'me'] };
  const word = { ok: '允许', ai: '模型判断', ask: '每次问你', no: '不允许', me: '你来定' };
  names.forEach((n, i) => {
    const x = 74 + i * 361, cell = put(root, 'perm', x, 480, `<div class="k">${n}</div><div class="v">—</div>`), v = cell.querySelector('.v');
    popIn(cell, t8 + 0.35 + i * 0.12, { y: 24, s: 1 });
    let last = null;
    F((t) => { let r = ''; for (const c in rule) if (t >= T(c) + 0.12 + i * 0.07) r = rule[c][i]; if (r !== last) { v.className = 'v ' + r; v.textContent = word[r] || '—'; last = r; } });
    // 说到风险时，只留「删除」亮着
    if (i < 4) { const a = T('t11b') - 0.05, b = T('t12') - 0.15; F((t) => { cell.style.filter = `opacity(${(1 - 0.7 * clamp((t - a) / 0.3) * (1 - clamp((t - b) / 0.25))).toFixed(3)})`; }); }
    fadeOut(cell, s.end - 0.5);
  });
  for (const c in rule) sfx('tick', T(c), { g: 0.8 });
  const warn = h('div', 'ring', root); warn.dataset.name = '圈线'; px(warn, 74 + 4 * 361 - 10, 468, 360, 290); tl.fromTo(warn, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, immediateRender: true }, T('t11b')); fadeOut(warn, T('t12') - 0.1);
  winClose(bar.el, s.end - 0.5);
});
