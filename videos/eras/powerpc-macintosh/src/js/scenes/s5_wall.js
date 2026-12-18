// 第五章「撞墙」：2003 年 6 月 Power Mac G5 发布；十二个月到 3 GHz 的承诺；2004 年没有兑现；2005 年最高 2.7 GHz；PowerBook 停在 G4。
// 事实只取自 research/FACTS.md（e1–e19）；大屏与监视器里是发布会的真实影像，照片窗里是真实照片（出处见 research/MATERIALS.md）。
// 舞台与人物是模拟的；热区是按公开描述画的示意（四个横向的层），风扇的位置是示意，不是苹果的原始结构图。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, keynote, jobs, monitor, board, g5Parts, chip, pillar, ceiling, dashes, band, notebook, column, gel, alu, glow, group, put, std, rbox, slide, source, arc, fly } from '../props.js';
import * as THREE from 'three';

// 风扇转子：轮毂加五片扇叶（橘色，表示正在转）；朝 +Z
function rotor(r) {
  const g = new THREE.Group();
  const m = std(C.hot, { emissive: C.hot, emissiveIntensity: 0.45, roughness: 0.4 });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.28, 0.08, 20), m).rotateX(Math.PI / 2));
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(r * 0.32, r * 0.86, 0.03), m);
    const a = (i / 5) * Math.PI * 2;
    b.position.set(Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.5, 0);
    b.rotation.z = -a; b.rotation.y = 0.35;
    g.add(b);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 32), std('#ffd2ad', { emissive: C.hot, emissiveIntensity: 0.3 }));
  g.add(ring);
  return g;
}

scene('wall', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(2003), XS = yearX(2004), XQ = yearX(2005.8), ZR = -40, A = 'assets/real/', C0 = T('e1') - 0.3;
  const clip = [yearX(2001.8), yearX(2007.6), ZR - 7, ZR + 7];
  runway(w, { x0: yearX(2001.8), x1: yearX(2007.6), z: ZR, ticks: [2002, 2003, 2004, 2005, 2006, 2007] });
  w.shadow([X + 4, 0, -18], 62, 4096, [-40, 90, 60]);

  // ── 跑道：G5（外壳、前板、内部可以分开）──
  const P = g5Parts();
  const gg = w.add(group(P.shell, P.front, P.inner));
  gg.position.set(X, Y0, ZR + 1.5);
  reflect(w, gg, { clip });
  pop(gg, C0, { d: 0.6 });
  cue('chime', C0, 0.7);
  w.label({ at: [X, 5.9, ZR + 1.5], html: 'Power Mac G5<div class="s">2003 年 6 月发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('e1', 'G5') - 0.2, out: T('e2') - 0.3 });

  // e2–e3 处理器：130 纳米工艺；第一款 64 位台式机处理器，前端总线 1 GHz
  const cpu = chip('970', 2.4);
  cpu.position.set(X + 4.6, 3.6, ZR + 3.4);
  cpu.rotation.x = 1.05;
  w.add(cpu);
  pop(cpu, T('e2') + 0.2);
  hide3(cpu, T('e4') - 0.4, { d: 0.4 });
  cue('pop', T('e2') + 0.2, 0.7);
  const mon = monitor(w, { x: X + 9.8, z: ZR - 2.5, ry: -0.3 });
  mon.scr.still(s.start, A + 'frames/k03_130nm.jpg');
  mon.scr.still(T('e3', '前端') - 0.3, A + 'frames/k03_specs.jpg');     // 当年的配置页：双 2.0 GHz G5 一列里写着 1 GHz 的前端总线
  mon.scr.clip(T('e4') - 0.4, A + 'clips/k03_inside', 84, 12);           // 当年的介绍片：打开侧板，露出机箱内部
  show3(mon.g, T('e2') - 0.4, { d: 0.5 });
  hide3(mon.g, T('e6') - 0.6, { d: 0.5 });
  source(w, 'WWDC 2003 · 6 月 23 日 · 发布会影像 · 再分发权利未解决', T('e2') + 0.4, T('e6') - 0.6);
  const ph = w.add(put(board(A + 'ppc970.jpg', { h: 3.4, title: 'PowerPC 970（G5）' }), X - 6.4, Y0, ZR - 0.5, 0.25));
  show3(ph, T('e2') - 0.3, { d: 0.5 });
  hide3(ph, T('e4') - 0.2, { d: 0.4 });
  // e4–e5 真实的机箱内部：透明导风罩把机箱分成几个散热区（照片）
  const phi = w.add(put(board(A + 'g5_inside.jpg', { h: 3.8, title: 'Power Mac G5 机箱内部' }), X - 6.8, Y0, ZR - 0.2, 0.3));
  show3(phi, T('e4') - 0.1, { d: 0.5 });
  hide3(phi, T('e6') - 0.6, { d: 0.4 });
  w.label({ at: [X + 4.6, 5.1, ZR + 3.4], html: '130 纳米工艺', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('e2', '130') + 0.2, out: T('e4') - 0.3 });
  w.label({ at: [X + 3.5, 3.5, ZR + 3.6], html: '64 位<div class="s">第一款台式机处理器</div>', cls: 'big blue', dx: -50, align: 'r', v: 'm', line: true, t: T('e3', '64') + 0.1, out: T('e4') - 0.3 });
  w.label({ at: [X + 5.7, 2.6, ZR + 3.6], html: '前端总线 1 GHz', cls: 'blue', dx: 60, dy: 40, align: 'l', v: 'm', line: true, t: T('e3', '前端') + 0.1, out: T('e4') - 0.3 });

  // e4–e5 四个热区，九个风扇：外壳淡出，露出内部；九个风扇亮起来，各转各的速度
  pose(P.shell, T('e4') - 0.3, { a: 0.1 }, { d: 0.8 });
  pose(P.shell, T('e6') - 0.6, { a: 1 }, { d: 0.6 });
  pose(P.front, T('e4') - 0.3, { a: 0.12 }, { d: 0.8 });
  pose(P.front, T('e6') - 0.6, { a: 1 }, { d: 0.6 });
  const zones = w.add(group());
  [[0.15, 1.45], [1.45, 2.75], [2.75, 4.05], [4.05, 5.25]].forEach(([a, b]) => band(zones, a, b));
  zones.position.set(X, 0, ZR + 1.5);
  show3(zones, T('e4', '四个') - 0.2, { d: 0.6 });
  hide3(zones, T('e6') - 0.6, { d: 0.5 });
  const fans = w.add(group());
  const FAN = [[-0.42, 4.1, 2.05, 'z'], [0.42, 4.1, 2.05, 'z'], [-0.2, 1.05, 1.45, 'x'], [-0.2, 1.49, 1.45, 'x'], [-0.2, 1.93, 1.45, 'x'], [-0.2, 2.37, 1.45, 'x'], [-0.55, 4.2, -2.0, 'z'], [0, 4.2, -2.0, 'z'], [0.55, 4.2, -2.0, 'z']];
  const SPEED = [9, 11, 5, 6, 7, 5.5, 8, 10, 7.5];             // 每个风扇的转速不同（弧度 / 秒）：各自调节
  FAN.forEach(([x, y, z, ax], i) => {
    const r = rotor(0.3);
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    if (ax === 'x') holder.rotation.y = Math.PI / 2;
    holder.add(r);
    fans.add(holder);
    pop(holder, T('e5') - 0.1 + i * 0.11, { d: 0.35 });
    const t0 = T('e5') - 0.1;
    w.onFrame((t) => { r.rotation.z = Math.max(0, t - t0) * SPEED[i]; });
  });
  fans.position.set(X, Y0, ZR + 1.5);
  show3(fans, T('e5') - 0.2, { d: 0.3 });
  hide3(fans, T('e6') - 0.6, { d: 0.5 });
  cue('riser', T('e4', '四个') - 0.2, 0.5);
  cue('pop', T('e5') + 0.9, 0.6);
  w.label({ at: [X, 5.7, ZR + 1.5], html: '四个热区<div class="s">各自独立控制</div>', cls: 'big hot', align: 'c', v: 'b', dy: -12, gloss: '热区', t: T('e4', '四个') - 0.1, out: T('e6') - 0.4 });
  w.label({ at: [X + 0.42, 4.1, ZR + 3.55], html: '九个风扇', cls: 'big blue', dx: 70, dy: -30, align: 'l', v: 'm', line: true, t: T('e5') + 0.2, out: T('e6') - 0.4 });

  // e6 承诺：十二个月内到 3 GHz。e14–e16 三年里的主频柱都停在顶面之下
  const PIL = [[X, 2.0, T('e6') - 0.2, T('e6') + 0.7, '2.0 GHz'], [XS, 2.5, T('e14') + 1.0, T('e14') + 2.2, '2.5 GHz'], [yearX(2005.3), 2.7, T('e14', '2.7') - 0.2, T('e14', '2.7') + 0.7, '2.7 GHz'], [XQ, 2.5, T('e15') + 0.3, T('e15') + 1.2, 'Quad · 2.5 GHz']];
  const back = (o) => { pose(o, T('e17') - 0.4, { a: 0.22 }, { d: 0.6 }); return o; };   // e17 起镜头转去笔记本：柱子与顶面退到背景里
  PIL.forEach(([x, ghz, t, tl, txt], i) => {
    const p = back(w.add(pillar(ghz, 'ppc', 2.2)));
    p.position.set(x, Y0, ZR - 2.5);
    reflect(w, p, { clip, k: 0.26 });
    pose(p, t, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
    cue('riser', t, 0.5);
    // 2.7 GHz 那根的标签放在柱顶左侧，不挡住柱顶与顶面之间的空隙
    if (i === 2) w.label({ at: [x - 1.1, Y0 + ghz * GHZ - 0.3, ZR - 1.4], html: txt, cls: 'blue', dx: -40, align: 'r', v: 'm', line: true, t: tl, out: T('e17') - 0.5 });
    else w.label({ at: [x, Y0 + ghz * GHZ + 0.35, ZR - 1.5], html: txt, cls: 'blue', align: 'c', v: 'b', dy: -8, t: tl, out: i === 0 ? T('e7') - 0.9 : T('e17') - 0.5 });
  });
  w.label({ at: [X, Y0 + 2.0 * GHZ + 0.35, ZR - 1.5], html: '2.0 GHz', cls: 'blue', align: 'c', v: 'b', dy: -8, t: T('e14') + 2.3, out: T('e17') - 0.5 });
  const top = back(w.add(ceiling(X - 3, XQ + 3, ZR - 5, ZR + 0.5, TOP, C.hot)));
  show3(top, T('e6', '3') - 0.2, { d: 0.8 });
  cue('chime', T('e6', '3') - 0.2, 0.7);
  w.label({ at: [X + 5, TOP, ZR + 0.5], html: '3 GHz<div class="s">承诺：十二个月内</div>', cls: 'big hot', align: 'c', v: 'b', dy: -30, t: T('e6', '3') + 0.3, out: T('e7') - 0.9 });
  w.label({ at: [X + 7, TOP, ZR + 0.5], html: '3 GHz', cls: 'big hot', align: 'c', v: 'b', dy: -30, t: T('e14') + 2.4, out: T('e17') - 0.5 });
  const gap = w.add(group());
  dashes(gap, [yearX(2005.3), Y0 + 2.7 * GHZ + 0.2, ZR - 1.3], [yearX(2005.3), TOP - 0.2, ZR - 1.3], 3, C.hot);
  show3(gap, T('e16') - 0.1, { d: 0.5 });
  back(gap);
  cue('thud', T('e16') - 0.1, 0.8);
  const quad = w.add(group());
  for (const dx of [-1.1, 1.1]) { const c = chip('970', 1.5); c.position.set(dx, 0, 0); c.rotation.x = 1.05; quad.add(c); }
  quad.position.set(XQ, 2.6, ZR + 0.8);
  show3(quad, T('e15', '两颗') - 0.2, { d: 0.5 });
  hide3(quad, T('e16') - 0.4, { d: 0.4 });
  w.label({ at: [XQ, 4.1, ZR + 0.8], html: '两颗双核 2.5 GHz', cls: 'blue', align: 'c', v: 'b', dy: -10, t: T('e15', '两颗') + 0.2, out: T('e16') - 0.4 });

  // e17–e19 笔记本上的 PowerBook 用的还是 G4；G5 太热：发着热光的 G5 悬在笔记本上方，落不下去
  const XP = XQ + 3.6;
  const pb = notebook('pb');
  pb.position.set(XP, Y0, ZR + 3.2);
  w.add(pb);
  reflect(w, pb, { clip });
  pop(pb, T('e17') - 0.2, { d: 0.6 });
  cue('pop', T('e17') - 0.2, 0.6);
  const hot = w.add(group(chip('970', 1.7)));
  hot.rotation.x = 0.5;
  hot.position.set(XP, 7.0, ZR + 3.2);
  show3(hot, T('e17') + 0.5, { d: 0.5 });
  pose(hot, T('e19') - 0.2, { y: 5.4 }, { d: 1.0, ease: 'out3' });
  cue('thud', T('e19') + 0.7, 0.7);
  // 热：G5 周围一圈橘色的热光，落到笔记本上方时铺开
  const heat = glow(1.6, C.hot, 0.55);
  heat.rotation.x = 0; heat.position.set(0, 0.15, 0);
  hot.add(heat);
  const plate = rbox(2.6, 0.5, 2.6, 0.12, std(C.hot, { transparent: true, opacity: 0.32, depthWrite: false, emissive: C.hot, emissiveIntensity: 0.35 }), 0, 0.1, 0);
  hot.add(plate);
  pose(plate, T('e19') + 1.0, { s: 1.45 }, { d: 1.6, ease: 'out2' });
  pose(heat, T('e19') + 1.0, { s: 1.8 }, { d: 1.6, ease: 'out2' });
  const ph2 = w.add(put(board(A + 'pb_alu15.jpg', { h: 3.4, title: '铝制 PowerBook G4（15 英寸）' }), XQ + 9.0, Y0, ZR + 0.5, -0.32));
  show3(ph2, T('e17') - 0.3, { d: 0.5 });
  w.label({ at: [XP, 3.3, ZR + 3.2], html: 'PowerBook', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('e17', '笔记本') + 1.0, out: T('e19') - 0.2 });
  // e18 用的还是 G4：芯片先弹出来，「G4」与「最高 1.67 GHz」分两步标
  const g4c = chip('g4', 1.3);
  g4c.position.set(XP - 1.0, 2.6, ZR + 3.6);
  g4c.rotation.x = 1.05;
  w.add(g4c);
  pop(g4c, T('e18', 'G4') - 0.2);
  cue('pop', T('e18', 'G4') - 0.2, 0.6);
  w.label({ at: [XP - 1.55, 2.6, ZR + 3.7], html: 'G4', cls: 'blue', dx: -36, dy: -8, align: 'r', v: 'm', line: true, t: T('e18', 'G4') + 0.1 });
  // 最高 1.67 GHz：笔记本左边长出一根更矮的凝胶柱，离 3 GHz 的顶面更远
  const p167 = w.add(pillar(1.67, 'ppc', 1.6));
  p167.position.set(XP - 3.0, Y0, ZR + 2.2);
  reflect(w, p167, { clip, k: 0.26 });
  pose(p167, T('e18', '1.67') - 0.4, { sy: 1 }, { d: 1.0, ease: 'out3', base: { sy: 0.001 } });
  cue('riser', T('e18', '1.67') - 0.4, 0.4);
  w.label({ at: [XP - 3.0, Y0 + 1.67 * GHZ + 0.3, ZR + 2.2], html: '最高 1.67 GHz', cls: 'blue', align: 'c', v: 'b', dy: -8, t: T('e18', '1.67') + 0.3 });
  w.label({ at: [XP, 7.3, ZR + 3.2], html: 'G5', cls: 'big hot', align: 'c', v: 'b', dy: -12, t: T('e17') + 0.8 });

  // ── 2004 年 WWDC 的模拟发布会（舞台后墙在跑道前面，镜头要翻过墙头才能到）──
  const st = keynote(w, { x: XS, z: -8, width: 64, height: 28, sw: 38, sh: 21.4, sy: 15.5 });
  const [JX, SY, JZ] = st.at;
  w.light('#cfe0ff', 1.2, [XS - 50, 26, -40], [XS - 13, 10, -1]);
  st.scr.draw(s.start, slide('WWDC 2004', 'San Francisco · June 28'));
  st.scr.clip(T('e7') - 0.4, A + 'clips/k04_jobs', 36, 12);
  st.scr.clip(T('e8') - 0.3, A + 'clips/k04_90nm', 48, 12);       // 当年的「130 → 90 nm」
  st.scr.clip(T('e10') - 0.4, A + 'clips/k04_wall', 60, 12);      // 乔布斯：整个行业在 90 纳米撞了墙
  st.scr.still(T('e11') - 0.3, A + 'frames/k04_chart.jpg');
  st.scr.clip(T('e13') - 0.2, A + 'clips/k04_make', 48, 12);      // 「One of these days we’ll make it.」
  const jb = w.add(jobs());
  jb.position.set(JX, SY, JZ);
  jb.rotation.y = 0.35;
  reflect(w, jb, { floor: SY, k: 0.22, fade: 6 });
  const { armL, armR, foreL, foreR } = jb.userData;
  pose(armR, T('e7') + 0.3, { rz: 1.2 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('e7') + 0.45, { rz: 0.5 }, { d: 0.8, ease: 'io3' });
  pose(armR, T('e8') - 0.4, { rz: 0.07 }, { d: 0.8 });
  pose(foreR, T('e8') - 0.4, { rz: 0.06 }, { d: 0.8 });
  for (const [a, f, sg] of [[armL, foreL, -1], [armR, foreR, 1]]) {
    pose(a, T('e10') + 0.4, { rz: sg * 0.45 }, { d: 0.7 });
    pose(f, T('e10') + 0.4, { rz: sg * 1.1 }, { d: 0.7 });
    pose(a, T('e11') - 0.4, { rz: sg * 0.07 }, { d: 0.7 });
    pose(f, T('e11') - 0.4, { rz: sg * 0.06 }, { d: 0.7 });
  }
  pose(armR, T('e13') + 0.2, { rz: 0.95 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('e13') + 0.35, { rz: 0.9 }, { d: 0.8, ease: 'io3' });
  // 标注等镜头落到舞台正面之后再出现（飞越墙头的那一秒里它们会被画面边缘切到）
  source(w, 'WWDC 2004 · 6 月 28 日 · 发布会影像 · 再分发权利未解决', T('e7') + 2.3, T('e14') - 0.8);
  w.label({ at: [JX, SY + 18.8, JZ], html: '乔布斯（模拟形象）', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('e7') + 2.3, out: T('e14') - 0.8 });
  w.label({ at: [XS, 4.4, -7.9], html: '130 纳米 → 90 纳米', cls: 'big blue', align: 'c', v: 't', dy: 10, t: T('e8', '130') + 0.2, out: T('e10') - 0.3 });
  w.label({ screen: [70, 932], html: '<div class="q">“The entire industry hit a wall.”</div>整个行业都撞了墙。——乔布斯，WWDC 2004', cls: 'quote hot', v: 'b', t: T('e10', '撞') - 0.1, out: T('e11') - 0.4 });
  cue('pop', T('e10', '撞') - 0.1, 0.8);
  // e11–e12 一年里各涨了多少：柱子先长到 2003 年的主频，再接上一段橘色的增量
  const grow = (x, v0, v1, kind, t, t1) => {
    const g = group();
    const base = column(v0 * GHZ, kind === 'ppc' ? gel() : alu()), inc = column((v1 - v0) * GHZ, std(C.hot, { roughness: 0.3, emissive: C.hot, emissiveIntensity: 0.2 }));
    base.scale.set(2.2 / 1.15, 1, 2.2 / 1.15); inc.scale.set(2.2 / 1.15, 1, 2.2 / 1.15);
    const ig = group(inc); ig.position.y = v0 * GHZ;
    g.add(base); g.add(ig);
    g.position.set(x, SY, -1.5);
    w.add(g);
    reflect(w, g, { floor: SY, k: 0.26, fade: 4 });
    pose(g, t, { sy: 1 }, { d: 1.0, ease: 'out3', base: { sy: 0.001 } });
    pose(ig, t1, { sy: 1 }, { d: 0.8, ease: 'out3', base: { sy: 0.001 } });
    cue('riser', t1, 0.4);
    hide3(g, T('e13') - 0.5, { d: 0.4 });
    cue('riser', t, 0.5);
    return g;
  };
  // 柱子在读到起点数字时长到 2003 年的主频，读到终点数字时接上增量
  grow(XS + 23, 3.2, 3.6, 'alu', T('e11', '3.2') - 0.5, T('e11', '3.6') - 0.3);
  grow(XS + 31, 2.0, 2.5, 'ppc', T('e12', '2.0') - 0.5, T('e12', '升到 2.5'));
  w.label({ at: [XS + 23, SY + 3.6 * GHZ + 0.6, -1.5], html: '英特尔<div class="s">3.2 → 3.6 GHz · +12.5%</div>', cls: 'big', align: 'r', dx: 30, v: 'b', dy: -10, t: T('e11', '3.6') + 0.4, out: T('e13') - 0.5 });
  w.label({ at: [XS + 31, SY + 2.5 * GHZ + 0.6, -1.5], html: 'IBM<div class="s">2.0 → 2.5 GHz · +25%</div>', cls: 'big blue', align: 'l', dx: -30, v: 'b', dy: -10, t: T('e12', '升到 2.5') + 0.7, out: T('e13') - 0.5 });
  w.label({ screen: [70, 900], html: '<div class="q">“One of these days we’ll make it.”</div>总有一天会做到。——乔布斯，WWDC 2004', cls: 'quote hot', v: 'b', t: T('e13') + 0.3, out: T('e14') - 0.8 });
  cue('pop', T('e13') + 0.3, 0.7);

  // ── 镜头 ──
  cam.track(s.start, { px: X + 8, py: 8, pz: ZR + 26, tx: X, ty: 3.2, tz: ZR + 1.5, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [X, 3.2, ZR + 1.5], r0: 27, r1: 22, a0: 0.3, a1: -0.05, h0: 8, h1: 6.5 }, T('e2') - 0.5 - (s.start + 0.3), { ease: 'io2' });
  // e2–e3 拉远：G5、处理器、档案影像监视器和处理器照片同框
  cam.to(T('e2') - 0.4, { px: X + 2.5, py: 8.5, pz: ZR + 30, tx: X + 1.5, ty: 4.2, tz: ZR + 1 }, { d: 2.0 });
  // e4–e5 绕机箱走弧线，看热区与风扇
  arc(cam, T('e4') - 0.5, [X, 3.6, ZR + 1.5], [19, 18, -0.4, 0.3, 6.0, 7.2], 3.8, 1.2);
  cam.to(T('e6') - 0.5, { px: X + 5, py: 9, pz: ZR + 30, tx: X + 5, ty: 5.0, tz: ZR - 1 }, { d: 2.0 });
  // e7「一年后」：直接切到 2004 年的会场（时间跳了一年，用切，不飞——飞越墙头要占掉整句，画面只剩空台面），切过去后极慢地推近
  cam.cut(T('e7') - 0.35, { px: XS - 1, py: 16, pz: 70, tx: XS - 2, ty: 10.5, tz: -4, fov: 30 });
  cam.to(T('e7') - 0.3, { pz: 62, py: 15 }, { d: 2.8, ease: 'io2' });
  cue('whoosh', T('e7') - 0.35, 0.4);
  arc(cam, T('e8') - 0.5, [XS - 2, 10, -4], [64, 58, -0.05, 0.08, 15, 14], 7.0, 1.2);
  // e11–e12 拉到全景：台上的人、大屏和两根柱同框
  cam.to(T('e11') - 0.5, { px: XS + 12, py: 13, pz: 64, tx: XS + 12, ty: 8, tz: -5 }, { d: 2.2 });
  cam.hold(T('e11') + 1.8, T('e13') - 0.5 - (T('e11') + 1.8), { da: 0.02 });
  cam.to(T('e13') - 0.5, { px: XS + 1, py: 12, pz: 38, tx: XS + 1, ty: 14.5, tz: -8 }, { d: 2.0 });   // 大屏上是当年的乔布斯
  cam.to(T('e14') - 0.7, { px: XS + 2, py: 46, pz: -12, tx: X + 6, ty: 6, tz: -30 }, { d: 1.8, ease: 'io2' });
  fly(cam, T('e14') + 1.1, { px: X + 7, py: 8.5, pz: ZR + 28, tx: X + 8, ty: 4.8, tz: ZR - 1, fov: 26 }, 2.2, 'io2');
  // e15 边绕边拉远：四根主频柱都留在顶面之下；e16 推近柱顶与顶面之间的空隙
  arc(cam, T('e15') - 0.3, [X + 9, 5.6, ZR - 1], [27, 30, 0.12, -0.12, 8.5, 8.2], 4.9, 1.0);
  cam.to(T('e16') - 0.1, { px: X + 10.5, py: 8.6, pz: ZR + 20, tx: X + 11, ty: 8.4, tz: ZR - 2 }, { d: 2.0 });
  cam.to(T('e17') - 0.4, { px: XQ + 1.5, py: 6, pz: ZR + 23, tx: XQ + 3.4, ty: 3.4, tz: ZR + 2 }, { d: 2.2 });
});
