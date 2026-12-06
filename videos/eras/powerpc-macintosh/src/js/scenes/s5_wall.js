// 第五章「撞墙」：2003 年 6 月 Power Mac G5 发布；十二个月到 3 GHz 的承诺；2004 年没有兑现；2005 年最高 2.7 GHz。
// 事实只取自 research/FACTS.md（e1–e19）；大屏与监视器里是发布会的真实影像，展板上是真实照片（出处见 research/MATERIALS.md）。
// 舞台与人物是模拟的；热区是按公开描述画的示意（四个横向的层），不是苹果的原始结构图。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, keynote, jobs, monitor, board, g5Parts, chip, pillar, ceiling, dashes, band, notebook, group, put, std, rbox, slide, arc, fly } from '../props.js';

scene('wall', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(2003), XS = yearX(2004), XQ = yearX(2005.8), ZR = -40, SY = 0.25, A = 'assets/real/', C0 = T('e1') - 0.3;
  runway(w, { x0: yearX(2001.8), x1: yearX(2007.6), z: ZR, ticks: [2002, 2003, 2004, 2005, 2006, 2007] });
  w.shadow([X + 4, 0, -18], 62, 4096, [-40, 90, 60]);

  // ── 跑道：G5（外壳、前板、内部可以分开）──
  const P = g5Parts();
  const gg = w.add(group(P.shell, P.front, P.inner));
  gg.position.set(X, Y0, ZR + 1.5);
  pop(gg, C0, { d: 0.6 });
  cue('chime', C0, 0.7);
  w.label({ at: [X, 6.3, ZR + 1.5], html: 'Power Mac G5<div class="s">2003 年 6 月发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('e1', 'G5') - 0.2, out: T('e2') - 0.3 });

  // e2–e3 处理器：130 纳米工艺；第一款 64 位台式机处理器，前端总线 1 GHz
  const cpu = chip('970', 2.4);
  cpu.position.set(X + 4.6, 3.6, ZR + 3.4);
  cpu.rotation.x = 1.05;
  w.add(cpu);
  pop(cpu, T('e2') + 0.2);
  hide3(cpu, T('e4') - 0.4, { d: 0.4 });
  cue('pop', T('e2') + 0.2, 0.7);
  const mon = monitor(w, { x: X + 9.5, z: ZR - 2.5, ry: -0.3 });
  mon.scr.still(s.start, A + 'frames/k03_130nm.jpg');
  mon.scr.still(T('e4') - 0.4, A + 'frames/k03_explode.jpg');
  show3(mon.g, T('e2') - 0.4, { d: 0.5 });
  hide3(mon.g, T('e6') - 0.6, { d: 0.5 });
  w.label({ at: [X + 9.5, 8.3, ZR - 2.2], html: 'WWDC 2003 · 6 月 23 日<div class="s">档案影像 · 原始分辨率 256×192 · 再分发权利未解决</div>', cls: 'note', align: 'c', v: 'b', dy: -12, t: T('e2') + 1.6, out: T('e4') - 0.2 });
  const ph = w.add(put(board(A + 'ppc970.jpg', { h: 3.4 }), X - 6.2, Y0, ZR - 0.5, 0.25));
  show3(ph, T('e2') - 0.3, { d: 0.5 });
  hide3(ph, T('e4') - 0.2, { d: 0.4 });
  w.label({ at: [X - 6.2, 4.5, ZR - 0.5], html: '照片 · PowerPC 970（G5）处理器', cls: 'note', align: 'c', v: 'b', dy: -10, t: T('e2') + 0.5, out: T('e4') - 0.3 });
  w.label({ at: [X + 4.6, 5.1, ZR + 3.4], html: '130 纳米工艺', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('e2', '130') + 0.2, out: T('e4') - 0.3 });
  w.label({ at: [X + 3.5, 3.5, ZR + 3.6], html: '64 位<div class="s">第一款台式机处理器</div>', cls: 'big blue', dx: -50, align: 'r', v: 'm', line: true, t: T('e3', '64') + 0.1, out: T('e4') - 0.3 });
  w.label({ at: [X + 5.7, 2.6, ZR + 3.6], html: '前端总线 1 GHz', cls: 'blue', dx: 60, dy: 40, align: 'l', v: 'm', line: true, t: T('e3', '前端') + 0.1, out: T('e4') - 0.3 });

  // e4–e5 四个热区，九个风扇：外壳淡出，露出内部
  pose(P.shell, T('e4') - 0.3, { a: 0.1 }, { d: 0.8 });
  pose(P.shell, T('e6') - 0.6, { a: 1 }, { d: 0.6 });
  const zones = w.add(group());
  [[0.15, 1.45], [1.45, 2.75], [2.75, 4.05], [4.05, 5.25]].forEach(([a, b]) => band(zones, a, b));
  zones.position.set(X, 0, ZR + 1.5);
  show3(zones, T('e4', '四个') - 0.2, { d: 0.6 });
  hide3(zones, T('e6') - 0.6, { d: 0.5 });
  const fans = w.add(group());
  [[-0.42, 4.1, 1.95], [0.42, 4.1, 1.95], [-0.2, 1.05, 1.45], [-0.2, 1.49, 1.45], [-0.2, 1.93, 1.45], [-0.2, 2.37, 1.45], [-0.55, 4.2, -2.1], [0, 4.2, -2.1], [0.55, 4.2, -2.1]].forEach(([x, y, z], i) => {
    const d = rbox(0.5, 0.5, 0.5, 0.14, std(C.hot, { emissive: C.hot, emissiveIntensity: 0.9 }), x, y, z);
    fans.add(d);
    pop(d, T('e5') - 0.1 + i * 0.11, { d: 0.35 });
  });
  fans.position.set(X, Y0, ZR + 1.5);
  show3(fans, T('e5') - 0.2, { d: 0.3 });
  hide3(fans, T('e6') - 0.6, { d: 0.5 });
  cue('riser', T('e4', '四个') - 0.2, 0.5);
  cue('pop', T('e5') + 0.9, 0.6);
  w.label({ at: [X, 5.7, ZR + 1.5], html: '四个热区<div class="s">各自独立控制</div>', cls: 'big hot', align: 'c', v: 'b', dy: -12, gloss: '热区', t: T('e4', '四个') - 0.1, out: T('e6') - 0.4 });
  w.label({ at: [X + 0.42, 4.1, ZR + 3.45], html: '九个风扇<div class="s">各自调节转速</div>', cls: 'big blue', dx: 70, dy: -30, align: 'l', v: 'm', line: true, t: T('e5') + 0.2, out: T('e6') - 0.4 });

  // e6 承诺：十二个月内到 3 GHz。e14–e16 三年里的主频柱都停在顶面之下
  // 主频柱：[位置, 主频, 长出的时刻, 标签出现的时刻, 文字]。e14 的标签等镜头从舞台降回跑道、快落地时再出现
  const PIL = [[X, 2.0, T('e6') - 0.2, T('e6') + 0.7, '2.0 GHz'], [XS, 2.5, T('e14') + 1.0, T('e14') + 2.2, '2.5 GHz'], [yearX(2005.3), 2.7, T('e14', '2.7') - 0.2, T('e14', '2.7') + 0.7, '2.7 GHz'], [XQ, 2.5, T('e15') + 0.3, T('e15') + 1.2, 'Quad · 2.5 GHz']];
  PIL.forEach(([x, ghz, t, tl, txt], i) => {
    const p = w.add(pillar(ghz, 'ppc', 2.2));
    p.position.set(x, Y0, ZR - 2.5);
    pose(p, t, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
    cue('riser', t, 0.5);
    // 2.7 GHz 那根的标签放在柱顶左侧，不挡住柱顶与顶面之间的空隙
    if (i === 2) w.label({ at: [x - 1.1, Y0 + ghz * GHZ - 0.3, ZR - 1.4], html: txt, cls: 'blue', dx: -40, align: 'r', v: 'm', line: true, t: tl, out: T('e17') - 0.5 });
    else w.label({ at: [x, Y0 + ghz * GHZ + 0.35, ZR - 1.5], html: txt, cls: 'blue', align: 'c', v: 'b', dy: -8, t: tl, out: i === 0 ? T('e7') - 0.9 : T('e17') - 0.5 });
  });
  w.label({ at: [X, Y0 + 2.0 * GHZ + 0.35, ZR - 1.5], html: '2.0 GHz', cls: 'blue', align: 'c', v: 'b', dy: -8, t: T('e14') + 2.3, out: T('e17') - 0.5 });
  const top = w.add(ceiling(X - 3, XQ + 3, ZR - 5, ZR + 0.5, TOP, C.hot));
  show3(top, T('e6', '3') - 0.2, { d: 0.8 });
  cue('chime', T('e6', '3') - 0.2, 0.7);
  w.label({ at: [X + 5, TOP, ZR + 0.5], html: '3 GHz', cls: 'big hot', align: 'c', v: 'b', dy: -30, t: T('e6', '3') + 0.3, out: T('e7') - 0.9 });
  w.label({ at: [X + 7, TOP, ZR + 0.5], html: '3 GHz', cls: 'big hot', align: 'c', v: 'b', dy: -30, t: T('e14') + 2.4, out: T('e17') - 0.5 });
  const gap = w.add(group());
  dashes(gap, [yearX(2005.3), Y0 + 2.7 * GHZ + 0.2, ZR - 1.3], [yearX(2005.3), TOP - 0.2, ZR - 1.3], 3, C.hot);
  show3(gap, T('e16') - 0.1, { d: 0.5 });
  cue('thud', T('e16') - 0.1, 0.8);
  const quad = w.add(group());
  for (const dx of [-1.1, 1.1]) { const c = chip('970', 1.5); c.position.set(dx, 0, 0); c.rotation.x = 1.05; quad.add(c); }
  quad.position.set(XQ, 2.6, ZR + 0.8);
  show3(quad, T('e15', '两颗') - 0.2, { d: 0.5 });
  hide3(quad, T('e16') - 0.4, { d: 0.4 });
  w.label({ at: [XQ, 4.1, ZR + 0.8], html: '两颗双核 2.5 GHz', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('e15', '两颗') + 0.2, out: T('e16') - 0.4 });

  // e17–e19 笔记本上的 PowerBook 用的还是 G4；G5 太热，放不进笔记本
  const XP = XQ + 3.6;
  const pb = notebook('pb');
  pb.position.set(XP, Y0, ZR + 3.2);
  w.add(pb);
  pop(pb, T('e17') - 0.2, { d: 0.6 });
  cue('pop', T('e17') - 0.2, 0.6);
  const hot = w.add(group(chip('970', 1.7)));
  hot.rotation.x = 0.5;
  hot.position.set(XP, 7.0, ZR + 3.2);
  show3(hot, T('e17') + 0.5, { d: 0.5 });
  pose(hot, T('e19') - 0.2, { y: 5.6 }, { d: 1.0, ease: 'out3' });
  cue('thud', T('e19') + 0.7, 0.7);
  // 热板单独一个变量：G5 落到笔记本上方之后，热量铺开
  const plate = rbox(2.6, 0.5, 2.6, 0.12, std(C.hot, { transparent: true, opacity: 0.32, depthWrite: false, emissive: C.hot, emissiveIntensity: 0.35 }), 0, 0.1, 0);
  hot.add(plate);
  pose(plate, T('e19') + 1.0, { s: 1.45 }, { d: 1.6, ease: 'out2' });
  const ph2 = w.add(put(board(A + 'pb_alu15.jpg', { h: 3.4 }), XQ + 8.6, Y0, ZR + 0.5, -0.3));
  show3(ph2, T('e17') - 0.3, { d: 0.5 });
  w.label({ at: [XQ + 8.6, 4.5, ZR + 0.5], html: '照片 · 铝制 PowerBook G4（15 英寸）', cls: 'note', align: 'c', v: 'b', dy: -10, t: T('e17') + 0.3 });
  w.label({ at: [XP, 3.3, ZR + 3.2], html: 'PowerBook', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('e17', '笔记本') + 1.0 });
  // e18 用的还是 G4：芯片先弹出来，「G4」与「最高 1.67 GHz」分两步标
  const g4c = chip('g4', 1.3);
  g4c.position.set(XP - 1.0, 2.6, ZR + 3.6);
  g4c.rotation.x = 1.05;
  w.add(g4c);
  pop(g4c, T('e18', 'G4') - 0.2);
  cue('pop', T('e18', 'G4') - 0.2, 0.6);
  w.label({ at: [XP - 1.55, 2.6, ZR + 3.7], html: 'G4', cls: 'blue', dx: -36, dy: -8, align: 'r', v: 'm', line: true, t: T('e18', 'G4') + 0.1 });
  w.label({ at: [XP - 1.55, 2.6, ZR + 3.7], html: '最高 1.67 GHz', cls: 'blue', dx: -36, dy: 50, align: 'r', v: 'm', line: true, t: T('e18', '1.67') - 0.1 });
  w.label({ at: [XP, 6.9, ZR + 3.2], html: 'G5 放不进笔记本', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('e19', '放不进') + 0.1 });

  // ── 2004 年 WWDC 的模拟发布会（舞台后墙在跑道前面，镜头要翻过墙头才能到）──
  const st = keynote(w, { x: XS, z: -8, width: 64, height: 28, sw: 38, sh: 21.4, sy: 15.5 });
  w.light('#cfe0ff', 1.3, [XS - 50, 26, -40], [XS - 13, 10, -1]);
  st.scr.draw(s.start, slide('WWDC 2004', 'San Francisco · June 28'));
  st.scr.clip(T('e7') - 0.4, A + 'clips/k04_jobs', 36, 12);
  st.scr.draw(T('e8') - 0.2, slide('130 → 90 nm', 'PowerPC G5 · 2003 → 2004'));
  st.scr.draw(T('e10') - 0.2, slide('90 nm', 'the entire industry hit a wall'));
  st.scr.still(T('e11') - 0.3, A + 'frames/k04_chart.jpg');
  st.scr.still(T('e13') - 0.3, A + 'frames/k04_25.jpg');
  const jb = w.add(jobs());
  jb.position.set(XS - 13, SY, -1.5);
  const { armL, armR, foreL, foreR } = jb.userData;
  pose(armR, T('e7') + 0.3, { rz: 1.15 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('e7') + 0.45, { rz: 1.25 }, { d: 0.8, ease: 'io3' });
  pose(armR, T('e8') - 0.4, { rz: 0.1 }, { d: 0.8 });
  pose(foreR, T('e8') - 0.4, { rz: 0.08 }, { d: 0.8 });
  for (const [a, f, sg] of [[armL, foreL, -1], [armR, foreR, 1]]) {
    pose(a, T('e10') + 0.4, { rz: sg * 0.5 }, { d: 0.7 });
    pose(f, T('e10') + 0.4, { rz: sg * 1.0 }, { d: 0.7 });
    pose(a, T('e11') - 0.4, { rz: sg * 0.1 }, { d: 0.7 });
    pose(f, T('e11') - 0.4, { rz: sg * 0.08 }, { d: 0.7 });
  }
  pose(armR, T('e13') + 0.2, { rz: 0.95 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('e13') + 0.35, { rz: 0.9 }, { d: 0.8, ease: 'io3' });
  const NOTE = 'WWDC 2004 · 6 月 28 日<div class="s">档案影像 · 原始分辨率 256×192 · 再分发权利未解决</div>';
  // 标注等镜头落到舞台正面之后再出现（飞越墙头的那一秒里它们会被画面边缘切到）
  w.label({ at: [XS - 19, 4.8, -7.9], html: NOTE, cls: 'note', dx: 16, dy: -14, v: 'b', t: T('e7') + 2.3, out: T('e8') - 0.4 });
  w.label({ at: [XS - 19, 4.8, -7.9], html: NOTE, cls: 'note', dx: 16, dy: -14, v: 'b', t: T('e11') + 0.3, out: T('e13') - 0.4 });
  w.label({ at: [XS - 13, SY + 18.2, -1.5], html: '乔布斯（模拟形象）', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('e7') + 2.3, out: T('e14') - 0.8 });
  w.label({ at: [XS, 4.4, -7.9], html: '130 纳米 → 90 纳米', cls: 'big blue', align: 'c', v: 't', dy: 10, t: T('e8', '130') + 0.2, out: T('e10') - 0.3 });
  w.label({ screen: [70, 932], html: '<div class="q">The entire industry hit a wall.</div>乔布斯，WWDC 2004', cls: 'quote hot', v: 'b', t: T('e10', '撞') - 0.1, out: T('e11') - 0.4 });
  cue('pop', T('e10', '撞') - 0.1, 0.8);
  const pi = w.add(pillar(3.6, 'alu', 2.2));
  pi.position.set(XS + 24, SY, -1.5);
  pose(pi, T('e11', '英特尔') - 0.3, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
  hide3(pi, T('e13') - 0.5, { d: 0.4 });
  const pb2 = w.add(pillar(2.5, 'ppc', 2.2));
  pb2.position.set(XS + 30, SY, -1.5);
  pose(pb2, T('e12', 'IBM') - 0.3, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
  hide3(pb2, T('e13') - 0.5, { d: 0.4 });
  cue('riser', T('e11', '英特尔') - 0.3, 0.5);
  cue('riser', T('e12', 'IBM') - 0.3, 0.5);
  w.label({ at: [XS + 24, SY + 3.6 * GHZ + 0.6, -1.5], html: '英特尔<div class="s">3.2 → 3.6 GHz · +12.5%</div>', cls: 'big', align: 'c', v: 'b', dy: -10, t: T('e11', '英特尔') + 0.9, out: T('e13') - 0.5 });
  w.label({ at: [XS + 30, SY + 2.5 * GHZ + 0.6, -1.5], html: 'IBM<div class="s">2.0 → 2.5 GHz · +25%</div>', cls: 'big blue', align: 'c', v: 'b', dy: -10, t: T('e12', 'IBM') + 0.9, out: T('e13') - 0.5 });
  w.label({ screen: [70, 900], html: '“We’ll keep striving for that three gigahertz. One of these days we’ll make it.”<div class="s">乔布斯，WWDC 2004</div>', cls: 'quote hot', v: 'b', t: T('e13') + 0.3, out: T('e14') - 0.8 });
  cue('pop', T('e13') + 0.3, 0.7);

  // ── 镜头 ──
  cam.track(s.start, { px: X + 8, py: 8, pz: ZR + 26, tx: X, ty: 3.2, tz: ZR + 1.5, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [X, 3.2, ZR + 1.5], r0: 27, r1: 22, a0: 0.3, a1: -0.05, h0: 8, h1: 6.5 }, T('e2') - 0.5 - (s.start + 0.3), { ease: 'io2' });
  // e2–e3 拉远：G5、处理器、档案影像监视器和处理器照片同框
  cam.to(T('e2') - 0.4, { px: X + 2.5, py: 8.5, pz: ZR + 30, tx: X + 1.5, ty: 4.2, tz: ZR + 1 }, { d: 2.0 });
  // e4–e5 绕机箱走弧线，看热区与风扇
  arc(cam, T('e4') - 0.5, [X, 4.0, ZR + 1.5], [21, 20, -0.4, 0.3, 6.2, 7.6], 3.8, 1.2);
  cam.to(T('e6') - 0.5, { px: X + 5, py: 9, pz: ZR + 30, tx: X + 5, ty: 5.0, tz: ZR - 1 }, { d: 2.0 });
  cam.to(T('e7') - 1.2, { px: X + 6, py: 46, pz: -14, tx: XS, ty: 8, tz: -24 }, { d: 1.6, ease: 'io2' });
  fly(cam, T('e7') + 0.4, { px: XS + 3, py: 17, pz: 60, tx: XS + 2, ty: 11, tz: -4, fov: 30 }, 2.6, 'io2');
  arc(cam, T('e8') - 0.5, [XS + 2, 10, -4], [62, 56, -0.06, 0.08, 15, 14], 7.0, 1.2);
  // e11–e12 拉到全景：台上的人、大屏和两根柱同框
  cam.to(T('e11') - 0.5, { px: XS + 9.5, py: 13, pz: 60, tx: XS + 9.5, ty: 7.5, tz: -5 }, { d: 2.2 });
  cam.hold(T('e11') + 1.8, T('e13') - 0.5 - (T('e11') + 1.8), { da: 0.02 });
  cam.to(T('e13') - 0.5, { px: XS - 3, py: 9.5, pz: 40, tx: XS - 3, ty: 10, tz: -5 }, { d: 2.0 });
  cam.to(T('e14') - 0.7, { px: XS + 2, py: 46, pz: -12, tx: X + 6, ty: 6, tz: -30 }, { d: 1.8, ease: 'io2' });
  fly(cam, T('e14') + 1.1, { px: X + 7, py: 8.5, pz: ZR + 28, tx: X + 8, ty: 4.8, tz: ZR - 1, fov: 26 }, 2.2, 'io2');
  // e15 边绕边拉远：四根主频柱都留在顶面之下；e16 推近柱顶与顶面之间的空隙
  arc(cam, T('e15') - 0.3, [X + 9, 5.6, ZR - 1], [27, 30, 0.12, -0.12, 8.5, 8.2], 4.9, 1.0);
  cam.to(T('e16') - 0.1, { px: X + 10.5, py: 8.6, pz: ZR + 20, tx: X + 11, ty: 8.4, tz: ZR - 2 }, { d: 2.0 });
  cam.to(T('e17') - 0.4, { px: XQ + 1.5, py: 6, pz: ZR + 23, tx: XQ + 3.4, ty: 3.4, tz: ZR + 2 }, { d: 2.2 });
});
