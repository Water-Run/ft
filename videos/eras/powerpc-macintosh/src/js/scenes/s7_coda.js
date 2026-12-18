// 第七章「尾声」：2020 年 6 月第三次换处理器；回到 3 GHz 的问题；十二年里的机器与处理器；三次换处理器用的是同一个办法。
// 事实只取自 research/FACTS.md（g1–g10）；展板上是真实照片与苹果新闻稿图片（出处与权利见 research/MATERIALS.md）。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, slab, board, chip, pillar, ceiling, arch, appBlock, notebook, macpro, pm6100, imac, g4, g5, glow, group, put, std, rbox, dashes, yearTag, source, fly, disc } from '../props.js';

scene('coda', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const ZR = -40, A = 'assets/real/', XM = yearX(2006.6), X20 = yearX(2020.45), XA = X20 - 4.8, XP = 117, XN = 122.5, GZ = ZR + 16, AZ = ZR + 23, C0 = T('g1') - 0.3;
  runway(w, { x0: yearX(2005.6), x1: yearX(2021.6), z: ZR, ticks: [2006, 2010, 2015, 2020] });
  w.shadow([112, 0, ZR + 8], 62, 4096);
  const clip = [yearX(2005.6), yearX(2021.6), ZR - 7, ZR + 7];
  const photo = (src, x, z, ry, title, t, out, hgt = 3.4) => {
    const b = w.add(put(board(A + src, { h: hgt, title }), x, Y0, z, ry));
    show3(b, t - 0.3, { d: 0.5 });
    if (out != null) hide3(b, out, { d: 0.4 });
  };

  // g1 2020 年 6 月：镜头沿跑道从 2006 年飞到 2020 年
  const mp = macpro();
  mp.position.set(XM, Y0, ZR + 1.5);
  w.add(mp);
  reflect(w, mp, { clip });
  const mb = notebook('mbp');
  mb.position.set(yearX(2008.6), Y0, ZR + 2.5);
  w.add(mb);
  reflect(w, mb, { clip });
  yearTag(w, 2006, 3.6, { t: C0, out: T('g1') + 2.6 });
  // 2020 年的 Mac mini：一块方形的铝盒，前面一颗小指示灯（示意）
  const mac = w.add(group(rbox(2.0, 0.36, 2.0, 0.26, std('#d9dbde', { metalness: 0.55, roughness: 0.4 }), 0, 0.18, 0), rbox(1.9, 0.02, 1.9, 0.01, std('#1b1d21', { roughness: 0.6 }), 0, 0.005, 0)));
  mac.add(disc(0.025, std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.9 }), 0.78, 0.12, 1.001));
  mac.position.set(X20, Y0, ZR + 1.5);
  reflect(w, mac, { clip });
  pop(mac, T('g1') - 1.2, { d: 0.6 });
  cue('chime', T('g1') - 1.2, 0.6);
  yearTag(w, 2020, 3.6, { t: T('g1') + 2.8 });
  w.label({ at: [X20, 0.6, ZR + 1.5], html: '2020 年 6 月<div class="s">Mac 转向苹果自研芯片</div>', cls: 'big blue', align: 'c', v: 'b', dy: -30, t: T('g1') + 0.35, out: T('g2') - 0.3 });

  // g2 这一次，处理器由苹果自己设计
  const m1 = chip('m1', 2.4);
  m1.position.set(X20, 4.8, ZR + 1.5);
  m1.rotation.x = 1.05;
  w.add(m1);
  pop(m1, T('g2') + 0.1);
  hide3(m1, T('g3') - 0.4, { d: 0.4 });
  cue('pop', T('g2') + 0.1, 0.8);
  photo('apple_silicon_xcode.jpg', X20 - 5.0, ZR - 0.5, 0.25, '苹果新闻稿图片 · 2020 年 6 月 22 日', T('g2') - 0.1, T('g3') - 0.5);
  source(w, '苹果新闻稿图片 · 2020 年 6 月 22 日 · 再分发权利未解决', T('g2') - 0.1, T('g3') - 0.5);
  photo('macmini_m1.jpg', X20 + 3.0, ZR - 2.2, -0.18, 'Mac mini（M1）', T('g1') + 0.4, T('g2') - 0.1, 3.2);
  photo('m1.jpg', X20 + 5.0, ZR - 0.5, -0.25, 'Apple M1（示意图）', T('g2') + 0.2, T('g3') - 0.5);
  w.label({ at: [X20, 6.4, ZR + 1.5], html: 'Apple 芯片', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('g2', '自己') - 0.1, out: T('g3') - 0.4 });

  // g3 旧的英特尔程序，由 Rosetta 2 继续翻译
  const ros = w.add(group());
  const ar = arch(4.0, C.ppc, 0.2);
  ar.position.set(XA, Y0, ZR + 3.5);
  ros.add(ar);
  for (let i = 0; i < 3; i++) {
    const b0 = appBlock('#b9c0c9', 1.0);
    b0.position.set(XA - 5.0 + i * 1.5, Y0, ZR + 4.4);
    ros.add(b0);
    const b1 = appBlock('#2b2f36', 1.0);
    b1.position.set(XA, Y0, ZR + 4.4);
    ros.add(b1);
    const k = T('g3', 'Rosetta') + 0.2 + i * 0.4;
    pose(b0, k, { x: XA, s: 0.001 }, { d: 0.5, ease: 'in2' });
    pose(b1, k + 0.45, { x: XA + 1.6 + i * 1.5 }, { d: 0.5, ease: 'out3', base: { s: 0.001 } });
    cue('pop', k + 0.45, 0.4);
  }
  show3(ros, T('g3') - 0.4, { d: 0.5 });
  hide3(ros, T('g4') - 0.5, { d: 0.4 });
  w.label({ at: [XA - 3.5, 1.6, ZR + 4.4], html: '英特尔程序', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('g3') + 0.2, out: T('g4') - 0.5 });
  w.label({ at: [XA + 3.1, 1.6, ZR + 4.4], html: 'Apple 芯片指令', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('g3', 'Rosetta') + 0.9, out: T('g4') - 0.5 });
  w.label({ at: [XA, Y0 + 4.5, ZR + 3.5], html: 'Rosetta 2', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('g3', 'Rosetta') - 0.1, out: T('g4') - 0.5 });
  cue('chime', T('g3', 'Rosetta') - 0.1, 0.6);

  // g4–g6 回到开头那个问题：3 GHz 为什么没有到？IBM 的 90 纳米工艺撞了墙；笔记本等不起一颗放不进去的处理器
  const pil = w.add(pillar(2.7, 'ppc', 2.2));
  pil.position.set(XP, Y0, ZR - 2.5);
  pose(pil, T('g4') - 0.4, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
  // g5「撞了墙」：柱子往上一顶又落回去
  pose(pil, T('g5', '撞') - 0.7, { sy: 1.11 }, { d: 0.4, ease: 'out2' });
  pose(pil, T('g5', '撞') - 0.3, { sy: 1 }, { d: 0.35, ease: 'in2' });
  hide3(pil, T('g7') - 0.7, { d: 0.4 });
  const top = w.add(ceiling(XP - 4, XP + 4, ZR - 5, ZR + 0.5, TOP, C.hot));
  show3(top, T('g4', '3') - 0.2, { d: 0.8 });
  hide3(top, T('g7') - 0.7, { d: 0.4 });
  cue('riser', T('g4') - 0.4, 0.5);
  cue('chime', T('g4', '3') - 0.2, 0.7);
  w.label({ at: [XP, TOP, ZR + 0.5], html: '3 GHz', cls: 'big hot', align: 'c', v: 'b', dy: -30, t: T('g4', '3') + 0.2, out: T('g7') - 0.7 });
  w.label({ at: [XP - 1.1, Y0 + 2.7 * GHZ - 0.3, ZR - 1.4], html: '2.7 GHz', cls: 'blue', dx: -40, align: 'r', v: 'm', line: true, t: T('g4') + 0.9, out: T('g7') - 0.7 });
  const gap = w.add(group());
  dashes(gap, [XP, Y0 + 2.7 * GHZ + 0.2, ZR - 1.3], [XP, TOP - 0.2, ZR - 1.3], 3, C.hot);
  show3(gap, T('g4', '为什么') - 0.2, { d: 0.5 });
  hide3(gap, T('g7') - 0.7, { d: 0.4 });
  w.label({ at: [XP + 1.1, Y0 + 2.7 * GHZ + 0.2, ZR - 1.4], html: 'IBM · 90 纳米', cls: 'hot', dx: 40, align: 'l', v: 'm', line: true, t: T('g5', '90') - 0.1, out: T('g7') - 0.7 });
  cue('thud', T('g5', '撞') - 0.1, 0.8);
  const nb = notebook('pb');
  nb.position.set(XN, Y0, ZR + 3.2);
  w.add(nb);
  reflect(w, nb, { clip });
  pop(nb, T('g6') - 0.5, { d: 0.6 });
  hide3(nb, T('g7') - 0.7, { d: 0.4 });
  const heat = glow(2.2, C.hot, 0.5); heat.rotation.x = 0; heat.position.set(0, 0.15, 0);
  const hot = w.add(group(chip('970', 1.7), heat, rbox(2.6, 0.5, 2.6, 0.12, std(C.hot, { transparent: true, opacity: 0.32, depthWrite: false, emissive: C.hot, emissiveIntensity: 0.35 }), 0, 0.1, 0)));
  hot.rotation.x = 0.5;
  hot.position.set(XN, 5.3, ZR + 3.2);
  show3(hot, T('g6') - 0.2, { d: 0.5 });
  hide3(hot, T('g7') - 0.7, { d: 0.4 });
  w.label({ at: [XN, 6.6, ZR + 3.2], html: 'G5', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('g6') - 0.1, out: T('g7') - 0.7 });
  cue('thud', T('g6', '放不进') + 0.1, 0.7);

  // g7–g8 十二年里的机器与处理器：跑道前面的一排展台
  const gal = w.add(group());
  slab(gal, 90, 116, GZ - 3, GZ + 3);
  gal.position.y = 0.44;            // 一块亮面的长台，比跑道高一点
  const GAL = [[pm6100(), 94, '1994', '601', '601'], [imac('#2b9bb3'), 98.5, '1998', 'G3', 'g3'], [g4(), 103, '1999', 'G4', 'g4'], [g5(), 107.5, '2003', 'G5', '970'], [macpro(), 112, '2006', '至强', 'xeon']];
  GAL.forEach(([m, x, yr, cpu, kind], i) => {
    m.position.set(x, 0.5, GZ);
    w.add(m);
    reflect(w, m, { clip: [90, 116, GZ - 3, GZ + 3] });
    const k = T('g7') - 0.7 + i * 0.2;
    pop(m, k, { d: 0.5 });
    cue('pop', k, 0.5);
    w.label({ at: [x, 0.5, GZ + 3.2], html: yr, cls: 'year', align: 'c', v: 't', dy: 8, t: T('g7') + 0.1 + i * 0.15, out: T('g9') - 0.5 });   // g9 起镜头落到道上：年份牌让开拱下的方块（否则方块跳到最高点时有一半藏在牌子后面）
    const c = chip(kind, 1.5);
    c.position.set(x, 7.6, GZ);
    c.rotation.x = 1.05;
    w.add(c);
    pop(c, T('g8') - 0.2 + i * 0.18, { d: 0.5 });
    w.label({ at: [x, 6.25, GZ + 0.7], html: cpu, cls: 'note', align: 'c', v: 'b', dy: -6, t: T('g8') + 0.1 + i * 0.18 });
  });
  w.label({ at: [103, 9.0, GZ], html: '十二年<div class="s">1994 → 2006</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('g7', '十二年') + 0.2 });

  // g9–g10 三次换处理器，用的是同一个办法：三座拱站在同一条深蓝色的道上
  const road = w.add(rbox(19, 0.1, 6.6, 0.03, std('#16325c', { roughness: 0.6 }), 103, 0.01, AZ - 1.7));
  show3(road, T('g9') - 0.5, { d: 0.6 });
  [['68k 模拟器 · 1994', 97, '#d8cfb8'], ['Rosetta · 2006', 103, C.ppc], ['Rosetta 2 · 2020', 109, '#b9c0c9']].forEach(([name, x, color], i) => {
    const g = w.add(group());
    const a = arch(2.4, C.ppc, 0.17);
    a.position.set(x, Y0, AZ);
    g.add(a);
    show3(g, T('g9') - 0.3 + i * 0.25, { d: 0.5 });
    w.label({ at: [x, 2.9, AZ], html: name, cls: 'note', align: 'c', v: 'b', dy: -8, t: T('g9') - 0.1 + i * 0.25 });
    // 旧程序在 g10 开头落到拱下，然后六个方块一起跳：错开跳时画面变化太小，一起跳才够
    const bs = [-0.85, 0.85].map((dx) => { const b = w.add(appBlock(color, 1.3)); b.position.set(x + dx, Y0, AZ); pop(b, T('g10') + 0.05 + i * 0.2, { d: 0.45 }); return b; });
    cue('pop', T('g10') + 0.05 + i * 0.2, 0.5);
    bs.forEach((b) => {
      for (let n = 0; n < 3; n++) {
        const k = T('g10', '继续') + n * 0.9;
        pose(b, k, { y: Y0 + 1.0 }, { d: 0.3, ease: 'out2' });
        pose(b, k + 0.3, { y: Y0 }, { d: 0.3, ease: 'in2' });
      }
    });
  });
  for (let n = 0; n < 3; n++) cue('pop', T('g10', '继续') + n * 0.9, 0.5);

  // ── 镜头 ──
  cam.track(s.start, { px: XM - 3, py: 6, pz: ZR + 15, tx: XM + 1, ty: 2.6, tz: ZR + 1.5, fov: 26 }, []);
  // 章节卡揭开时镜头已经在 Mac mini 跟前：飞得早、到得早，别让第一句旁白对着一条空跑道
  cam.to(T('g1') - 1.9, { px: X20 - 1.0, py: 5.0, pz: ZR + 13, tx: X20 + 1.6, ty: 2.0, tz: ZR + 0.5 }, { d: 2.4, ease: 'io2' });   // 起飞时章节卡还盖着画面，不配气流声
  cam.hold(T('g1') + 0.6, T('g2') - 1.3 - (T('g1') + 0.6), { da: 0.03 });   // 停在 Mac mini 前：极慢地绕一点，别让画面定住
  cam.to(T('g2') - 1.15, { px: X20 + 1, py: 6.5, pz: ZR + 22, tx: X20, ty: 3.2, tz: ZR + 1 }, { d: 1.6 });
  cam.to(T('g2') + 0.2, { pz: ZR + 20.5 }, { d: 2.2, ease: 'io2' });
  cam.to(T('g3') - 0.4, { px: XA + 0.8, py: 6.5, pz: ZR + 22, tx: XA + 0.8, ty: 2.2, tz: ZR + 3 }, { d: 1.8 });
  cam.to(T('g4') - 0.5, { px: 119.5, py: 8.5, pz: ZR + 27, tx: 119.5, ty: 5.8, tz: ZR }, { d: 2.4 });
  cam.hold(T('g5') + 1.4, T('g7') - 1.05 - (T('g5') + 1.4), { da: -0.02 });   // 停留在 g7 的移动开始之前结束
  cam.to(T('g7') - 1.0, { px: 103, py: 6, pz: ZR + 48, tx: 103, ty: 4.4, tz: GZ }, { d: 1.7, ease: 'io2' });   // 早一点、快一点，途中不留空画面
  cam.hold(T('g8') + 1.6, T('g9') - 0.5 - (T('g8') + 1.6), { da: 0.02 });
  cam.to(T('g9') - 0.4, { px: 103, py: 16, pz: ZR + 56, tx: 103, ty: 3.4, tz: ZR + 20 }, { d: 2.4 });
});
