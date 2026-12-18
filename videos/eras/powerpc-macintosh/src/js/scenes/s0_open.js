// 开场：2003 年 WWDC 的模拟发布会 → 一年后同一个大会 → 镜头升过舞台后墙，舞台退去，露出整条跑道 → 沿跑道看十二年 → 飞回 1991 年。
// 数字与引语只取自 research/FACTS.md（o1–o12；o7 的 2.5 GHz 见 e7、e12）；舞台与乔布斯是模拟的，大屏上放的是真实的发布会影像。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, keynote, jobs, pillar, ceiling, dashes, slide, group, put, g5, pm6100, imac, g4, macpro, plinth, std, rbox, fly, source, span } from '../props.js';

scene('open', ({ root, s }) => {
  const w = world3d(root, s, { env: 0.45 });
  const cam = makeCamera(w, s.start);
  const X = yearX(2003), ZR = -40, SY = 0.25, A = 'assets/real/';

  // ── 模拟发布会舞台 ──
  const st = keynote(w, { x: X, z: -8, width: 64, height: 28, sw: 38, sh: 21.4, sy: 15.5 });
  const [JX, , JZ] = st.at;
  w.shadow([X - 8, 0, -4], 52, 4096, [-30, 80, 60]);
  w.light('#cfe0ff', 1.2, [X - 50, 26, -40], [X - 13, 10, -1]);
  st.scr.draw(s.start, slide('WWDC 2003', 'San Francisco · June 23'));
  // 大屏上是当年的真实影像：o5 全景（大屏上写着 World’s Fastest Personal Computer）；o6 当年那两页「2 GHz Today」「3 GHz Within 12 months」；
  // o7 一年后的「2.5 GHz」；o8 读到「发生了什么」时换成当年那一页「3 GHz ?」。片段连续播放，播完停在最后一帧
  st.scr.clip(T('o5') - 0.3, A + 'clips/k03_wide', 48, 12);
  st.scr.clip(T('o6') - 0.4, A + 'clips/k03_promise', 84, 12);
  st.scr.draw(T('o7') - 0.3, slide('WWDC 2004', 'San Francisco · June 28'));
  st.scr.still(T('o7', '还是') - 0.1, A + 'frames/k04_25.jpg');
  st.scr.clip(T('o8', '发生了什么') - 0.9, A + 'clips/k04_what', 60, 12);
  const stageOut = T('o9') + 0.9;                                   // 镜头升过墙头之后，舞台整个退去，只留跑道
  hide3(st.g, stageOut, { d: 1.2 });

  // G5 连同小展台从右侧推上台
  const g5g = group(rbox(4.0, 1.0, 5.6, 0.08, std('#14181f', { roughness: 0.4 }), 0, 0.5, 0), put(g5(), 0, 1.0, 0));
  g5g.position.set(X + 7, SY, -2);
  pose(g5g, T('o2') - 1.0, { x: X + 44 }, { d: 0, base: { x: X + 44 } });
  pose(g5g, T('o2') - 0.8, { x: X + 7 }, { d: 2.4, ease: 'io3' });
  hide3(g5g, stageOut, { d: 1.2 });
  w.add(g5g);
  reflect(w, g5g, { floor: SY, k: 0.26, fade: 3.5 });
  cue('thud', T('o2') + 1.5, 0.7);

  // 乔布斯（模拟形象）：站在大屏左侧的光池里。o6 抬手指向主频柱，o8 两手一摊
  const jb = w.add(jobs());
  jb.position.set(JX, SY, JZ);
  jb.rotation.y = 0.35;
  hide3(jb, stageOut, { d: 1.2 });
  reflect(w, jb, { floor: SY, k: 0.22, fade: 6 });
  const { armL, armR, foreL, foreR, head } = jb.userData;
  pose(head, T('o6') + 0.1, { ry: 0.3 }, { d: 0.8 });
  pose(armR, T('o6') + 0.2, { rz: 1.2 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('o6') + 0.35, { rz: 0.5 }, { d: 0.8, ease: 'io3' });
  pose(armR, T('o7') - 0.4, { rz: 0.07 }, { d: 0.8 });
  pose(foreR, T('o7') - 0.4, { rz: 0.06 }, { d: 0.8 });
  pose(head, T('o7') - 0.4, { ry: 0 }, { d: 0.8 });
  pose(armL, T('o8') + 0.5, { rz: -0.45 }, { d: 0.7 });
  pose(foreL, T('o8') + 0.5, { rz: -1.1 }, { d: 0.7 });
  pose(armR, T('o8') + 0.5, { rz: 0.45 }, { d: 0.7 });
  pose(foreR, T('o8') + 0.5, { rz: 1.1 }, { d: 0.7 });

  // 2.0 GHz 的凝胶柱从台面长出来，3 GHz 的橙色顶面悬在它上方；一年后柱子长到 2.5 GHz，仍在顶面之下
  const PX = X + 23;
  const col = w.add(pillar(2.0, 'ppc', 2.4));
  col.position.set(PX, SY, -2);
  pose(col, T('o6') + 0.5, { sy: 1 }, { d: 1.3, ease: 'out3', base: { sy: 0.001 } });
  pose(col, T('o7', '还是') + 0.3, { sy: 1.25 }, { d: 1.4, ease: 'out3' });
  hide3(col, stageOut, { d: 1.2 });
  reflect(w, col, { floor: SY, k: 0.3, fade: 4 });
  cue('riser', T('o6') + 0.5, 0.6);
  cue('riser', T('o7', '还是') + 0.3, 0.5);
  const top = w.add(ceiling(X + 14, X + 32, -7, 4, SY + TOP, C.hot));
  show3(top, T('o6') + 1.7, { d: 0.9 });
  hide3(top, stageOut, { d: 1.2 });
  cue('chime', T('o6') + 1.7, 0.7);
  const gap = w.add(group());
  dashes(gap, [PX + 1.6, SY + 2.0 * GHZ + 0.3, -1.4], [PX + 1.6, SY + TOP - 0.2, -1.4], 7, C.hot);
  show3(gap, T('o6') + 1.9, { d: 0.6 });
  pose(gap, T('o7', '还是') + 0.3, { a: 0 }, { d: 0.5 });
  const gap2 = w.add(group());
  dashes(gap2, [PX + 1.6, SY + 2.5 * GHZ + 0.3, -1.4], [PX + 1.6, SY + TOP - 0.2, -1.4], 3, C.hot);
  show3(gap2, T('o7', '还是') + 1.3, { d: 0.5 });
  hide3(gap2, stageOut, { d: 1.0 });

  // ── 舞台后墙后面的跑道：1991 到 2006，机器站在各自的年份上 ──
  // 观众席的视角里看不到它：镜头升过墙之前不让它出现，免得从舞台侧面露出一角
  const RX0 = yearX(1989.2), RX1 = yearX(2009.2), clip = [RX0, RX1, ZR - 7, ZR + 7];
  const rw = runway(w, { x0: RX0, x1: RX1, z: ZR, ticks: [1991, 1994, 1998, 1999, 2003, 2006] });
  const MS = [put(pm6100(), yearX(1994.2), Y0, ZR), put(imac('#2b9bb3'), yearX(1998.35), Y0, ZR + 1.2), put(g4(), yearX(1999.7), Y0, ZR), put(g5(), X, Y0, ZR), put(macpro(), yearX(2006), Y0, ZR)];
  for (const m of MS) { rw.add(m); reflect(w, m, { clip }); }
  // o9 十二年：量尺从 1994 走到 2006，机器在量尺走过自己那一年时登上跑道（量尺匀速走，时刻按年份算）
  const SP0 = T('o9', '1994') + 0.1, SP1 = T('o9', 'PowerPC') - 0.3, spAt = (x) => SP0 + (SP1 - SP0) * (x - yearX(1994)) / (yearX(2006) - yearX(1994));
  MS.forEach((m, i) => { const k = Math.max(SP0, spAt(m.position.x) - 0.15); pop(m, k, { d: 0.45 }); if (i) cue('pop', k, 0.4); });
  plinth(rw, yearX(1991), ZR, 5.6, 1.2, 6);
  show3(rw, T('o9') - 0.4, { d: 0.6 });
  // o9 十二年：跑道前沿一道 1994 → 2006 的蓝色量尺
  const zf = ZR + 7;
  const sp = span(w, yearX(1994), yearX(2006), Y0 + 0.02, zf - 0.9, C.ppcDeep);
  pose(sp, SP0, { sx: 1 }, { d: SP1 - SP0, ease: 'none', base: { sx: 0.001 } });
  // o10 最危险的几年：1994–1997 这一段台面压上一层暗影（危机的几年，到 1998 年的 iMac 为止）
  const dark = w.add(rbox(yearX(1997.9) - yearX(1994.6), 0.03, 12, 0.01, std('#1d2c48', { transparent: true, opacity: 0.5, roughness: 0.8, depthWrite: false }), (yearX(1994.6) + yearX(1997.9)) / 2, Y0 + 0.02, ZR));
  dark.renderOrder = 1;
  pose(dark, T('o10', '最危险') - 0.3, { a: 1 }, { d: 0.8, base: { a: 0 } });
  pose(dark, T('o12') - 0.4, { a: 0 }, { d: 0.6 });
  // o11 撞墙：2003–2005 年的三根主频柱长出来，顶到 3 GHz 的顶面下面停住
  rw.add(ceiling(yearX(2002.4), yearX(2006.6), ZR - 4.6, ZR - 0.6, TOP, C.hot));
  [[yearX(2003) + 2.6, 2.0], [yearX(2004) + 1.6, 2.5], [yearX(2005.3), 2.7]].forEach(([x, ghz], i) => {
    const p = w.add(pillar(ghz, 'ppc', 1.8));
    p.position.set(x, Y0, ZR - 2.6);
    const k = T('o11', '墙') - 0.9 + i * 0.22;
    pose(p, k, { sy: 1 }, { d: 1.0, ease: 'out3', base: { sy: 0.001 } });
    reflect(w, p, { clip, k: 0.26 });
  });
  cue('riser', T('o11', '墙') - 0.9, 0.5);
  cue('thud', T('o11', '墙') + 0.2, 0.8);

  // ── 标签 ──
  w.label({ at: [X + 7, SY + 6.3, -0.2], html: 'Power Mac G5', cls: 'big', dx: 120, dy: -60, line: true, t: T('o3') + 0.1, out: T('o5') - 0.6 });
  cue('pop', T('o3') + 0.1, 0.7);
  w.label({ at: [X + 6, SY + 2.6, -0.2], html: 'PowerPC G5<div class="s">IBM 与苹果共同设计</div>', cls: 'blue', dx: -150, dy: 40, align: 'r', v: 'm', line: true, gloss: 'PowerPC', t: T('o4', 'PowerPC'), out: T('o5') - 0.6 });
  cue('pop', T('o4', 'PowerPC'), 0.7);
  source(w, 'WWDC 2003 · 6 月 23 日 · 发布会影像 · 再分发权利未解决', T('o5') + 0.2, T('o6') + 0.4);
  source(w, 'WWDC 2004 · 6 月 28 日 · 发布会影像 · 再分发权利未解决', T('o7', '还是') + 0.2, T('o9') - 0.6);
  w.label({ at: [JX, SY + 18.8, JZ], html: '乔布斯（模拟形象）', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('o2') + 0.4, out: T('o9') - 0.6 });
  w.label({ at: [PX, SY + 2.0 * GHZ, -0.8], html: '2.0 GHz', cls: 'blue', dx: 70, dy: 6, v: 'm', line: true, t: T('o6') + 1.3, out: T('o7', '还是') + 0.2 });
  w.label({ at: [PX, SY + 2.5 * GHZ, -0.8], html: '2.5 GHz<div class="s">2004 年 6 月</div>', cls: 'blue', dx: -70, dy: 6, align: 'r', v: 'm', line: true, t: T('o7', '还是') + 1.1, out: T('o9') - 0.6 });
  w.label({ at: [X + 23, SY + TOP, 4], html: '3 GHz', cls: 'big hot', align: 'c', dy: -34, v: 'b', t: T('o6') + 1.9, out: T('o9') - 0.6 });
  w.label({ screen: [70, 900], html: '<div class="q">今天 2 GHz，十二个月内到 3 GHz</div>“We’re at 2 GHz today. IBM and Apple are today announcing that within 12 months, we’ll be at 3 GHz.”', cls: 'quote hot', v: 'b', t: T('o6') + 2.3, out: T('o7') - 0.5 });
  cue('pop', T('o6') + 2.3, 0.7);
  w.label({ screen: [70, 932], html: '<div class="q">“What happened?”</div>一年前我站在这里说，一年内会有 3 GHz。发生了什么？——乔布斯，WWDC 2004', cls: 'quote hot', v: 'b', t: T('o8', '发生了什么') - 0.2, out: T('o9') - 0.6 });
  cue('pop', T('o8', '发生了什么') - 0.2, 0.8);

  w.label({ at: [yearX(1994), Y0, zf], html: '1994', cls: 'year', align: 'c', v: 't', dy: 12, t: T('o9', '1994') + 0.1, out: T('o12') - 0.3 });
  w.label({ at: [yearX(2006), Y0, zf], html: '2006', cls: 'year', align: 'c', v: 't', dy: 12, t: T('o9', '2006') + 0.1, out: T('o12') - 0.3 });
  w.label({ at: [yearX(2000), Y0, zf], html: '十二年 · PowerPC', cls: 'blue', align: 'c', v: 't', dy: 12, t: T('o9', '十二年') + 0.1, out: T('o12') - 0.3 });
  w.label({ at: [yearX(1996.25), Y0, zf], html: '1995 – 1997', cls: 'year', align: 'c', v: 't', dy: 12, t: T('o10', '最危险') + 0.2, out: T('o12') - 0.3 });
  w.label({ at: [yearX(2006.6), TOP, ZR - 2.6], html: '3 GHz', cls: 'hot', align: 'l', v: 'm', dx: 16, t: T('o11') + 0.1, out: T('o12') - 0.3 });
  w.label({ at: [yearX(1991), 1.2, ZR + 3], html: '1991', cls: 'year', align: 'c', v: 'b', dy: -14, t: T('o12') + 3.0 });

  // ── 镜头 ──
  cam.track(s.start, { px: X - 2, py: 10, pz: 78, tx: X - 3, ty: 12, tz: -8, fov: 30 }, []);
  cam.to(T('o1') - 0.3, { pz: 64, py: 9.5 }, { d: 3.2, ease: 'io2' });
  cam.to(T('o2') - 0.2, { px: X + 17, py: 5.6, pz: 12, tx: X + 9, ty: 4.0, tz: -2, fov: 28 }, { d: 2.6 });
  cam.hold(T('o2') + 2.5, T('o3') - T('o2') - 2.7, { da: 0.012 });
  cam.to(T('o3') + 0.2, { px: X + 2.5, py: 4.6, pz: 12.5, tx: X + 7, ty: 4.2, tz: -2 }, { d: 1.9 });
  cam.hold(T('o3') + 2.2, T('o5') - 0.5 - (T('o3') + 2.2), { da: 0.02 });
  cam.to(T('o5') - 0.4, { px: X - 3, py: 9, pz: 58, tx: X - 3, ty: 12.5, tz: -8, fov: 30 }, { d: 2.4 });
  cam.hold(T('o5') + 2.1, T('o6') - 0.5 - (T('o5') + 2.1), { da: 0.01 });
  cam.to(T('o6') - 0.4, { px: X + 1, py: 15, pz: 64, tx: X + 1, ty: 9, tz: -3 }, { d: 2.4 });
  cam.hold(T('o6') + 2.1, T('o7') - 0.4 - (T('o6') + 2.1), { da: 0.015 });
  // o7 一年后：全景里能同时看见大屏换成 2004 年的影像、柱子长到 2.5 GHz 仍在顶面之下；o8 推近演讲者
  cam.to(T('o7') - 0.3, { px: X - 1, py: 13, pz: 62, tx: X - 1, ty: 9.5, tz: -4 }, { d: 2.0 });
  cam.to(T('o8', '问了') - 0.2, { px: X + 1, py: 12, pz: 36, tx: X + 1, ty: 14.5, tz: -8 }, { d: 2.0 });   // 推向大屏上当年的「3 GHz ?」，台上的人留在画面左缘
  cam.hold(T('o8', '问了') + 1.8, T('o9') - 0.5 - (T('o8', '问了') + 1.8), { da: 0.02 });
  // o9 升过墙头：舞台退去，镜头落到跑道斜前方，先看 1994 → 1999 这一段
  fly(cam, T('o9') - 0.4, { px: yearX(1995.6), py: 30, pz: ZR + 58, tx: yearX(1997.6), ty: 2, tz: ZR }, 4.4);
  // o10 讲到「最危险的几年」：镜头靠近 1994–1998 这一段（暗影就压在这里）
  cam.to(T('o10') - 0.2, { px: yearX(1994.8), py: 19, pz: ZR + 36, tx: yearX(1996.4), ty: 1.5, tz: ZR }, { d: 2.0 });
  // o11 沿跑道往右推到 2003 → 2006：三根柱子顶到顶面下
  cam.to(T('o11') - 0.5, { px: yearX(2001.5), py: 17, pz: ZR + 40, tx: yearX(2004.2), ty: 5, tz: ZR }, { d: 2.0 });
  cam.to(T('o12') - 0.4, { px: 14, py: 30, pz: ZR + 30, tx: 2, ty: 2, tz: ZR }, { d: 2.0 });
  fly(cam, null, { px: -2, py: 6.5, pz: ZR + 26, tx: yearX(1991), ty: 3, tz: ZR }, 2.8);
});
