// 第六章「再换一次」：2005 年 6 月宣布改用英特尔处理器；原因是功耗；Rosetta 现场翻译；2006 年 MacBook Pro 与 Mac Pro；3.0 GHz。
// 事实只取自 research/FACTS.md（f1–f15）；大屏里是发布会的真实影像，照片窗里是真实照片（出处见 research/MATERIALS.md）；舞台与人物是模拟的。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, keynote, jobs, board, chip, pillar, ceiling, halo, arch, appBlock, notebook, macpro, plinth, column, gel, alu, glow, group, put, std, rbox, slide, source, span, arc, fly } from '../props.js';

scene('intel', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const XS = yearX(2005.43), XB = yearX(2006.03), XM = yearX(2006.6), ZR = -40, A = 'assets/real/';
  const clip = [yearX(2004.6), yearX(2008.0), ZR - 7, ZR + 7];
  runway(w, { x0: yearX(2004.6), x1: yearX(2008.0), z: ZR, ticks: [2005, 2006, 2007, 2008] });
  w.shadow([XS + 2, 0, -18], 62, 4096, [-40, 90, 60]);
  // 跟着柱子往上数的数字（由 t 直接算出）
  const counter = (lb, t0, d, to, fmt) => {
    const n = lb.tag.querySelector('.n');
    let last = null;
    F((t) => { const k = Math.min(1, Math.max(0, (t - t0) / d)), v = fmt(to * (1 - Math.pow(1 - k, 3))); if (v !== last) { n.textContent = v; last = v; } });
  };

  // ── 2005 年 WWDC 的模拟发布会 ──
  const st = keynote(w, { x: XS, z: -8, width: 64, height: 28, sw: 38, sh: 21.4, sy: 15.5 });
  const [JX, SY, JZ] = st.at;
  w.light('#cfe0ff', 1.2, [XS - 50, 26, -40], [XS - 13, 10, -1]);
  st.scr.draw(s.start, slide('WWDC 2005', 'San Francisco · June 6'));
  // 大屏上是当年的原片：f1「It’s true !」；f2 PowerPC 芯片 → 英特尔芯片；f3 1994 年那一次（68K → PowerPC）；
  // f5–f6 每瓦性能的图表——英特尔那根柱子在 f6 开头升起来（原片里它出现在片段的第 6 秒）
  st.scr.clip(T('f1') - 0.3, A + 'clips/k05_true', 48, 12);
  st.scr.clip(T('f2') - 0.2, A + 'clips/k05_switch', 78, 12, { from: 1.9 });
  st.scr.clip(T('f3') - 0.3, A + 'clips/k05_68k', 72, 12);
  // f7–f8 讲 Rosetta 时大屏回到会议的标题页（不放无关的原片）
  st.scr.draw(T('f7') - 0.5, slide('WWDC 2005', 'San Francisco · June 6'));
  const W0 = T('f5') - 0.3;
  st.scr.clip(W0, A + 'clips/k05_perwatt', 120, 12, { from: Math.max(0, 6.0 - (T('f6') - 0.1 - W0)) });
  const jb = w.add(jobs());
  jb.position.set(JX, SY, JZ);
  jb.rotation.y = 0.35;
  reflect(w, jb, { floor: SY, k: 0.22, fade: 6 });
  const { armL, armR, foreL, foreR } = jb.userData;
  pose(armR, T('f2') + 0.2, { rz: 1.2 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('f2') + 0.35, { rz: 0.5 }, { d: 0.8, ease: 'io3' });
  pose(armR, T('f3') - 0.4, { rz: 0.07 }, { d: 0.8 });
  pose(foreR, T('f3') - 0.4, { rz: 0.06 }, { d: 0.8 });
  for (const [a, f, sg] of [[armL, foreL, -1], [armR, foreR, 1]]) {
    pose(a, T('f4', '功耗') - 0.2, { rz: sg * 0.45 }, { d: 0.7 });
    pose(f, T('f4', '功耗') - 0.2, { rz: sg * 1.1 }, { d: 0.7 });
    pose(a, T('f5') - 0.4, { rz: sg * 0.07 }, { d: 0.7 });
    pose(f, T('f5') - 0.4, { rz: sg * 0.06 }, { d: 0.7 });
  }
  source(w, 'WWDC 2005 · 6 月 6 日 · 发布会影像 · 再分发权利未解决', T('f1') + 0.5, T('f7') - 0.4);
  w.label({ at: [JX, SY + 18.8, JZ], html: '乔布斯（模拟形象）', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('f1') + 0.8, out: T('f5') - 0.5 });

  // f2 麦金塔将改用英特尔处理器：大屏上当年的原片就是 PowerPC 芯片 → 英特尔芯片，台上不再另摆模型

  // f3 距离上一次换处理器已经过去十年（大屏上是 1994 → 1996 的那一页）
  w.label({ screen: [70, 900], html: '<div class="q">“It’s been ten years since our transition to the PowerPC.”</div>距离上一次换成 PowerPC，已经十年。——乔布斯，WWDC 2005', cls: 'quote hot', v: 'b', t: T('f3') + 0.5, out: T('f4') - 0.4 });
  cue('pop', T('f3') + 0.5, 0.6);

  // f4 被问到原因，他只说了一个词：功耗
  w.label({ screen: [70, 932], html: '<div class="q">“The reason? Power.”</div>原因？功耗。——TidBITS 对 WWDC 2005 的报道', cls: 'quote hot', v: 'b', t: T('f4', '功耗') - 0.2, out: T('f5') - 0.4 });
  cue('pop', T('f4', '功耗') - 0.2, 0.8);

  // f5–f6 每瓦 15 个性能单位对 70 个：水蓝凝胶柱对铝柱，数字跟着往上数
  const perw = (x, units, kind, t) => {
    const g = group();
    const c = column(units * 0.16, kind === 'ppc' ? gel() : alu());
    c.scale.set(2.4 / 1.15, 1, 2.4 / 1.15);
    g.add(c);
    g.position.set(x, SY, -1.5);
    w.add(g);
    reflect(w, g, { floor: SY, k: 0.26, fade: 4 });
    pose(g, t, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
    hide3(g, T('f7') - 0.5, { d: 0.4 });
    cue('riser', t, 0.5);
    return g;
  };
  perw(XS + 23, 15, 'ppc', T('f5', '15') - 0.3);
  perw(XS + 30, 70, 'alu', T('f6') - 0.2);
  const l15 = w.label({ at: [XS + 23, SY + 15 * 0.16 + 0.6, -1.5], html: '<span class="n">0</span><div class="s">PowerPC · 每瓦性能单位</div>', cls: 'big blue num', align: 'c', v: 'b', dy: -10, t: T('f5', '15') - 0.2, out: T('f7') - 0.5 });
  counter(l15, T('f5', '15') - 0.3, 1.2, 15, (v) => String(Math.round(v)));
  const l70 = w.label({ at: [XS + 30, SY + 70 * 0.16 + 0.6, -1.5], html: '<span class="n">0</span><div class="s">英特尔 · 每瓦性能单位</div>', cls: 'big num', align: 'c', v: 'b', dy: -10, t: T('f6') - 0.1, out: T('f7') - 0.5 });
  counter(l70, T('f6') - 0.2, 1.2, 70, (v) => String(Math.round(v)));

  // f7–f8 旧的 PowerPC 程序（水蓝的程序砖）由 Rosetta（拱）现场翻译成英特尔的指令（出来变成铝灰的砖）
  const ros = w.add(group());
  const rpool = glow(6.2, '#dcecff', 0.4);          // 台面上一片冷白的光，拱和程序砖站在光里
  rpool.position.set(XS + 4, SY + 0.03, 2.4);
  ros.add(rpool);
  const ar = arch(3.6, C.ppc, 0.2);
  ar.position.set(XS + 4, SY, 2);
  ros.add(ar);
  for (let i = 0; i < 3; i++) {
    const b0 = appBlock(C.ppc, 1.0);
    b0.position.set(XS - 1.4 + i * 1.5, SY, 2.4);
    ros.add(b0);
    const b1 = appBlock('#b9c0c9', 1.0);
    b1.position.set(XS + 4, SY, 2.4);
    ros.add(b1);
    const k = T('f8', 'Rosetta') + 0.2 + i * 0.45;
    pose(b0, k, { x: XS + 4, s: 0.001 }, { d: 0.5, ease: 'in2' });
    pose(b1, k + 0.45, { x: XS + 6.3 + i * 1.5 }, { d: 0.5, ease: 'out3', base: { s: 0.001 } });
    pose(b1, k + 0.45, { s: 1 }, { d: 0.4, ease: 'out3' });
    cue('pop', k + 0.45, 0.4);
  }
  show3(ros, T('f7') - 0.3, { d: 0.5 });
  pose(ar, T('f8', 'Rosetta') - 0.4, { s: 1 }, { d: 0.6, ease: 'back', base: { s: 0.001 } });
  hide3(ros, T('f9') - 0.6, { d: 0.4 });
  w.label({ at: [XS + 0.1, SY, 3.4], html: 'PowerPC 程序', cls: 'note', align: 'c', v: 't', dy: 8, t: T('f7') + 0.2, out: T('f9') - 0.6 });
  w.label({ at: [XS + 7.8, SY, 3.4], html: '英特尔指令', cls: 'note', align: 'c', v: 't', dy: 8, t: T('f8', 'Rosetta') + 0.9, out: T('f9') - 0.6 });
  w.label({ at: [XS + 4, SY + 4.1, 2], html: 'Rosetta<div class="s">把 PowerPC 程序即时翻译</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, gloss: 'Rosetta', t: T('f8', 'Rosetta') - 0.1, out: T('f9') - 0.6 });
  cue('chime', T('f8', 'Rosetta') - 0.1, 0.6);

  // ── 跑道：2006 年 ──
  const mbp = notebook('mbp');
  mbp.position.set(XB, Y0, ZR + 2.5);
  w.add(mbp);
  reflect(w, mbp, { clip });
  pop(mbp, T('f9') - 0.6, { d: 0.6 });
  cue('chime', T('f9') - 0.6, 0.6);
  const ph1 = w.add(put(board(A + 'mbp_2006.jpg', { h: 3.4, title: 'MacBook Pro（2006）' }), XB - 4.0, Y0, ZR - 0.5, 0.25));
  show3(ph1, T('f9') - 0.6, { d: 0.5 });
  w.label({ at: [XB, 3.3, ZR + 2.5], html: 'MacBook Pro<div class="s">2006 年 1 月 · 第一台英特尔麦金塔笔记本</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('f9') + 1.6, out: T('f11') - 0.4 });
  // f10 性能相当于两颗 G5，机身厚一英寸（苹果的说法）
  const two = w.add(group());
  for (const dx of [3.6, 5.2]) { const c = chip('970', 1.3); c.position.set(dx, 0, 0); c.rotation.x = 1.05; two.add(c); }
  two.position.set(XB, 2.6, ZR + 2.6);
  show3(two, T('f10', '两颗') - 0.3, { d: 0.5 });
  hide3(two, T('f11') - 0.4, { d: 0.4 });
  // MacBook Pro 用的英特尔 Core Duo（真实照片）
  const cdu = w.add(put(board(A + 'core_duo.jpg', { h: 2.6, title: '英特尔 Core Duo · MacBook Pro 用的处理器' }), XB + 1.6, Y0, ZR - 4.2, -0.12));
  show3(cdu, T('f9') + 1.8, { d: 0.5 });
  hide3(cdu, T('f11') - 0.4, { d: 0.4 });
  w.label({ at: [XB + 4.4, 3.9, ZR + 2.6], html: '相当于两颗 G5<div class="s">苹果的说法</div>', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('f10', '两颗') + 0.2, out: T('f11') - 0.4 });
  w.label({ at: [XB - 1.8, 0.5, ZR + 3.5], html: '机身厚一英寸', dx: -40, dy: -50, align: 'r', v: 'm', line: true, t: T('f10', '机身') + 0.2, out: T('f11') - 0.4 });
  // f11 Mac Pro
  const mp = macpro();
  mp.position.set(XM, Y0, ZR + 1.5);
  w.add(mp);
  reflect(w, mp, { clip });
  pop(mp, T('f11') - 0.6, { d: 0.6 });
  cue('chime', T('f11') - 0.6, 0.6);
  // 同一类铝机箱，里面换了：Power Mac G5（左）与 Mac Pro（右）打开侧板（真实照片）
  const ph2 = w.add(put(board(A + 'g5_macpro_side.jpg', { h: 3.2, title: 'Power Mac G5（左）与 Mac Pro（右）' }), XM + 6.2, Y0, ZR + 1.0, -0.36));
  show3(ph2, T('f11') - 0.5, { d: 0.5 });
  w.label({ at: [XM, 5.9, ZR + 1.5], html: 'Mac Pro<div class="s">2006 年 8 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('f11') + 0.6, out: T('f12') - 0.3 });
  // f12–f13 210 天：台面上一道量尺从 MacBook Pro 走到 Mac Pro
  const bar = span(w, XB, XM, Y0 + 0.02, ZR + 4.6, C.ppcDeep);
  pose(bar, T('f12') + 0.3, { sx: 1 }, { d: 1.6, ease: 'io2', base: { sx: 0.001 } });
  cue('riser', T('f12') + 0.3, 0.5);
  w.label({ at: [(XB + XM) / 2, Y0, ZR + 4.6], html: '210 天<div class="s">2006 年 1 月 10 日 → 8 月 7 日</div>', cls: 'big blue', align: 'c', v: 't', dy: 16, t: T('f13') - 0.2, out: T('f14') - 0.4 });
  cue('pop', T('f13') - 0.2, 0.8);
  // 换完的这一路上：英特尔 Core Duo 的 iMac（真实照片）
  const imi = w.add(put(board(A + 'imac_coreduo.jpg', { h: 3.0, title: 'iMac（英特尔 Core Duo）' }), (XB + XM) / 2 - 0.6, Y0, ZR - 1.6, 0));
  show3(imi, T('f12') + 0.6, { d: 0.5 });
  hide3(imi, T('f14') - 0.4, { d: 0.4 });
  // f14–f15 两颗双核至强，最高 3.0 GHz：主频柱第一次顶到 3 GHz 的顶面
  const xe = w.add(group());
  for (const dx of [2.4, 4.0]) { const c = chip('xeon', 1.5); c.position.set(dx, 0, 0); c.rotation.x = 1.05; xe.add(c); }
  xe.position.set(XM, 2.6, ZR + 3.6);
  show3(xe, T('f14', '两颗') - 0.3, { d: 0.5 });
  w.label({ at: [XM + 3.2, 4.1, ZR + 3.6], html: '两颗双核至强', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('f14', '两颗') + 0.2, out: s.end - 0.8 });
  const pil = w.add(pillar(3.0, 'alu', 2.2));
  pil.position.set(XM + 1.0, Y0, ZR - 2.5);
  reflect(w, pil, { clip, k: 0.26 });
  pose(pil, T('f14', '3.0') - 0.3, { sy: 1 }, { d: 1.3, ease: 'out3', base: { sy: 0.001 } });
  const top = w.add(ceiling(XM - 4.2, XM + 4.5, ZR - 5, ZR + 0.5, TOP, C.hot));
  show3(top, T('f14', '3.0') - 0.3, { d: 0.8 });
  cue('riser', T('f14', '3.0') - 0.3, 0.6);
  cue('chime', T('f14', '3.0') + 0.9, 0.8);
  w.label({ at: [XM + 1.0, TOP + 0.3, ZR + 0.5], html: '3.0 GHz<div class="s">至强 · 2006 年 8 月</div>', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('f14', '3.0') + 1.1, out: s.end - 0.8 });
  // f15 PowerPC 停在 2.7 GHz：旁边立起它的主频柱，柱顶与顶面之间是一段虚线；铝柱顶到顶面时闪一圈
  const pil2 = w.add(pillar(2.7, 'ppc', 2.2));
  pil2.position.set(XM - 2.4, Y0, ZR - 2.5);
  reflect(w, pil2, { clip, k: 0.26 });
  pose(pil2, T('f15', '没做到') - 0.4, { sy: 1 }, { d: 1.3, ease: 'out3', base: { sy: 0.001 } });
  cue('riser', T('f15', '没做到') - 0.4, 0.5);
  const mark = w.add(group());
  for (let i = 0; i < 3; i++) mark.add(rbox(0.14, 0.14, 0.14, 0.02, std(C.hot, { emissive: C.hot, emissiveIntensity: 0.5 }), XM - 2.4, Y0 + 2.7 * GHZ + 0.4 + i * 0.32, ZR - 1.3));
  show3(mark, T('f15', '没做到') + 0.6, { d: 0.5 });
  w.label({ at: [XM - 3.5, Y0 + 2.7 * GHZ, ZR - 1.4], html: 'PowerPC 最高 2.7 GHz', cls: 'blue', dx: -40, align: 'r', v: 'm', line: true, t: T('f15', '没做到') - 0.2, out: T('f15', '到了') + 0.6 });
  const ring = w.add(halo(1.75, C.hot));
  ring.position.set(XM + 1.0, TOP, ZR - 2.5);
  pop(ring, T('f15', '到了') - 0.25, { d: 0.5 });
  hide3(ring, T('f15', '到了') + 1.5, { d: 0.8 });
  cue('chime', T('f15', '到了') - 0.25, 0.8);
  // 「到了」之后：PowerPC 那根柱子和它头上的那段空缺退到背景里——那个年代结束了，画面留给顶到 3 GHz 的这一根
  pose(pil2, T('f15', '到了') + 0.5, { a: 0.25 }, { d: 0.9 });
  pose(mark, T('f15', '到了') + 0.5, { a: 0 }, { d: 0.7 });

  // ── 镜头 ──
  cam.track(s.start, { px: XS - 2, py: 10, pz: 78, tx: XS - 3, ty: 12, tz: -8, fov: 30 }, []);
  cam.to(T('f1') - 0.3, { pz: 64, py: 9.5 }, { d: 3.2, ease: 'io2' });
  cam.to(T('f2') - 0.4, { px: XS + 6, py: 10, pz: 62, tx: XS + 6, ty: 10, tz: -5, fov: 30 }, { d: 2.2 });   // 大屏上当年的 PowerPC → 英特尔，右边是两颗处理器
  cam.to(T('f3') - 0.4, { px: XS - 3, py: 10, pz: 58, tx: XS - 3, ty: 12, tz: -8, fov: 30 }, { d: 2.0 });
  cam.to(T('f4') - 0.4, { px: XS - 4, py: 11, pz: 56, tx: XS - 4, ty: 12, tz: -8, fov: 30 }, { d: 2.0 });
  cam.to(T('f5') - 0.4, { px: XS + 8, py: 11, pz: 64, tx: XS + 8, ty: 10, tz: -4, fov: 30 }, { d: 2.2 });   // 大屏上当年的每瓦性能图表与台上的两根柱子同框
  cam.hold(T('f5') + 2.0, T('f7') - 0.5 - (T('f5') + 2.0), { da: 0.02 });
  cam.to(T('f7') - 0.4, { px: XS + 4, py: 5.5, pz: 20, tx: XS + 4, ty: 2.4, tz: 1.5, fov: 28 }, { d: 2.0 });
  cam.hold(T('f8') + 1.6, T('f9') - 0.6 - (T('f8') + 1.6), { da: 0.015 });
  cam.to(T('f9') - 0.5, { px: XB + 2, py: 46, pz: -12, tx: XB + 2, ty: 6, tz: -30 }, { d: 2.0, ease: 'io2' });
  fly(cam, T('f9') + 1.5, { px: XB - 3, py: 7, pz: ZR + 17, tx: XB + 1, ty: 2.2, tz: ZR + 2, fov: 26 }, 2.0, 'io2');
  arc(cam, T('f10') - 0.3, [XB + 1, 2.2, ZR + 2], [15, 13, -0.25, 0.3, 5.5, 4.6], 4.0, 1.0);
  cam.to(T('f11') - 0.4, { px: XM - 2.5, py: 7, pz: ZR + 21, tx: XM + 0.6, ty: 3.6, tz: ZR + 1.5 }, { d: 2.2 });
  cam.to(T('f12') - 0.4, { px: (XB + XM) / 2, py: 8, pz: ZR + 22, tx: (XB + XM) / 2, ty: 1.8, tz: ZR + 3 }, { d: 1.8 });
  cam.hold(T('f12') + 1.6, T('f14') - 0.5 - (T('f12') + 1.6), { da: 0.02 });
  // 跑道镜头的相机必须留在发布会后墙的背面（z < -8.8）：越到墙的舞台一侧，后墙就成了整面黑背景
  cam.to(T('f14') - 0.4, { px: XM + 4, py: 8.5, pz: ZR + 31, tx: XM + 2.5, ty: 5.1, tz: ZR - 0.5 }, { d: 2.2 });
  // f15 讲的是两根柱子和 3 GHz 那条线：镜头移到柱子跟前（台下的机器留在画面下缘）
  cam.to(T('f15') - 0.2, { px: XM - 0.4, py: 9.0, pz: ZR + 17, tx: XM - 0.6, ty: 6.8, tz: ZR - 2.5 }, { d: 2.0 });
});
