// 第二章「换心」：1994 年 3 月第一批 Power Macintosh；机器的样子没变，变的是里面；旧程序靠模拟器照常运行；1997 年微软投资；一年后 iMac。
// 事实只取自 research/FACTS.md（b1–b13；b12 两个条件各是谁的承诺见 NYT97 原文）；照片窗里是真实照片（出处见 research/MATERIALS.md）。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, Y0, yearX } from '../world.js';
import { runway, board, pm6100, pmBox, chip, chip68k, arch, appBlock, imac, softBox, nameCard, projScreen, source, group, put, std, rbox, yearTag, dashes, span, arc, fly } from '../props.js';

scene('swap', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(1994), A = 'assets/real/', X97 = yearX(1997), XI = yearX(1998.35);
  const clip = [yearX(1992.2), yearX(1999.0), -7, 7];
  runway(w, { x0: yearX(1992.2), x1: yearX(1999.0), ticks: [1994, 1995, 1996, 1997, 1998] });
  w.shadow([X + 8, 0, -2], 44, 4096);
  const st = w.add(group());            // 三款机器与照片窗（b10 整体压暗）
  const photo = (src, x, z, ry, title, t, out, hgt = 3.4) => {
    const b = put(board(A + src, { h: hgt, title }), x, Y0, z, ry);
    st.add(b);
    pose(b, t - 0.3, { a: 1 }, { d: 0.5, base: { a: 0 } });
    if (out != null) pose(b, out, { a: 0 }, { d: 0.4 });
    return b;
  };

  // b1–b2 三款机器直接站在亮面台上（带倒影）：只写名字，不写没进事实表的型号
  yearTag(w, 1994, 2.4, { t: T('b1') - 0.3, out: T('b3') - 0.5 });
  yearTag(w, 1994, 2.4, { t: T('b10') - 0.2, out: T('b11') - 0.6 });
  const M3 = [[pm6100(), X - 6, 0.86], [pmBox(3.3, 1.4, 4.3), X, 1.4], [pmBox(3.3, 3.6, 4.7), X + 6, 3.6]];
  M3.forEach(([m, x], i) => {
    m.position.set(x, Y0, 0);
    st.add(m);
    reflect(w, m, { clip });
    const k = T('b2') + 0.3 + i * 0.3;
    pop(m, k, { d: 0.6 });
    cue('pop', k, 0.6);
  });
  photo('pm6100_front.jpg', X - 10.8, -4.6, 0.24, 'Power Macintosh 6100', T('b2') + 0.9, T('b5') - 0.3, 3.6);
  photo('pm7100_front.jpg', X, -5.2, 0, 'Power Macintosh 7100', T('b2') + 1.2, T('b5') - 0.3, 4.0);
  w.label({ at: [X, 6.0, 2.2], html: 'Power Macintosh<div class="s">1994 年 3 月 14 日发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('b2') + 1.5, out: T('b3') - 0.3 });

  // b3–b4 三款机器用的都是 PowerPC 601：第一代由三家公司合作完成
  const cpu = chip('601', 2.4);
  cpu.position.set(X, 6.4, 0.8);
  cpu.rotation.x = 1.05;
  st.add(cpu);
  pop(cpu, T('b3', '都是') + 0.3);
  cue('pop', T('b3', '都是') + 0.3, 0.8);
  const link = w.add(group());
  for (const [m, x, top] of M3) dashes(link, [x, Y0 + top + 0.4, 0.8], [X + (x - X) * 0.18, 5.1, 0.8], 5, C.ppcDeep);
  show3(link, T('b3', '都是') + 0.8, { d: 0.6 });
  hide3(link, T('b5') - 0.5, { d: 0.4 });
  pose(cpu, T('b5') - 0.5, { s: 0.001 }, { d: 0.4, ease: 'in2' });
  photo('ppc601.jpg', X + 10.6, -4.4, -0.22, 'PowerPC 601', T('b3') - 0.2, T('b5') - 0.3);
  w.label({ at: [X, 7.7, 0.8], html: 'PowerPC 601', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('b3', '都是') + 0.9, out: T('b5') - 0.4 });
  w.label({ at: [X + 1.3, 6.5, 0.8], html: '苹果 · IBM · 摩托罗拉<div class="s">第一代由三家公司合作完成</div>', cls: 'blue', dx: 150, dy: 10, align: 'l', v: 'm', line: true, t: T('b4') + 0.4, out: T('b5') - 0.4 });

  // b5–b6 样子没有变：上一代 Centris 610 的薄方盒机箱罩下来，尺寸完全相同
  const ghost = w.add(rbox(3.3, 0.86, 4.1, 0.07, std(C.ppc, { transparent: true, opacity: 0.4, roughness: 0.2, depthWrite: false }), X - 6, Y0 + 0.43, 0));
  pose(ghost, T('b6', 'Centris') - 0.6, { a: 1 }, { d: 0.4, base: { a: 0 } });
  pose(ghost, T('b6', 'Centris') - 0.5, { y: Y0 + 0.43 }, { d: 1.1, ease: 'out3', base: { y: 5.8 } });
  hide3(ghost, T('b6') + 2.9, { d: 0.5 });
  cue('thud', T('b6', 'Centris') + 0.5, 0.5);
  w.label({ at: [X - 6, 1.5, 1.2], html: 'Centris 610 的薄方盒机箱', align: 'c', v: 'b', dy: -12, t: T('b6', 'Centris') + 0.1, out: T('b7') - 0.3 });

  // b7–b8 变的是里面：主板从机箱里升出来；原有的 68000 程序不能直接运行
  const lb = w.add(group(rbox(2.9, 0.07, 3.4, 0.03, std('#1e5a47', { roughness: 0.55 }), 0, 0, 0), put(chip('601', 1.1), 0.7, 0.04, 0.3)));
  const c68 = chip68k(1.1);
  c68.position.set(-0.7, 0.04, 0.3);
  lb.add(c68);
  lb.position.set(X - 6, 0.3, 0);
  pose(lb, T('b7') + 0.1, { y: 3.2, rx: 0.9 }, { d: 1.2, ease: 'io3', base: { y: 0.3, rx: 0 } });
  hide3(lb, T('b10') + 0.3, { d: 0.6 });
  cue('riser', T('b7') + 0.1, 0.5);
  pose(c68, T('b8', '68000') + 0.2, { y: 1.5 }, { d: 0.9, ease: 'out3' });
  cue('pop', T('b8', '68000') + 0.2, 0.6);
  w.label({ at: [X - 6.7, 4.05, 1.44], html: '68000', cls: 'big', dx: -70, dy: -40, align: 'r', v: 'b', line: true, t: T('b8', '68000') + 0.5, out: T('b10') + 0.1 });
  w.label({ at: [X - 6.7, 3.6, 1.44], html: '不能直接运行', cls: 'hot', dx: -70, dy: 76, align: 'r', v: 'm', line: true, t: T('b8', '不能') + 0.2, out: T('b10') + 0.1 });
  const ph68 = photo('m68000_die.jpg', X - 20.0, 1.2, 0.35, '摩托罗拉 68000', T('b8') - 0.2, T('b10') + 0.2, 3.2);
  // b8–b9 68000 程序：三块米白的程序砖；b9 系统里放了一个模拟器（水蓝的拱），程序从拱下过去照常运行
  const emu = w.add(group());
  const ar = arch(2.7, C.ppc, 0.17);
  ar.position.set(X - 14.3, Y0, 2.0);
  emu.add(ar);
  const apps = [];
  for (let i = 0; i < 3; i++) {
    const b = appBlock('#d8cfb8', 0.95);
    b.position.set(X - 15.5 + i * 1.2, Y0, 2.0);
    emu.add(b);
    apps.push(b);
    const k = T('b9', '照常') + i * 0.45;
    pose(b, k, { y: Y0 + 1.1 }, { d: 0.32, ease: 'out2' });
    pose(b, k + 0.32, { y: Y0 }, { d: 0.32, ease: 'in2' });
    cue('pop', k, 0.4);
  }
  show3(emu, T('b8') + 0.3, { d: 0.5 });
  pose(ar, T('b9', '模拟器') - 0.3, { s: 1 }, { d: 0.6, ease: 'back', base: { s: 0.001 } });
  hide3(emu, T('b10') + 0.1, { d: 0.5 });
  cue('chime', T('b9', '模拟器') - 0.1, 0.6);
  w.label({ at: [X - 15.5, 0.9, 3.0], html: '68000 程序', cls: 'note', align: 'r', v: 'm', dx: -14, t: T('b8') + 0.5, out: T('b10') + 0.1 });
  w.label({ at: [X - 14.3, 3.0, 2.0], html: '模拟器<div class="s">System 7.1.2 内置</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, gloss: '模拟器', t: T('b9', '模拟器') - 0.1, out: T('b10') + 0.1 });

  // b10 这次换处理器，没有带来转机：1994 年的一切压暗，台面上一道量尺从 1994 走到 1997；量尺上方是那几年的一件实物——System 7.5.5 的更新安装软盘
  const s755 = w.add(put(board(A + 'system755.jpg', { h: 3.8, title: 'System 7.5.5 更新安装盘' }), X + 8.6, Y0, -1.6, -0.2));
  show3(s755, T('b10') + 0.6, { d: 0.5 });
  hide3(s755, T('b11') - 0.6, { d: 0.4 });
  pose(st, T('b10') + 0.3, { a: 0.25 }, { d: 0.8 });
  const sp = span(w, X - 1.5, X97 - 1.5, Y0 + 0.02, 6.1, '#6b7a90');
  pose(sp, T('b10') + 0.5, { sx: 1 }, { d: 1.8, ease: 'io3', base: { sx: 0.001 } });
  cue('riser', T('b10') + 0.5, 0.4);

  // b11–b12 1997 年 8 月：微软一侧的一摞钱搬到苹果一侧（1.5 亿美元）；两个条件是两只软件盒——
  // Office 是微软的承诺，留在微软一侧；IE 是苹果的承诺，搬到苹果一侧。桌牌立在后排，说明都在物件下方
  pose(st, T('b11') - 0.6, { a: 0 }, { d: 0.5 });
  const AX = X97 - 4.0, MX = X97 + 4.0;
  // 后面一块投影幕放 1997 年 8 月 Macworld Boston 的原片：b11 开头是比尔·盖茨的卫星连线，读到「投资」换成「$150 Million Investment」那一页，
  // b12 换成协议条目页（Microsoft Office on Macintosh、Internet Explorer Browser……）
  const pj = projScreen(w, { x: X97, z: -6.2, y: 7.2, sw: 10.4, sh: 7.8 });
  pj.scr.clip(T('b11') - 0.8, A + 'clips/k97_gates', 48, 12);
  pj.scr.clip(T('b11', '投资') - 0.2, A + 'clips/k97_150m', 48, 12);
  pj.scr.clip(T('b12') - 0.2, A + 'clips/k97_terms', 36, 12);
  pose(pj.g, T('b11') - 0.6, { a: 1 }, { d: 0.5, base: { a: 0 } });
  hide3(pj.g, T('b13') - 0.4, { d: 0.4 });
  source(w, '1997 年 8 月 6 日 · Macworld Boston · 发布会影像 · 再分发权利未解决', T('b11') - 0.2, T('b13') - 0.4);
  w.label({ at: [X97 + 5.4, 3.4, -6.2], html: '比尔·盖茨（卫星连线）', cls: 'note', align: 'l', v: 't', dy: 8, t: T('b11') + 0.2, out: T('b11', '投资') - 0.2 });
  // 两边是谁：桌牌立在两侧（苹果在钱的左边，微软在 Office 的右边）
  for (const [txt, x] of [['苹果', AX - 3.4], ['微软', MX + 2.7]]) {
    const nc = nameCard(txt, { w: 2.6, h: 0.9 });
    nc.position.set(x, Y0, 0.6);
    w.add(nc);
    pop(nc, T('b11', txt) - 0.3, { d: 0.45 });
    hide3(nc, T('b13') - 0.4, { d: 0.4 });
  }
  // 一摞钱从微软一侧搬到苹果一侧（大屏上是当年那一页「$150 Million Investment」）
  const cash = w.add(group());
  const note = std('#a9cf9f', { roughness: 0.75 }), band = std('#f3f1e6', { roughness: 0.6 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const bx = group();
    cash.add(bx);
    bx.position.set((i - 1) * 1.25, 0.25 + r * 0.5, (j - 0.5) * 0.7);
    bx.add(rbox(1.15, 0.46, 0.62, 0.05, note, 0, 0, 0));
    bx.add(rbox(0.22, 0.48, 0.64, 0.02, band, 0, 0, 0));
  }
  cash.position.set(MX, Y0, 0.2);
  show3(cash, T('b11', '微软') - 0.2, { d: 0.4 });
  pose(cash, T('b11', '投资') - 0.1, { x: AX }, { d: 1.5, ease: 'io3' });
  reflect(w, cash, { clip, floor: Y0 });
  hide3(cash, T('b13') - 0.4, { d: 0.4 });
  cue('whoosh', T('b11', '投资') - 0.1, 0.5);
  cue('thud', T('b11', '投资') + 1.35, 0.5);
  w.label({ at: [AX - 0.9, 2.3, 0.2], html: '1.5 亿美元', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('b11', '投资') + 1.3, out: T('b13') - 0.4 });
  // 两个条件是两只软件盒：Office 是微软的承诺，留在微软一侧；IE 是苹果的承诺，搬到苹果一侧。说明两行，挂在盒子上方
  [['Office', 'Microsoft Office', '微软承诺<br>继续开发 Mac 版', MX, MX], ['IE', 'Internet Explorer', '苹果承诺<br>设为默认浏览器', MX, AX + 3.3]].forEach(([word, title, who, x0, x1]) => {
    const bx = softBox(title, { w: 2.1, h: 2.8, c0: '#2d4f8a', c1: '#8db3e6' });
    bx.scale.setScalar(0.88);
    bx.position.set(x0, Y0, 0.4);
    w.add(bx);
    reflect(w, bx, { clip, floor: Y0 });
    pop(bx, T('b12', word) - 0.3, { s: 0.88, d: 0.5 });
    if (x1 !== x0) pose(bx, T('b12', word) + 0.15, { x: x1 }, { d: 1.0, ease: 'io3' });
    hide3(bx, T('b13') - 0.4, { d: 0.4 });
    cue('pop', T('b12', word) - 0.3, 0.6);
    w.label({ at: [x1, 2.6, 0.4], html: who, cls: 'note', align: 'c', v: 'b', dy: -10, t: T('b12', word) + (x1 !== x0 ? 1.0 : 0.4), out: T('b13') - 0.4 });
  });

  // b13 一年后，转机出现了：跑道尽头的 iMac
  const im = imac('#2b9bb3');
  im.position.set(XI, Y0, 0);
  w.add(im);
  reflect(w, im, { clip });
  pop(im, T('b13') + 0.2, { d: 0.6 });
  cue('chime', T('b13') + 0.2, 0.7);
  yearTag(w, 1998, 2.4, { t: T('b13') + 0.6 });
  w.label({ at: [XI, 5.6, 0], html: 'iMac', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('b13') + 1.0 });

  // ── 镜头 ──
  cam.track(s.start, { px: X + 6, py: 9, pz: 36, tx: X, ty: 3.0, tz: 0, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [X, 3.0, 0], r0: 36, r1: 31, a0: 0.17, a1: 0, h0: 9, h1: 7.6 }, T('b3') - 0.6 - (s.start + 0.3), { ease: 'io2' });
  cam.to(T('b3') - 0.5, { px: X + 1, py: 9.5, pz: 30, tx: X, ty: 4.6, tz: -1 }, { d: 2.0 });
  cam.hold(T('b3') + 1.6, T('b5') - 0.5 - (T('b3') + 1.6), { da: -0.025 });
  cam.to(T('b5') - 0.4, { px: X - 11, py: 3.8, pz: 13, tx: X - 6, ty: 1.3, tz: 0, fov: 28 }, { d: 2.2 });
  cam.to(T('b7') - 0.4, { px: X - 10, py: 6.0, pz: 15, tx: X - 7.5, ty: 2.3, tz: 1, fov: 28 }, { d: 1.6 });
  cam.to(T('b8') - 0.3, { px: X - 14, py: 7.5, pz: 26, tx: X - 13.2, ty: 2.2, tz: 0, fov: 26 }, { d: 2.2 });
  cam.hold(T('b9') + 2.0, T('b10') - 0.4 - (T('b9') + 2.0), { da: 0.02 });
  cam.to(T('b10') - 0.3, { px: X + 6, py: 11, pz: 36, tx: X + 6, ty: 3.6, tz: 0 }, { d: 2.4 });
  fly(cam, T('b11') - 0.5, { px: X97, py: 6.6, pz: 28, tx: X97, ty: 4.2, tz: -1.6 }, 2.4);
  cam.hold(T('b11') + 2.1, T('b13') - 0.5 - (T('b11') + 2.1), { da: 0.02 });
  cam.to(T('b13') - 0.4, { px: XI - 5, py: 7, pz: 20, tx: XI, ty: 2.4, tz: 0 }, { d: 2.2 });
});
