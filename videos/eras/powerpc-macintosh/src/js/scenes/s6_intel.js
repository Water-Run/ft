// 第六章「再换一次」：2005 年 6 月宣布改用英特尔处理器；原因是功耗；Rosetta 现场翻译；2006 年 MacBook Pro 与 Mac Pro；3.0 GHz。
// 事实只取自 research/FACTS.md（f1–f15）；大屏里是发布会的真实影像，展板上是真实照片（出处见 research/MATERIALS.md）；舞台与人物是模拟的。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, keynote, jobs, board, chip, pillar, ceiling, halo, arch, appBlock, notebook, macpro, plinth, tower, group, put, std, rbox, slide, arc, fly } from '../props.js';

scene('intel', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const XS = yearX(2005.43), XB = yearX(2006.03), XM = yearX(2006.6), ZR = -40, SY = 0.25, A = 'assets/real/';
  runway(w, { x0: yearX(2004.6), x1: yearX(2008.0), z: ZR, ticks: [2005, 2006, 2007, 2008] });
  w.shadow([XS + 2, 0, -18], 62, 4096, [-40, 90, 60]);

  // ── 2005 年 WWDC 的模拟发布会 ──
  const st = keynote(w, { x: XS, z: -8, width: 64, height: 28, sw: 38, sh: 21.4, sy: 15.5 });
  w.light('#cfe0ff', 1.3, [XS - 50, 26, -40], [XS - 13, 10, -1]);
  st.scr.draw(s.start, slide('WWDC 2005', 'San Francisco · June 6'));
  st.scr.clip(T('f1') - 0.3, A + 'clips/k05_chips', 48, 12);
  st.scr.still(T('f3') - 0.3, A + 'frames/k05_1994.jpg');
  st.scr.still(T('f5') - 0.3, A + 'frames/k05_watt.jpg');
  const jb = w.add(jobs());
  jb.position.set(XS - 13, SY, -1.5);
  const { armL, armR, foreL, foreR } = jb.userData;
  pose(armR, T('f2') + 0.2, { rz: 1.1 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('f2') + 0.35, { rz: 1.2 }, { d: 0.8, ease: 'io3' });
  pose(armR, T('f3') - 0.4, { rz: 0.1 }, { d: 0.8 });
  pose(foreR, T('f3') - 0.4, { rz: 0.08 }, { d: 0.8 });
  for (const [a, f, sg] of [[armL, foreL, -1], [armR, foreR, 1]]) {
    pose(a, T('f4', '功耗') - 0.2, { rz: sg * 0.5 }, { d: 0.7 });
    pose(f, T('f4', '功耗') - 0.2, { rz: sg * 1.0 }, { d: 0.7 });
    pose(a, T('f5') - 0.4, { rz: sg * 0.1 }, { d: 0.7 });
    pose(f, T('f5') - 0.4, { rz: sg * 0.08 }, { d: 0.7 });
  }
  const NOTE = 'WWDC 2005 · 6 月 6 日<div class="s">档案影像 · 原始分辨率 256×192 · 再分发权利未解决</div>';
  w.label({ at: [XS - 19, 4.8, -7.9], html: 'WWDC 2005 · 6 月 6 日<div class="s">档案影像 · 原始分辨率 480×270 · 再分发权利未解决</div>', cls: 'note', dx: 16, dy: -14, v: 'b', t: T('f1') + 0.5, out: T('f3') - 0.4 });
  w.label({ at: [XS - 19, 4.8, -7.9], html: NOTE, cls: 'note', dx: 16, dy: -14, v: 'b', t: T('f3') + 0.3, out: T('f5') - 0.4 });
  w.label({ at: [XS - 19, 4.8, -7.9], html: NOTE, cls: 'note', dx: 16, dy: -14, v: 'b', t: T('f5') + 0.3, out: T('f7') - 0.4 });
  w.label({ at: [XS - 13, SY + 18.2, -1.5], html: '乔布斯（模拟形象）', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('f1') + 0.8, out: T('f5') - 0.5 });

  // f2 麦金塔将改用英特尔处理器：两颗处理器并排
  const ped = w.add(group());
  for (const [x, kind] of [[XS + 6, '970'], [XS + 13, 'intel']]) {
    plinth(ped, x, -1.5, 3.6, 2.2, 3.6, '#14181f');
    const c = chip(kind, 2.4);
    c.position.set(x, 4.4, -1.5);
    c.rotation.x = 1.05;
    ped.add(c);
  }
  show3(ped, T('f2') - 0.3, { d: 0.5 });
  hide3(ped, T('f4') - 0.3, { d: 0.4 });
  w.label({ at: [XS + 6, 6.1, -1.5], html: 'PowerPC', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('f2') + 0.2, out: T('f4') - 0.5 });
  w.label({ at: [XS + 13, 6.1, -1.5], html: '英特尔', cls: 'big', align: 'c', v: 'b', dy: -12, t: T('f2', '英特尔') - 0.1, out: T('f4') - 0.5 });
  cue('pop', T('f2', '英特尔') - 0.1, 0.7);

  // f3 距离上一次换处理器已经过去十年
  w.label({ screen: [70, 900], html: '“It’s been ten years since our transition to the PowerPC.”<div class="s">乔布斯，WWDC 2005</div>', cls: 'quote hot', v: 'b', t: T('f3') + 0.5, out: T('f4') - 0.4 });
  cue('pop', T('f3') + 0.5, 0.6);

  // f4 被问到原因，他只说了一个词：功耗
  w.label({ screen: [70, 932], html: '<div class="q">Power.</div>“The reason? Power.”', cls: 'quote hot', v: 'b', t: T('f4', '功耗') - 0.2, out: T('f5') - 0.4 });
  cue('pop', T('f4', '功耗') - 0.2, 0.8);

  // f5–f6 每瓦 15 个性能单位对 70 个
  const t15 = w.add(tower(2.4, C.ppc, 2.6));
  t15.position.set(XS + 23, SY, -1.5);
  const t70 = w.add(tower(11.2, '#9aa3ad', 2.6));
  t70.position.set(XS + 29, SY, -1.5);
  pose(t15, T('f5', '15') - 0.3, { sy: 1 }, { d: 0.9, ease: 'out3', base: { sy: 0.001 } });
  pose(t70, T('f6') - 0.2, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
  hide3(t15, T('f7') - 0.5, { d: 0.4 });
  hide3(t70, T('f7') - 0.5, { d: 0.4 });
  cue('riser', T('f5', '15') - 0.3, 0.5);
  cue('riser', T('f6') - 0.2, 0.5);
  w.label({ at: [XS + 23, SY + 3.0, -1.5], html: 'PowerPC<div class="s">每瓦 15 个性能单位</div>', cls: 'big blue', align: 'c', v: 'b', dy: -10, t: T('f5', '15') + 0.6, out: T('f7') - 0.5 });
  w.label({ at: [XS + 29, SY + 11.8, -1.5], html: '英特尔<div class="s">每瓦 70 个性能单位</div>', cls: 'big', align: 'c', v: 'b', dy: -10, t: T('f6') + 0.7, out: T('f7') - 0.5 });

  // f7–f8 旧的 PowerPC 程序由 Rosetta 现场翻译成英特尔的指令
  const ros = w.add(group());
  const ar = arch(4.2, C.ppc, 0.2);
  ar.position.set(XS + 4, SY, 2);
  ros.add(ar);
  for (let i = 0; i < 3; i++) {
    const b0 = appBlock(C.ppc, 1.0);
    b0.position.set(XS - 1.2 + i * 1.5, SY, 2.9);
    ros.add(b0);
    const b1 = appBlock('#b9c0c9', 1.0);
    b1.position.set(XS + 4, SY, 2.9);
    ros.add(b1);
    const k = T('f8', 'Rosetta') + 0.2 + i * 0.45;
    pose(b0, k, { x: XS + 4, s: 0.001 }, { d: 0.5, ease: 'in2' });
    pose(b1, k + 0.45, { x: XS + 5.6 + i * 1.5 }, { d: 0.5, ease: 'out3', base: { s: 0.001 } });
    cue('pop', k + 0.45, 0.4);
  }
  show3(ros, T('f7') - 0.3, { d: 0.5 });
  hide3(ros, T('f9') - 0.6, { d: 0.4 });
  w.label({ at: [XS + 0.3, SY, 4.4], html: 'PowerPC 程序', cls: 'note', align: 'c', v: 't', dy: 8, t: T('f7') + 0.2, out: T('f9') - 0.6 });
  w.label({ at: [XS + 7.1, SY, 4.4], html: '英特尔指令', cls: 'note', align: 'c', v: 't', dy: 8, t: T('f8', 'Rosetta') + 0.9, out: T('f9') - 0.6 });
  w.label({ at: [XS + 4, SY + 4.7, 2], html: 'Rosetta<div class="s">现场翻译</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, gloss: 'Rosetta', t: T('f8', 'Rosetta') - 0.1, out: T('f9') - 0.6 });
  cue('chime', T('f8', 'Rosetta') - 0.1, 0.6);

  // ── 跑道：2006 年 ──
  const mbp = notebook('mbp');
  mbp.position.set(XB, Y0, ZR + 2.5);
  w.add(mbp);
  pop(mbp, T('f9') - 0.6, { d: 0.6 });
  cue('chime', T('f9') - 0.6, 0.6);
  const ph1 = w.add(put(board(A + 'mbp_2006.jpg', { h: 3.4 }), XB - 3.8, Y0, ZR - 0.5, 0.25));
  show3(ph1, T('f9') - 0.6, { d: 0.5 });
  w.label({ at: [XB - 3.8, 4.5, ZR - 0.5], html: '照片 · MacBook Pro', cls: 'note', align: 'l', v: 'b', dy: -10, t: T('f9') + 2.8, out: s.end - 0.8 });
  w.label({ at: [XB, 3.5, ZR + 2.5], html: 'MacBook Pro<div class="s">2006 年 1 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('f9') + 3.0, out: T('f11') - 0.4 });
  // f10 性能相当于两颗 G5，机身厚一英寸（苹果的说法）
  const two = w.add(group());
  for (const dx of [3.6, 5.2]) { const c = chip('970', 1.3); c.position.set(dx, 0, 0); c.rotation.x = 1.05; two.add(c); }
  two.position.set(XB, 2.6, ZR + 2.6);
  show3(two, T('f10', '两颗') - 0.3, { d: 0.5 });
  hide3(two, T('f11') - 0.4, { d: 0.4 });
  w.label({ at: [XB + 4.4, 3.9, ZR + 2.6], html: '相当于两颗 G5<div class="s">苹果的说法</div>', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('f10', '两颗') + 0.2, out: T('f11') - 0.4 });
  w.label({ at: [XB - 1.8, 0.5, ZR + 3.5], html: '机身厚一英寸', dx: -40, dy: -50, align: 'r', v: 'm', line: true, t: T('f10', '机身') + 0.2, out: T('f11') - 0.4 });
  // f11 Mac Pro
  const mp = macpro();
  mp.position.set(XM, Y0, ZR + 1.5);
  w.add(mp);
  pop(mp, T('f11') - 0.6, { d: 0.6 });
  cue('chime', T('f11') - 0.6, 0.6);
  const ph2 = w.add(put(board(A + 'macpro_profile.jpg', { h: 3.4 }), XM + 5.6, Y0, ZR + 1.0, -0.35));
  show3(ph2, T('f11') - 0.5, { d: 0.5 });
  w.label({ at: [XM + 5.6, 4.5, ZR + 1.0], html: '照片 · Mac Pro（2006）侧面', cls: 'note', align: 'r', v: 'b', dy: -10, t: T('f11') + 0.4, out: s.end - 0.8 });
  w.label({ at: [XM, 6.3, ZR + 1.5], html: 'Mac Pro<div class="s">2006 年 8 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('f11') + 0.6, out: T('f12') - 0.3 });
  // f12–f13 210 天
  const bar = w.add(rbox(XM - XB, 0.14, 0.5, 0.05, std(C.ppc, { roughness: 0.3 }), (XB + XM) / 2, Y0 + 0.08, ZR + 4.6));
  pose(bar, T('f12') + 0.3, { sx: 1 }, { d: 1.6, ease: 'io2', base: { sx: 0.001 } });
  cue('riser', T('f12') + 0.3, 0.5);
  w.label({ at: [(XB + XM) / 2, 1.7, ZR + 4.6], html: '210 天<div class="s">2006 年 1 月 10 日 → 8 月 7 日</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('f13') - 0.2, out: T('f14') - 0.4 });
  cue('pop', T('f13') - 0.2, 0.8);
  // f14–f15 两颗双核至强，最高 3.0 GHz：主频柱第一次顶到 3 GHz 的顶面
  const xe = w.add(group());
  for (const dx of [2.4, 4.0]) { const c = chip('xeon', 1.5); c.position.set(dx, 0, 0); c.rotation.x = 1.05; xe.add(c); }
  xe.position.set(XM, 2.6, ZR + 3.6);
  show3(xe, T('f14', '两颗') - 0.3, { d: 0.5 });
  w.label({ at: [XM + 3.2, 4.1, ZR + 3.6], html: '两颗双核至强', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('f14', '两颗') + 0.2, out: s.end - 0.8 });
  const pil = w.add(pillar(3.0, 'alu', 2.2));
  pil.position.set(XM + 1.0, Y0, ZR - 2.5);
  pose(pil, T('f14', '3.0') - 0.3, { sy: 1 }, { d: 1.3, ease: 'out3', base: { sy: 0.001 } });
  const top = w.add(ceiling(XM - 4.2, XM + 4.5, ZR - 5, ZR + 0.5, TOP, C.hot));
  show3(top, T('f14', '3.0') - 0.3, { d: 0.8 });
  cue('riser', T('f14', '3.0') - 0.3, 0.6);
  cue('chime', T('f14', '3.0') + 0.9, 0.8);
  w.label({ at: [XM + 1.0, TOP + 0.3, ZR + 0.5], html: '3.0 GHz<div class="s">PowerPC 没做到的</div>', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('f14', '3.0') + 1.1, out: T('f15', '到了') - 0.45 });
  // f15 PowerPC 停在 2.7 GHz：旁边立起它的主频柱，柱身正面标一道刻度；柱顶顶到顶面时闪一圈
  const pil2 = w.add(pillar(2.7, 'ppc', 2.2));
  pil2.position.set(XM - 2.4, Y0, ZR - 2.5);
  pose(pil2, T('f15', '没做到') - 0.4, { sy: 1 }, { d: 1.3, ease: 'out3', base: { sy: 0.001 } });
  cue('riser', T('f15', '没做到') - 0.4, 0.5);
  const mark = w.add(group());
  for (let i = 0; i < 5; i++) mark.add(rbox(0.36, 0.14, 0.1, 0.03, std(C.hot, { emissive: C.hot, emissiveIntensity: 0.6 }), XM + 1.0 + (i - 2) * 0.56, Y0 + 2.7 * GHZ, ZR - 1.25));
  show3(mark, T('f15', '没做到') - 0.2, { d: 0.5 });
  w.label({ at: [XM - 3.5, Y0 + 2.7 * GHZ, ZR - 1.4], html: 'PowerPC 最高 2.7 GHz', cls: 'blue', dx: -40, align: 'r', v: 'm', line: true, t: T('f15', '没做到') - 0.2, out: s.end - 0.8 });
  // 「到了」：标签的副行换成「换了处理器之后到了」
  w.label({ at: [XM + 1.0, TOP + 0.3, ZR + 0.5], html: '3.0 GHz<div class="s">换了处理器之后到了</div>', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('f15', '到了'), out: s.end - 0.8 });
  const ring = w.add(halo(1.75, C.hot));
  ring.position.set(XM + 1.0, TOP, ZR - 2.5);
  pop(ring, T('f15', '到了') - 0.25, { d: 0.5 });
  hide3(ring, T('f15', '到了') + 1.5, { d: 0.8 });
  cue('chime', T('f15', '到了') - 0.25, 0.8);

  // ── 镜头 ──
  cam.track(s.start, { px: XS + 5, py: 10, pz: 76, tx: XS, ty: 12, tz: -8, fov: 30 }, []);
  cam.to(T('f1') - 0.3, { pz: 64, py: 9.5 }, { d: 3.2, ease: 'io2' });
  cam.to(T('f2') - 0.4, { px: XS + 8, py: 8, pz: 40, tx: XS + 8, ty: 6, tz: -3, fov: 28 }, { d: 2.2 });
  cam.to(T('f3') - 0.4, { px: XS + 1, py: 10, pz: 58, tx: XS, ty: 12, tz: -8, fov: 30 }, { d: 2.0 });
  cam.to(T('f4') - 0.4, { px: XS - 8, py: 8, pz: 32, tx: XS - 9, ty: 9, tz: -3, fov: 28 }, { d: 2.0 });
  cam.to(T('f5') - 0.4, { px: XS + 13, py: 12, pz: 52, tx: XS + 15, ty: 7, tz: -4, fov: 28 }, { d: 2.2 });
  cam.hold(T('f5') + 2.0, T('f7') - 0.5 - (T('f5') + 2.0), { da: 0.02 });
  cam.to(T('f7') - 0.4, { px: XS + 4, py: 6.5, pz: 26, tx: XS + 4, ty: 3.2, tz: 1, fov: 28 }, { d: 2.0 });
  cam.hold(T('f8') + 1.6, T('f9') - 0.6 - (T('f8') + 1.6), { da: 0.015 });
  cam.to(T('f9') - 0.5, { px: XB + 2, py: 46, pz: -12, tx: XB + 2, ty: 6, tz: -30 }, { d: 2.0, ease: 'io2' });
  fly(cam, T('f9') + 1.5, { px: XB - 3, py: 7, pz: ZR + 17, tx: XB + 1, ty: 2.2, tz: ZR + 2, fov: 26 }, 2.0, 'io2');
  arc(cam, T('f10') - 0.3, [XB + 1, 2.2, ZR + 2], [15, 13, -0.25, 0.3, 5.5, 4.6], 4.0, 1.0);
  cam.to(T('f11') - 0.4, { px: XM - 2.5, py: 7, pz: ZR + 21, tx: XM + 0.6, ty: 3.6, tz: ZR + 1.5 }, { d: 2.2 });
  cam.to(T('f12') - 0.4, { px: 61.5, py: 7, pz: ZR + 22, tx: 61.6, ty: 1.8, tz: ZR + 3 }, { d: 1.8 });
  cam.hold(T('f12') + 1.6, T('f14') - 0.5 - (T('f12') + 1.6), { da: 0.02 });
  // 跑道镜头的相机必须留在发布会后墙的背面（z < -8.8）：越到墙的舞台一侧，后墙就成了整面黑背景
  cam.to(T('f14') - 0.4, { px: XM + 4, py: 8.5, pz: ZR + 31, tx: XM + 2.5, ty: 5.1, tz: ZR - 0.5 }, { d: 2.2 });
});
