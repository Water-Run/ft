// 结尾：仓库地址 → 把 yaca.exe 拖进回收站 → 挽留的对话框没等说完就关了 → 标志与全名
scene('outro', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const f1 = T('f1'), f2 = T('f2'), f3 = T('f3'), f4 = T('f4');
  const exe = deskIcon(root, 180, 300, 'yaca', 'yaca.exe', 200); popIn(exe, s.start + 0.15); F((t) => exe.mark.pose({ a: Math.max(0, t - s.start) * 26, look: -0.78, lid: blinkAt(t, f1 + 2.6), wink: 0 }));
  const url = put(root, 'd-2 addr', 560, 290, 'github.com/Water-Run/yaca'), lic = put(root, 'd-3 dim', 560, 470, 'GPL-3.0'), free = ['使用', '修改', '再分发'].map((n, i) => put(root, 'tag lite', 860 + i * 210, 470, n));
  wipe(url, f1 + 0.1, { d: 0.6 }); const g0 = T('f1', 'G P') - 0.1; wipe(lic, g0, { d: 0.35 }); free.forEach((e, i) => { popIn(e, g0 + 0.5 + i * 0.3, { s: 0.7 }); sfx('tick', g0 + 0.5 + i * 0.3, { g: 0.4 }); });
  [url, lic, ...free].forEach((e) => fadeOut(e, f2 - 0.2));
  const bin = put(root, 'dicon', 1440, 300, '<div class="pic" style="width:200px;height:200px"><svg viewBox="0 0 104 104" width="200" height="200"><path d="M24 30h56l-6 64H30z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M16 26h72M42 26V14h20v12M42 44l2 36M62 44l-2 36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg></div><div class="nm">回收站</div>'); css(bin, { width: '284px' });
  popIn(bin, f2 + 0.05);
  const p = pointer(root, 900, 860, f2), del = T('f2', '删掉'); p.go(del, 320, 420, 0.7);
  tl.fromTo(exe, { x: 0, y: 0, scale: 1 }, { x: 1260, y: 0, duration: 0.9, ease: 'power2.inOut', immediateRender: false }, del + 0.1); p.go(del + 1.0, 1580, 420, 0.9); tl.to(exe, { scale: 0.1, y: 40, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, del + 1.0); sfx('thud', del + 1.15);
  // 这个对话框是画的：它没机会把话说完
  const why = f3 + 0.1, bye = Tend('f3') + 0.4, dlg = put(root, 'dlg', 560, 300, '<div class="bar_">卸载向导</div><div class="q">能不能告诉我们，<br><span>为什么要离</span></div><div class="btn">再想想</div>'); winOpen(dlg, why); popIn(dlg.querySelector('.btn'), T('f3', '也没') - 0.1, { s: 0.8 }); popIn(dlg.querySelector('span'), why + 0.9, { y: 0, s: 1 }); p.go(bye, 1300, 338, 1.1).click(bye + 0.05).off(f4 - 0.4); winClose(dlg, bye + 0.15);
  fadeOut(bin, f4 - 0.35);
  const lg = put(root, '', 330, 210), m = logoMark(lg, 480); popIn(lg, f4 - 0.1, { s: 0.7 }); sfx('chime', f4, { g: 0.6 });
  F((t) => { const k = clamp((t - f4) / 1.6); m.pose({ a: 360 * ease.io3(k) + 34 * Math.max(0, t - f4 - 1.2), look: -0.78 + 0.5 * Math.sin((t - f4) * 0.8), lid: blinkAt(t, f4 + 2.1), wink: blinkAt(t, f4 + 2.45) }); });
  const nm = put(root, 'd-0', 900, 290, 'yaca'), full = put(root, 'd-3 dim', 910, 550, 'Yet Another Coding Agent'); wipe(nm, f4 + 0.05, { d: 0.35 }); wipe(full, T('f4', 'Yet') - 0.05, { d: 0.6 });
  const home = put(root, 'd-3 addr', 910, 690, 'github.com/Water-Run/yaca'); wipe(home, T('fT') - 0.45, { d: 0.5 });
  [lg, nm, full, home].forEach((e) => fadeOut(e, s.end - 0.3));
});
