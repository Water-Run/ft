// 一句结论：PHP 不去浏览器；它在服务器上把 HTML 算出来，发给浏览器。那几行代码一直都在服务器上。
scene('end', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);

  // 左：浏览器；右：服务器
  txt(world, 't-n c-mist', '浏览器', 120, 196);
  const B = browser(world, 120, 250, 580, 550, 64);
  B.url.textContent = 'example.com/index'; classAt(B.ext, 'on', 0);
  const page = shopPage(B.page, 36, 30, DATA.requests[0], 0.625, 0.75);
  blk(world, 'bg-deep', 900, 250, 900, 550);
  txt(world, 'lab c-paper', '服务器', 940, 276);
  const ov = svg('svg', { class: 'abs', width: 1920, height: 968, viewBox: '0 0 1920 968' }, world);   // 画在服务器底板之上：两条路都要看得见

  const mk = (x, label, cls, fs, tx, ty) => {
    const e = h('div', 'abs', world); px(e, x, 390, 360, 250); e.dataset.name = label;
    blk(e, cls, 0, 0, 360, 250);
    const t = txt(e, 'c-ink', label, tx, ty); t.style.font = `900 ${fs}px/1 "Inter"`; t.style.letterSpacing = '-.03em';
    return e;
  };
  const phpB = mk(940, 'PHP', 'bg-php', 130, 54, 62), htmlB = mk(1400, 'HTML', 'bg-paper', 104, 36, 75);

  // 两条路：PHP 去不了浏览器（虚线 + 叉）；HTML 从服务器发到浏览器（实线）
  const dash = svg('path', { d: 'M928 515 H716', fill: 'none', stroke: C.php, 'stroke-width': 6, 'stroke-dasharray': '14 12' }, ov);
  const cross = h('div', 'abs', world); px(cross, 794, 487, 56, 56); cross.dataset.name = '叉';
  [45, -45].forEach((r) => { const b = blk(cross, 'bg-paper', 0, 23, 56, 10); b.style.transform = `rotate(${r}deg)`; });
  const arrow = svg('path', { d: 'M1312 515 H1382', fill: 'none', stroke: C.paper, 'stroke-width': 6 }, ov);
  const arrowH = svg('path', { d: 'M1372,501 L1392,515 L1372,529 Z', fill: C.paper }, ov);
  const lane = svg('path', { d: 'M1580 648 V720 H722', fill: 'none', stroke: C.paper, 'stroke-width': 6 }, ov);
  const laneH = svg('path', { d: 'M734,704 L714,720 L734,736 Z', fill: C.paper }, ov);
  const hc = h('div', 'abs chip', world, 'HTML'); px(hc, 1500, 692, 150, 56);
  hc.style.lineHeight = '56px'; hc.style.textAlign = 'center'; hc.style.padding = '0';

  const t1 = Q(T('c1', 'PHP')), tNo = Q(T('c1', '不在')), t2 = Q(T('c2')), tH = Q(T('c2', 'HTML'));
  slam(phpB, t1, { from: 1.3, d: 0.45 }); sfx('thud', t1);
  draw(dash, tNo, 0.45, { dash: '14 12' }); sfx('tick', tNo, { g: 0.6, p: -0.2 });
  slam(cross, tNo + 0.35, { from: 1.7, d: 0.3 }); sfx('blip', tNo + 0.35, { g: 0.8, p: -0.2 });
  draw(arrow, t2 + 0.1, 0.4); vanish(arrowH, 0); to(arrowH, t2 + 0.4, { autoAlpha: 1, duration: 0.15, ease: 'power1.out' });   // 箭头尖随线尾淡入，不在一帧里蹦出
  slam(htmlB, tH, { from: 1.3, d: 0.45 }); sfx('thud', tH, { g: 0.8, p: 0.3 });
  draw(lane, tH + 0.2, 0.5); vanish(laneH, 0); to(laneH, tH + 0.6, { autoAlpha: 1, duration: 0.15, ease: 'power1.out' });
  vanish(hc, 0); to(hc, tH + 0.2, { autoAlpha: 1, duration: 0.1, ease: 'power1.out' });
  to(hc, tH + 0.35, { x: -880, duration: 0.9, ease: soft }); sfx('whoosh', tH + 0.35, { g: 0.4, p: -0.3 });   // 梯形速度，滑到浏览器右缘就淡出：0.7 秒 power2.inOut 时峰值 4300px/s，标签叠影相距 18px
  to(hc, tH + 0.9, { autoAlpha: 0, duration: 0.25, ease: 'power1.in' });        // 滑进浏览器的同时淡出，不在一帧里消失
  wipe(page, tH + 1.0, { dir: 't', d: 0.5 }); sfx('chime', tH + 1.1, { g: 0.6, p: -0.4 });

  // 那几行代码，一直都在：PHP 块再亮一下
  const tC = Q(T('c2', '那几行代码'));
  fromTo(phpB, tC, { scale: 1 }, { keyframes: [{ scale: 1.08, duration: 0.18, ease: 'power2.out' }, { scale: 1, duration: 0.35, ease: 'power2.inOut' }], transformOrigin: '50% 50%', immediateRender: false });
  sfx('pop', tC, { g: 0.7, p: 0.3 });

  // 停留：朝右极慢横移
  const hold = s.end - s.start - 0.2, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
