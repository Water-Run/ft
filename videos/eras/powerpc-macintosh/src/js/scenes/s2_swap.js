// 第二章「换心」：1994 年 3 月第一批 Power Macintosh；机器的样子没变，变的是里面；旧程序靠模拟器照常运行。
// 事实只取自 research/FACTS.md（b1–b13）；展板上是真实照片（出处见 research/MATERIALS.md）。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, C, Y0, yearX } from '../world.js';
import { runway, board, plinth, pm6100, pmBox, chip, chip68k, arch, appBlock, imac, tower, group, put, std, rbox, yearTag, dashes, arc, fly } from '../props.js';

scene('swap', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(1994), A = 'assets/real/', X97 = yearX(1997), XI = yearX(1998.35);
  runway(w, { x0: yearX(1992.2), x1: yearX(1999.0), ticks: [1994, 1995, 1996, 1997, 1998] });
  w.shadow([X + 8, 0, -2], 44, 4096);
  const st = w.add(group());            // 三款机器与展板（b10 整体压暗）
  const photo = (src, x, z, ry, html, t, out, align = 'c', hgt = 3.4) => {
    st.add(put(board(A + src, { h: hgt }), x, Y0, z, ry));
    w.label({ at: [x, hgt + 1.1, z], html, cls: 'note', align, v: 'b', dy: -10, t, out });
  };

  // b1–b2 三款机器：只写名字，不写没进事实表的型号
  yearTag(w, 1994, 2.4, { t: T('b1') - 0.3, out: T('b3') - 0.5 });
  yearTag(w, 1994, 2.4, { t: T('b10') - 0.2 });
  const M3 = [[pm6100(), X - 6, 1.66], [pmBox(3.3, 1.4, 4.3), X, 2.2], [pmBox(3.3, 3.6, 4.7), X + 6, 4.4]];
  M3.forEach(([m, x], i) => {
    plinth(st, x, 0, 5.2, 0.8, 6.2);
    m.position.set(x, 0.8, 0);
    st.add(m);
    const k = T('b2') + 0.3 + i * 0.3;
    pop(m, k, { d: 0.6 });
    cue('pop', k, 0.6);
  });
  photo('pm6100_front.jpg', X - 10.4, -4.2, 0.2, '照片 · Power Macintosh 6100 正面', T('b2') + 0.9, T('b5') - 0.3, 'l');
  photo('pm7100_front.jpg', X, -4.8, 0, '照片 · Power Macintosh 7100 正面', T('b2') + 1.2, T('b5') - 0.3);
  w.label({ at: [X, 6.6, 2.2], html: 'Power Macintosh<div class="s">1994 年 3 月 14 日发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('b2') + 1.5, out: T('b3') - 0.3 });

  // b3–b4 三款机器用的都是 PowerPC 601：第一代由三家公司合作完成
  const cpu = chip('601', 2.4);
  cpu.position.set(X, 7.2, 0.8);
  cpu.rotation.x = 1.05;
  st.add(cpu);
  pop(cpu, T('b3', '都是') + 0.4 - 0.1);
  cue('pop', T('b3', '都是') + 0.4 - 0.1, 0.8);
  const link = w.add(group());
  for (const [m, x, top] of M3) dashes(link, [x, top + 0.4, 0.8], [X + (x - X) * 0.18, 5.9, 0.8], 5, C.ppcDeep);
  show3(link, T('b3', '都是') + 0.4 + 0.4, { d: 0.6 });
  hide3(link, T('b5') - 0.5, { d: 0.4 });
  pose(cpu, T('b5') - 0.5, { s: 0.001 }, { d: 0.4, ease: 'in2' });
  photo('ppc601.jpg', X + 10.4, -4.2, -0.2, '照片 · PowerPC 601 处理器', T('b3') - 0.2, T('b5') - 0.3, 'r');
  w.label({ at: [X, 8.5, 0.8], html: 'PowerPC 601', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('b3', '都是') + 0.4 + 0.6, out: T('b5') - 0.4 });
  w.label({ at: [X + 1.3, 7.3, 0.8], html: '苹果 · IBM · 摩托罗拉<div class="s">第一代由三家公司合作完成</div>', cls: 'blue', dx: 150, dy: 10, align: 'l', v: 'm', line: true, t: T('b4') + 0.6, out: T('b5') - 0.4 });

  // b5–b6 样子没有变：上一代 Centris 610 的薄方盒机箱罩下来，尺寸完全相同
  const ghost = w.add(rbox(3.3, 0.86, 4.1, 0.07, std(C.ppc, { transparent: true, opacity: 0.4, roughness: 0.2, depthWrite: false }), X - 6, 1.23, 0));
  pose(ghost, T('b6', 'Centris') - 0.6, { a: 1 }, { d: 0.4, base: { a: 0 } });
  pose(ghost, T('b6', 'Centris') - 0.5, { y: 1.23 }, { d: 1.1, ease: 'out3', base: { y: 6.6 } });
  hide3(ghost, T('b6') + 2.9, { d: 0.5 });
  cue('thud', T('b6', 'Centris') + 0.5, 0.5);
  w.label({ at: [X - 6, 2.3, 1.2], html: 'Centris 610 的薄方盒机箱', align: 'c', v: 'b', dy: -12, t: T('b6', 'Centris') + 0.1, out: T('b7') - 0.3 });

  // b7–b8 变的是里面：主板从机箱里升出来；原有的 68000 程序不能直接运行
  const lb = w.add(group(rbox(2.9, 0.07, 3.4, 0.03, std('#1e5a47', { roughness: 0.55 }), 0, 0, 0), put(chip('601', 1.1), 0.7, 0.04, 0.3)));
  const c68 = chip68k(1.1);
  c68.position.set(-0.7, 0.04, 0.3);
  lb.add(c68);
  lb.position.set(X - 6, 1.0, 0);
  pose(lb, T('b7') + 0.1, { y: 3.9, rx: 0.9 }, { d: 1.2, ease: 'io3', base: { y: 1.0, rx: 0 } });
  hide3(lb, T('b10') + 0.3, { d: 0.6 });
  cue('riser', T('b7') + 0.1, 0.5);
  pose(c68, T('b8', '68000') + 0.2, { y: 1.5 }, { d: 0.9, ease: 'out3' });
  cue('pop', T('b8', '68000') + 0.2, 0.6);
  w.label({ at: [X - 6.7, 4.75, 1.44], html: '68000', cls: 'big', dx: -70, dy: -40, align: 'r', v: 'b', line: true, t: T('b8', '68000') + 0.5, out: T('b10') + 0.1 });
  w.label({ at: [X - 6.7, 4.3, 1.44], html: '不能直接运行', cls: 'hot', dx: -70, dy: 76, align: 'r', v: 'm', line: true, t: T('b8', '不能') + 0.2, out: T('b10') + 0.1 });
  photo('m68000_die.jpg', X - 20.0, 1.2, 0.35, '照片 · 摩托罗拉 68000 芯片', T('b8') - 0.2, T('b10') + 0.2, 'c', 3.2);
  w.label({ at: [X - 11.3, 0.7, 2.0], html: '68000 程序', align: 'l', v: 'm', t: T('b8') + 0.5, out: T('b10') + 0.1 });

  // b9 系统里放了一个模拟器：旧程序在拱下照常运行
  const emu = w.add(group());
  const ar = arch(2.7, C.ppc, 0.17);
  ar.position.set(X - 14.3, Y0, 2.0);
  emu.add(ar);
  for (let i = 0; i < 3; i++) {
    const b = appBlock('#d8cfb8', 0.95);
    b.position.set(X - 15.5 + i * 1.2, Y0, 2.0);
    emu.add(b);
    const k = T('b9', '照常') + i * 0.45;
    pose(b, k, { y: Y0 + 1.1 }, { d: 0.32, ease: 'out2' });
    pose(b, k + 0.32, { y: Y0 }, { d: 0.32, ease: 'in2' });
    cue('pop', k, 0.4);
  }
  show3(emu, T('b9') - 0.1, { d: 0.5 });
  hide3(emu, T('b10') + 0.1, { d: 0.5 });
  cue('chime', T('b9', '模拟器') - 0.1, 0.6);
  w.label({ at: [X - 14.3, 3.0, 2.0], html: '模拟器', cls: 'big blue', align: 'c', v: 'b', dy: -12, gloss: '模拟器', t: T('b9', '模拟器') - 0.1, out: T('b10') + 0.1 });

  // b10 这次换处理器没有带来转机：全场压暗
  pose(st, T('b10') + 0.3, { a: 0.3 }, { d: 0.8 });
  w.label({ at: [X, 9.4, 0], html: '没有带来转机', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('b10') + 1.2, out: T('b11') - 0.3 });

  // b11–b12 1997 年 8 月，微软向苹果投资 1.5 亿美元；条件是 Office 继续支持 Mac，IE 成为默认浏览器
  const ap = w.add(tower(3.6, C.ppc, 3.2));
  ap.position.set(X97 - 2.6, Y0, 0);
  const ms = w.add(tower(7.4, '#7b8794', 3.6));
  ms.position.set(X97 + 2.2, Y0, 0);
  pose(ap, T('b11', '微软') - 0.6, { sy: 1 }, { d: 0.8, ease: 'out3', base: { sy: 0.001 } });
  pose(ms, T('b11', '微软') - 0.3, { sy: 1 }, { d: 1.0, ease: 'out3', base: { sy: 0.001 } });
  const beam = w.add(rbox(1.7, 0.5, 0.9, 0.1, std('#9aa3ad', { roughness: 0.4, metalness: 0.3 }), X97 - 0.3, Y0 + 2.7, 0));
  pose(beam, T('b11', '投资') - 0.2, { sx: 1 }, { d: 0.7, ease: 'out3', base: { sx: 0.001 } });
  cue('thud', T('b11', '微软') - 0.3, 0.6);
  cue('chime', T('b11', '投资') - 0.2, 0.6);
  w.label({ at: [X97 - 2.6, 1.9, 1.65], html: '苹果', cls: 'note', align: 'c', v: 'm', t: T('b11', '微软') + 0.2, out: T('b13') - 0.4 });
  w.label({ at: [X97 + 2.2, 5.4, 1.85], html: '微软', cls: 'note', align: 'c', v: 'm', t: T('b11', '微软') + 0.4, out: T('b13') - 0.4 });
  w.label({ at: [X97 - 0.3, 3.4, 0.5], html: '1.5 亿美元<div class="s">1997 年 8 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -14, t: T('b11', '投资') + 0.3, out: T('b13') - 0.4 });
  // b12 的两个条件：从微软塔里依次伸出两块深蓝色的牌子，旁边的标签写明是哪两条
  [['Office', 6.3, 'Office 继续支持 Mac'], ['IE', 4.6, 'IE 成为默认浏览器']].forEach(([word, y, html]) => {
    const plaque = w.add(rbox(3.0, 1.5, 0.3, 0.1, std('#12305c', { roughness: 0.5 }), X97 + 2.2, y, 0));
    show3(plaque, T('b11', '微软') + 0.75, { d: 0.01 });             // 塔长到位之后才显示：之前藏在塔身里
    pose(plaque, T('b12', word) - 0.2, { x: X97 + 5.5 }, { d: 0.7, ease: 'out3' });
    hide3(plaque, T('b13') - 0.4, { d: 0.4 });
    cue('pop', T('b12', word) - 0.2, 0.6);
    w.label({ at: [X97 + 7.2, y, 0], html, cls: 'blue', align: 'l', v: 'm', t: T('b12', word) + 0.2, out: T('b13') - 0.4 });
  });

  // b13 一年后，转机出现了：跑道尽头的 iMac
  const im = imac('#2b9bb3');
  im.position.set(XI, Y0, 0);
  w.add(im);
  pop(im, T('b13') + 0.2, { d: 0.6 });
  cue('chime', T('b13') + 0.2, 0.7);
  yearTag(w, 1998, 2.4, { t: T('b13') + 0.6 });
  w.label({ at: [XI, 5.6, 0], html: 'iMac', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('b13') + 1.0 });

  // ── 镜头 ──
  cam.track(s.start, { px: X + 6, py: 9, pz: 36, tx: X, ty: 3.4, tz: 0, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [X, 3.4, 0], r0: 36, r1: 31, a0: 0.17, a1: 0, h0: 9, h1: 7.6 }, T('b3') - 0.6 - (s.start + 0.3), { ease: 'io2' });
  cam.to(T('b3') - 0.5, { px: X + 1, py: 9.5, pz: 30, tx: X, ty: 5.2, tz: -1 }, { d: 2.0 });
  cam.hold(T('b3') + 1.6, T('b5') - 0.5 - (T('b3') + 1.6), { da: -0.025 });
  cam.to(T('b5') - 0.4, { px: X - 11, py: 4.2, pz: 13, tx: X - 6, ty: 1.9, tz: 0, fov: 28 }, { d: 2.2 });
  cam.to(T('b7') - 0.4, { px: X - 10, py: 6.5, pz: 15, tx: X - 7.5, ty: 2.9, tz: 1, fov: 28 }, { d: 1.6 });
  cam.to(T('b8') - 0.3, { px: X - 14, py: 7.5, pz: 26, tx: X - 13.2, ty: 2.4, tz: 0, fov: 26 }, { d: 2.2 });
  cam.hold(T('b9') + 2.0, T('b10') - 0.4 - (T('b9') + 2.0), { da: 0.02 });
  cam.to(T('b10') - 0.3, { px: X + 4, py: 10, pz: 34, tx: X + 1, ty: 4.4, tz: 0 }, { d: 2.2 });
  fly(cam, T('b11') - 0.5, { px: X97 - 1, py: 8, pz: 30, tx: X97 + 2, ty: 4.2, tz: 0 }, 2.4);   // 右侧留给两块条件牌与标签
  cam.hold(T('b11') + 2.1, T('b13') - 0.5 - (T('b11') + 2.1), { da: 0.02 });
  cam.to(T('b13') - 0.4, { px: XI - 5, py: 7, pz: 20, tx: XI, ty: 2.4, tz: 0 }, { d: 2.2 });
});
